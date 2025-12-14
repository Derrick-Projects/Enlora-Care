<?php
// api/appointments/create.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$title = trim($input['title'] ?? '');
$scheduled_at = $input['scheduled_at'] ?? null;
$notes = $input['notes'] ?? null;
$user_id = (int)$_SESSION['user_id'];

if (!$title || !$scheduled_at) json_response(['error' => 'Missing fields'], 400);

try {
    $stmt = $pdo->prepare('INSERT INTO appointments (user_id, title, scheduled_at, notes) VALUES (?, ?, ?, ?)');
    $stmt->execute([$user_id, $title, $scheduled_at, $notes]);
    json_response(['ok' => true, 'id' => (int)$pdo->lastInsertId()]);
} catch (PDOException $e) {
    // Return DB error detail for debugging (remove detail in production)
    json_response(['error' => 'DB error', 'detail' => $e->getMessage()], 500);
}
