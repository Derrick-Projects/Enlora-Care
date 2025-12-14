<?php
// api/ai/explain_results.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/config.php';

// optionally include provider wrappers
$activeProvider = ai_active_provider();
if ($activeProvider === 'huggingface') {
    require_once __DIR__ . '/providers/huggingface.php';
} elseif ($activeProvider === 'ollama') {
    require_once __DIR__ . '/providers/ollama.php';
}

require_auth();
$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$userId = $_SESSION['user_id'];

// Check latest consent for AI processing
try {
    $stmt = $pdo->prepare('SELECT ai_consent FROM consents WHERE user_id = ? ORDER BY created_at DESC LIMIT 1');
    $stmt->execute([$userId]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row || intval($row['ai_consent']) !== 1) {
        json_response(['error' => 'AI processing consent not given'], 403);
    }
} catch (PDOException $e) {
    log_error('Consent check failed: ' . $e->getMessage());
    json_response(['error' => 'Server error'], 500);
}

$psa = isset($input['psa']) ? trim(strval($input['psa'])) : null;
$gleason = isset($input['gleason']) ? trim(strval($input['gleason'])) : null;

if (!$psa && !$gleason) {
    json_response(['error' => 'Provide at least PSA or Gleason score'], 400);
}

// For prototype/demo: return a safe, non-diagnostic explanation.
$summaryParts = [];
if ($psa) {
    $summaryParts[] = "PSA value: " . htmlspecialchars($psa) . ". PSA is a blood marker used to monitor prostate activity. Single values are not diagnostic and should be discussed with your clinician.";
}
if ($gleason) {
    $summaryParts[] = "Gleason score: " . htmlspecialchars($gleason) . ". The Gleason score describes prostate cancer cell patterns; higher numbers can indicate more aggressive patterns. Discuss exact meaning with your care team.";
}

$summary = implode(' ', $summaryParts);
$patient_tip = "Bring any lab reports and notes about symptoms to your next appointment. Ask your clinician how these results affect your treatment options.";
$sources = [
    ['title' => 'European Association of Urology - Patient Information', 'url' => 'https://uroweb.org/patient-info/'],
];

// If configured, try calling provider (HuggingFace) behind feature flag.
$usedModel = 'mock';
$providerResponse = null;
$providerError = null;
$providerName = null;
if (ai_should_use_provider()) {
    try {
        $inputSummary = [];
        if ($psa) $inputSummary[] = "PSA: " . $psa;
        if ($gleason) $inputSummary[] = "Gleason: " . $gleason;
        $systemMessage = "You are a clinical education assistant. Explain PSA/Gleason lab results in plain language, 3-4 concise sentences. Do NOT provide treatment instructions, dosing, or promises of outcomes. Include the sentence 'Educational only – not medical advice.' Return strictly valid JSON with keys summary (string), patient_tip (string), sources (array of {title,url}).";
        $userMessage = "Patient inputs: " . implode('; ', $inputSummary) . ".";
        $prompt = $systemMessage . "\n" . $userMessage;

        if ($activeProvider === 'ollama') {
            $raw = ollama_chat(
                OLLAMA_BASE_URL,
                OLLAMA_MODEL,
                [
                    ['role' => 'system', 'content' => $systemMessage],
                    ['role' => 'user', 'content' => $userMessage],
                ],
                ['temperature' => 0.2, 'max_tokens' => 480]
            );
            $usedModel = OLLAMA_MODEL . '@ollama';
            $providerName = 'ollama';
        } else {
            $raw = hf_call_model(
                HF_MODEL,
                $prompt,
                HF_API_KEY,
                ['parameters' => ['max_new_tokens' => 480, 'temperature' => 0.2]]
            );
            $usedModel = HF_MODEL;
            $providerName = 'huggingface';
        }

        $decoded = json_decode($raw, true);
        if ($decoded === null && preg_match('/\{.*\}/s', $raw, $m)) {
            $decoded = json_decode($m[0], true);
        }

        if (is_array($decoded) && isset($decoded['summary']) && isset($decoded['patient_tip'])) {
            if (!isset($decoded['sources']) || !is_array($decoded['sources'])) {
                $decoded['sources'] = $sources;
            }
            $providerResponse = [
                'summary' => trim($decoded['summary']),
                'patient_tip' => trim($decoded['patient_tip']),
                'sources' => $decoded['sources'],
            ];
        } else {
            $providerError = 'Invalid JSON schema from provider';
            log_error(strtoupper($providerName ?: $activeProvider ?: 'ai') . ' response invalid for explain_results user ' . $userId);
            $providerResponse = null;
        }
    } catch (Exception $e) {
        $providerError = $e->getMessage();
        log_error(strtoupper($providerName ?: $activeProvider ?: 'ai') . ' call failed: ' . $e->getMessage());
        $providerResponse = null;
    }
}

// Choose final response (provider if ok, else static mock)
if ($providerResponse) {
    $out = [
        'summary' => $providerResponse['summary'],
        'patient_tip' => $providerResponse['patient_tip'],
        'sources' => $providerResponse['sources'] ?? $sources,
    ];
} else {
    $out = ['summary' => $summary, 'patient_tip' => $patient_tip, 'sources' => $sources];
}

// Log request minimally (redacted)
$promptPreview = json_encode([
    'psa_present' => (bool)$psa,
    'gleason_present' => (bool)$gleason,
]);
$responsePreview = substr($out['summary'] ?? '', 0, 1000);
$meta = json_encode([
    'used_provider' => (bool)$providerResponse,
]);

try {
    $stmt = $pdo->prepare('INSERT INTO ai_requests (user_id, endpoint, prompt, response, provider, provider_model, success, error, meta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $userId,
        'explain_results',
        $promptPreview,
        $responsePreview,
        $providerResponse ? ($providerName ?? 'ai') : 'mock',
        $usedModel,
        $providerResponse ? 1 : 0,
        $providerError,
        $meta,
    ]);
} catch (Exception $e) {
    try {
        $stmt = $pdo->prepare('INSERT INTO ai_requests (user_id, endpoint, prompt_hash, model, response_summary, created_at) VALUES (?, ?, ?, ?, ?, NOW())');
        $stmt->execute([
            $userId,
            'explain_results',
            substr(hash('sha256', $promptPreview ?? ''), 0, 32),
            $usedModel,
            substr($responsePreview ?? '', 0, 500),
        ]);
    } catch (Exception $ignored) {
        // best-effort logging
    }
}

json_response($out);

?>
