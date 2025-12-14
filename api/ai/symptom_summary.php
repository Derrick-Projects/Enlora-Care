<?php
// api/ai/symptom_summary.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/config.php';

$activeProvider = ai_active_provider();
if ($activeProvider === 'huggingface') {
    require_once __DIR__ . '/providers/huggingface.php';
} elseif ($activeProvider === 'ollama') {
    require_once __DIR__ . '/providers/ollama.php';
}

require_auth();
$input = get_json_input();
if (!is_array($input)) {
    $input = [];
}

$userId = (int)$_SESSION['user_id'];

// Check consent for AI usage
try {
    $stmt = $pdo->prepare('SELECT ai_consent FROM consents WHERE user_id = ? ORDER BY created_at DESC LIMIT 1');
    $stmt->execute([$userId]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row || intval($row['ai_consent']) !== 1) {
        json_response(['error' => 'AI processing consent not given'], 403);
    }
} catch (PDOException $e) {
    log_error('Consent lookup failed in symptom_summary: ' . $e->getMessage());
    json_response(['error' => 'Server error'], 500);
}

$limit = isset($input['limit']) ? (int)$input['limit'] : 14;
$limit = max(5, min(40, $limit));

try {
    $stmt = $pdo->prepare('SELECT recorded_at, type, severity, notes FROM symptoms WHERE user_id = ? ORDER BY recorded_at DESC LIMIT ?');
    $stmt->bindValue(1, $userId, PDO::PARAM_INT);
    $stmt->bindValue(2, $limit, PDO::PARAM_INT);
    $stmt->execute();
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    log_error('symptom_summary query failed: ' . $e->getMessage());
    json_response(['error' => 'Unable to read symptom data'], 500);
}

if (!$rows) {
    json_response([
        'summary' => 'No symptom entries found yet. Log a few days of symptoms to unlock AI summaries.',
        'key_trends' => [],
        'questions' => [
            'What symptom patterns should I track to prepare for my next visit?',
        ],
        'alerts' => [],
        'recent_entries' => [],
        'source' => 'none',
        'generated_at' => date(DATE_ATOM),
        'disclaimer' => 'Educational only – not a diagnosis or treatment plan.',
    ]);
}

$recentEntries = array_map(function ($row) {
    $ts = isset($row['recorded_at']) ? strtotime($row['recorded_at']) : time();
    return [
        'recorded_at' => date(DATE_ATOM, $ts),
        'type' => $row['type'] ?? 'unknown',
        'severity' => isset($row['severity']) ? (int)$row['severity'] : 0,
        'notes' => sanitize_note($row['notes'] ?? ''),
    ];
}, $rows);

$stats = build_symptom_stats($recentEntries);
$trendBullets = build_trend_bullets($stats);
$ruleAlerts = build_rule_alerts($recentEntries, $stats);
$fallbackSummary = build_fallback_summary($stats, count($recentEntries));
$fallbackQuestions = build_care_questions($stats);

$providerPayload = null;
$providerUsed = false;
$providerName = null;
$providerModel = null;

if (ai_should_use_provider()) {
    try {
        $contextLines = build_context_lines($recentEntries);
        $systemMessage = <<<SYS
You are an oncology support assistant that creates safe, educational summaries from prostate-cancer symptom logs. Use a warm, neutral tone, avoid medical advice, and never recommend medications or dosing. Do not infer diagnosis. Return JSON with keys: summary (string, 2-3 sentences), key_trends (array of <=4 short bullet strings), questions (array of <=3 patient-facing questions for their clinician), alerts (array of <=3 short caution statements if warranted; may be empty). Include the sentence "Educational only – not a diagnosis or treatment plan." when appropriate.
SYS;
        $userMessage = "Symptom log (most recent first):\n" . $contextLines;
        $prompt = $systemMessage . "\n\n" . $userMessage;

        if ($activeProvider === 'ollama') {
            $raw = ollama_chat(
                OLLAMA_BASE_URL,
                OLLAMA_MODEL,
                [
                    ['role' => 'system', 'content' => $systemMessage],
                    ['role' => 'user', 'content' => $userMessage],
                ],
                ['temperature' => 0.15, 'max_tokens' => 380]
            );
            $providerName = 'ollama';
            $providerModel = OLLAMA_MODEL;
        } else {
            $raw = hf_call_model(
                HF_MODEL,
                $prompt,
                HF_API_KEY,
                ['parameters' => ['max_new_tokens' => 380, 'temperature' => 0.15]]
            );
            $providerName = 'huggingface';
            $providerModel = HF_MODEL;
        }
        $decoded = json_decode($raw, true);
        if ($decoded === null && preg_match('/\{.*\}/s', $raw, $m)) {
            $decoded = json_decode($m[0], true);
        }
        if (is_array($decoded) && isset($decoded['summary'])) {
            $providerPayload = [
                'summary' => trim((string)$decoded['summary']),
                'key_trends' => normalize_string_array($decoded['key_trends'] ?? []),
                'questions' => normalize_string_array($decoded['questions'] ?? []),
                'alerts' => normalize_string_array($decoded['alerts'] ?? []),
            ];
            $providerUsed = true;
        }
    } catch (Exception $e) {
        log_error(strtoupper($providerName ?: $activeProvider ?: 'ai') . ' symptom summary error: ' . $e->getMessage());
        $providerPayload = null;
    }
}

