<?php
// api/medications/save.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$name = trim($input['name'] ?? '');
$dose = $input['dose'] ?? null;
$schedule = $input['schedule'] ?? null;
$active = isset($input['active']) ? (int)$input['active'] : 1;
$notes = $input['notes'] ?? null;
$user_id = (int)$_SESSION['user_id'];

if (!$name) json_response(['error' => 'Missing name'], 400);

try {
    $stmt = $pdo->prepare('INSERT INTO medications (user_id, name, dose, schedule, active, notes) VALUES (?, ?, ?, ?, ?, ?)');
    $stmt->execute([$user_id, $name, $dose, $schedule, $active, $notes]);
    json_response(['ok' => true, 'id' => (int)$pdo->lastInsertId()]);
} catch (PDOException $e) {
    log_error('[medications/save] ' . $e->getMessage());
    json_response(['error' => 'DB error'], 500);
}
