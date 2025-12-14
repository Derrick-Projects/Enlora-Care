<?php
// api/onboarding/save.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$user_id = (int)$_SESSION['user_id'];
$language = trim($input['language'] ?? 'en');
$journey_stage = trim($input['journey_stage'] ?? '');
$consents = $input['consents'] ?? null; // expect array/object
$hospital = trim($input['hospital'] ?? null);
$first_appointment = $input['first_appointment'] ?? null;
$completed = isset($input['completed']) ? (int)$input['completed'] : 0;

try {
    $jsonConsents = $consents ? json_encode($consents) : null;
    $stmt = $pdo->prepare('INSERT INTO onboarding_details (user_id, language, journey_stage, consents, hospital, first_appointment, completed, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE language = VALUES(language), journey_stage = VALUES(journey_stage), consents = VALUES(consents), hospital = VALUES(hospital), first_appointment = VALUES(first_appointment), completed = VALUES(completed), updated_at = NOW()');
    $stmt->execute([$user_id, $language, $journey_stage, $jsonConsents, $hospital, $first_appointment, $completed]);
    json_response(['ok' => true]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error', 'detail' => $e->getMessage()], 500);
}
