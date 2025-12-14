<?php
// api/consent/save.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$aiConsent = !empty($input['aiConsent']) ? 1 : 0;
$healthDataConsent = !empty($input['healthDataConsent']) ? 1 : 0;
$ack = !empty($input['acknowledgeRisks']) ? 1 : 0;

try {
    $stmt = $pdo->prepare('INSERT INTO consents (user_id, ai_consent, health_data_consent, ack_risks, created_at) VALUES (?, ?, ?, ?, NOW())');
    $stmt->execute([$_SESSION['user_id'], $aiConsent, $healthDataConsent, $ack]);
    json_response(['ok' => true]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error'], 500);
}
