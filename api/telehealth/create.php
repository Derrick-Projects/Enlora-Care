<?php
// api/telehealth/create.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$provider = trim($input['provider'] ?? null);
$scheduled_at = $input['scheduled_at'] ?? null;
$status = trim($input['status'] ?? 'scheduled');
$notes = $input['notes'] ?? null;
$user_id = (int)$_SESSION['user_id'];

if (!$scheduled_at) json_response(['error' => 'Missing scheduled_at'], 400);

try {
    $stmt = $pdo->prepare('INSERT INTO telehealth_sessions (user_id, provider, scheduled_at, status, notes) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$user_id, $provider, $scheduled_at, $status, $notes]);
    json_response(['ok' => true, 'id' => (int)$pdo->lastInsertId()]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error'], 500);
}
