<?php
// api/appointments/list.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$user_id = (int)$_SESSION['user_id'];
$future_only = isset($_GET['future']) ? (int)$_GET['future'] : 1;
$limit = isset($_GET['limit']) ? min(200, (int)$_GET['limit']) : 100;

try {
    if ($future_only) {
        $stmt = $pdo->prepare('SELECT id, title, scheduled_at, notes FROM appointments WHERE user_id = ? AND scheduled_at >= NOW() ORDER BY scheduled_at ASC LIMIT ?');
    } else {
        $stmt = $pdo->prepare('SELECT id, title, scheduled_at, notes FROM appointments WHERE user_id = ? ORDER BY scheduled_at DESC LIMIT ?');
    }
    $stmt->execute([$user_id, $limit]);
    $rows = $stmt->fetchAll();
    json_response(['ok' => true, 'items' => $rows]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error'], 500);
}