$final = $providerPayload ?? [
    'summary' => $fallbackSummary,
    'key_trends' => $trendBullets,
    'questions' => $fallbackQuestions,
    'alerts' => $ruleAlerts,
];

$finalAlerts = array_values(array_filter(array_unique(array_merge($ruleAlerts, $final['alerts'] ?? []))));

$out = [
    'summary' => $final['summary'],
    'key_trends' => array_values($final['key_trends'] ?? []),
    'questions' => array_values($final['questions'] ?? []),
    'alerts' => $finalAlerts,
    'recent_entries' => $recentEntries,
    'source' => $providerUsed ? ($providerName ?? 'ai') : 'local_rules',
    'generated_at' => date(DATE_ATOM),
    'disclaimer' => 'Educational only – not a diagnosis or treatment plan.',
];

$logPrompt = 'entries=' . count($recentEntries) . ';limit=' . $limit;
$logResponse = substr($out['summary'] ?? '', 0, 1000);
$meta = json_encode([
    'used_provider' => $providerUsed,
    'entry_count' => count($recentEntries),
]);
try {
    $stmt = $pdo->prepare('INSERT INTO ai_requests (user_id, endpoint, prompt, response, provider, provider_model, success, meta) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $userId,
        'symptom_summary',
        $logPrompt,
        $logResponse,
        $providerUsed ? ($providerName ?? 'ai') : 'mock',
        $providerUsed ? ($providerModel ?? 'unknown') : 'local_rules',
        $providerUsed ? 1 : 0,
        $meta,
    ]);
} catch (Exception $e) {
    try {
        $stmt = $pdo->prepare('INSERT INTO ai_requests (user_id, endpoint, prompt_hash, model, response_summary, created_at) VALUES (?, ?, ?, ?, ?, NOW())');
        $stmt->execute([
            $userId,
            'symptom_summary',
            substr(hash('sha256', $logPrompt), 0, 32),
            $providerUsed ? ($providerModel ?? 'unknown') : 'local_rules',
            substr($logResponse, 0, 500),
        ]);
    } catch (Exception $ignored) {
        // logging best-effort
    }
}

json_response($out);

function sanitize_note(string $value): ?string {
    $trimmed = trim($value);
    if ($trimmed === '') {
        return null;
    }
    if (function_exists('mb_substr')) {
        $trimmed = mb_substr($trimmed, 0, 180);
    } else {
        $trimmed = substr($trimmed, 0, 180);
    }
    return $trimmed;
}

function build_symptom_stats(array $entries): array {
    $stats = [];
    foreach ($entries as $entry) {
        $type = strtolower($entry['type'] ?? 'other');
        if (!isset($stats[$type])) {
            $stats[$type] = [
                'count' => 0,
                'total' => 0,
                'max' => -1,
                'max_date' => null,
                'latest' => null,
                'note_hits' => [],
            ];
        }
        $stats[$type]['count']++;
        $stats[$type]['total'] += $entry['severity'];
        if ($entry['severity'] > $stats[$type]['max']) {
            $stats[$type]['max'] = $entry['severity'];
            $stats[$type]['max_date'] = $entry['recorded_at'];
        }
        if ($stats[$type]['latest'] === null) {
            $stats[$type]['latest'] = $entry;
        }
        if (!empty($entry['notes'])) {
            $stats[$type]['note_hits'][] = $entry['notes'];
        }
    }
    foreach ($stats as $type => $info) {
        $stats[$type]['avg'] = $info['count'] ? ($info['total'] / $info['count']) : 0;
    }
    return $stats;
}

