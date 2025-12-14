<?php
// api/symptoms/save.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$type = trim($input['type'] ?? '');
$severity = isset($input['severity']) ? (int)$input['severity'] : 0;
$notes = $input['notes'] ?? null;
$user_id = (int)$_SESSION['user_id'];

if (!$type) json_response(['error' => 'Missing type'], 400);

try {
    $stmt = $pdo->prepare('INSERT INTO symptoms (user_id, recorded_at, type, severity, notes) VALUES (?, NOW(), ?, ?, ?)');
    $stmt->execute([$user_id, $type, $severity, $notes]);
    json_response(['ok' => true, 'id' => (int)$pdo->lastInsertId()]);
} catch (PDOException $e) {
    // Log DB error server-side and return a generic message
    log_error('[symptoms/save] ' . $e->getMessage());
    json_response(['error' => 'DB error'], 500);
}
