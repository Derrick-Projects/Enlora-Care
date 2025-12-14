<?php
// api/ai/treatment_options.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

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

$diagnosis = isset($input['diagnosis']) ? trim(strval($input['diagnosis'])) : null;
$concerns = isset($input['concerns']) ? trim(strval($input['concerns'])) : null;

if (!$diagnosis) {
    json_response(['error' => 'Provide a brief diagnosis or condition summary'], 400);
}

// Prototype: return a conservative, non-prescriptive list of common treatment approaches
// with pros and cons and a strong safety disclaimer. Do NOT provide personalized
// treatment recommendations. Direct users to consult their clinicians.

$options = [];

// Example static mapping — expand later or wire to a model behind feature flag
$options[] = [
    'name' => 'Active Surveillance / Watchful Waiting',
    'pros' => [
        'Avoids immediate side effects from surgery or radiation',
        'Allows time to monitor disease behavior',
    ],
    'cons' => [
        'Requires frequent monitoring (blood tests/imaging)',
        'May cause anxiety for some patients',
    ],
];

$options[] = [
    'name' => 'Surgery (e.g., Prostatectomy)',
    'pros' => [
        'Can remove localized disease',
        'Potential for long-term disease control in suitable patients',
    ],
    'cons' => [
        'Surgical risks (bleeding, infection)',
        'Potential urinary or sexual side effects',
    ],
];

$options[] = [
    'name' => 'Radiation Therapy',
    'pros' => [
        'Non-surgical local control option',
        'Can be combined with other treatments',
    ],
    'cons' => [
        'Possible bowel or urinary side effects',
        'Requires multiple treatment sessions',
    ],
];

$options[] = [
    'name' => 'Systemic Therapy (e.g., Hormone Therapy, Chemotherapy)',
    'pros' => [
        'Treats disease that may have spread beyond a local area',
        'Can be effective in controlling progression',
    ],
    'cons' => [
        'Systemic side effects (fatigue, hot flashes, nausea)',
        'Often used in combination with other modalities',
    ],
];

$disclaimer = "This information is educational only and NOT medical advice. It is intentionally non-prescriptive. Discuss these options with your treating clinician who has your full medical history."
    . " If you are experiencing an emergency, seek immediate medical attention.";

$patient_tip = "When you speak with your clinician, bring your test reports, notes about symptoms, and a list of questions. Ask how each option may affect quality of life and what follow-up monitoring would look like.";

$sources = [
    ['title' => 'NHS: Treatment options - patient information', 'url' => 'https://www.nhs.uk/conditions/'],
];

// Minimal logging (prompt hash) — non-fatal if table missing
try {
    $stmt = $pdo->prepare('INSERT INTO ai_requests (user_id, endpoint, prompt_hash, model, response_summary, created_at) VALUES (?, ?, ?, ?, ?, NOW())');
    $promptHash = substr(hash('sha256', json_encode(['diagnosis' => substr($diagnosis,0,200), 'concerns' => $concerns ? 'yes' : 'no'])),0,32);
    $summary = substr(implode('; ', array_map(function($o){ return $o['name']; }, $options)),0,500);
    $stmt->execute([$userId, 'treatment_options', $promptHash, 'mock', $summary]);
} catch (Exception $e) {
    // ignore logging failures
}

json_response([
    'disclaimer' => $disclaimer,
    'patient_tip' => $patient_tip,
    'options' => $options,
    'sources' => $sources,
]);

?>