function build_trend_bullets(array $stats): array {
    uasort($stats, function ($a, $b) {
        return ($b['avg'] ?? 0) <=> ($a['avg'] ?? 0);
    });
    $bullets = [];
    foreach ($stats as $type => $info) {
        $label = ucfirst($type);
        $avg = number_format($info['avg'] ?? 0, 1);
        $latestSeverity = $info['latest']['severity'] ?? null;
        $latestStr = $latestSeverity !== null ? $latestSeverity . '/10 most recent' : '';
        $bullets[] = sprintf('%s averages %s/10 over %d logs (%s).', $label, $avg, $info['count'], $latestStr);
        if (count($bullets) >= 4) {
            break;
        }
    }
    return $bullets;
}

function build_rule_alerts(array $entries, array $stats): array {
    $alerts = [];
    foreach ($entries as $entry) {
        if ($entry['severity'] >= 8) {
            $alerts[] = ucfirst($entry['type']) . ' reached ' . $entry['severity'] . '/10 on ' . date('M j', strtotime($entry['recorded_at'])) . '. Consider alerting your clinician if this persists.';
        }
        if ($entry['notes']) {
            $lower = strtolower($entry['notes']);
            foreach (['blood', 'clots', 'fever', 'chills', 'emergency', 'chest pain'] as $keyword) {
                if (strpos($lower, $keyword) !== false) {
                    $alerts[] = 'Note mentions "' . $keyword . '". Escalate symptoms like this with your care team immediately.';
                    break;
                }
            }
        }
    }
    if (!$alerts && $stats) {
        $top = array_key_first($stats);
        if ($top !== null && ($stats[$top]['avg'] ?? 0) >= 6) {
            $alerts[] = ucfirst($top) . ' has stayed above 6/10 on average. Discuss supportive strategies with your clinician.';
        }
    }
    return array_values(array_unique($alerts));
}

function build_fallback_summary(array $stats, int $count): string {
    if (!$stats) {
        return 'Recent entries are limited, so there are no visible symptom trends yet.';
    }
    uasort($stats, function ($a, $b) {
        return ($b['avg'] ?? 0) <=> ($a['avg'] ?? 0);
    });
    $parts = [];
    $parts[] = 'Based on your last ' . $count . ' symptom logs, here are the strongest patterns we see.';
    $i = 0;
    foreach ($stats as $type => $info) {
        $label = ucfirst($type);
        $avg = number_format($info['avg'] ?? 0, 1);
        $max = $info['max'];
        $maxDate = $info['max_date'] ? date('M j', strtotime($info['max_date'])) : 'recent entries';
        $parts[] = sprintf('%s is averaging %s/10 with a recent peak of %s/10 (%s).', $label, $avg, $max, $maxDate);
        $i++;
        if ($i >= 2) {
            break;
        }
    }
    $parts[] = 'Use this overview to guide conversations with your care team and note any changes you want to discuss.';
    return implode(' ', $parts);
}

function build_care_questions(array $stats): array {
    $questions = [];
    uasort($stats, function ($a, $b) {
        return ($b['avg'] ?? 0) <=> ($a['avg'] ?? 0);
    });
    foreach ($stats as $type => $info) {
        $label = ucfirst($type);
        $questions[] = 'What adjustments could help manage my ' . strtolower($label) . ' levels, which have been averaging ' . number_format($info['avg'] ?? 0, 1) . '/10?';
        if (count($questions) >= 2) {
            break;
        }
    }
    $questions[] = 'Are there warning signs I should watch for if these symptom patterns continue?';
    return array_slice($questions, 0, 3);
}

function build_context_lines(array $entries): string {
    $slice = array_slice(array_reverse($entries), 0, 12);
    $lines = [];
    foreach ($slice as $entry) {
        $line = date('M j', strtotime($entry['recorded_at'])) . ' | ' . ucfirst($entry['type']) . ' ' . $entry['severity'] . '/10';
        if (!empty($entry['notes'])) {
            $line .= ' | notes: ' . $entry['notes'];
        }
        $lines[] = $line;
    }
    return implode("\n", $lines);
}

function normalize_string_array($value): array {
    if (!is_array($value)) {
        return [];
    }
    return array_values(array_filter(array_map(function ($item) {
        return is_string($item) ? trim($item) : '';
    }, $value)));
}
