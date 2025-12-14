<?php
// api/onboarding/complete.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$user_id = (int)$_SESSION['user_id'];
$input = get_json_input();
$completed = isset($input['completed']) ? (int)$input['completed'] : 1;

try {
    $stmt = $pdo->prepare('INSERT INTO onboarding (user_id, completed, completed_at) VALUES (?, ?, NOW()) ON DUPLICATE KEY UPDATE completed = VALUES(completed), completed_at = IF(VALUES(completed)=1, NOW(), completed_at)');
    $stmt->execute([$user_id, $completed]);
    json_response(['ok' => true]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error'], 500);
}
