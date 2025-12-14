<?php
// api/telehealth/list.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$user_id = (int)$_SESSION['user_id'];
$limit = isset($_GET['limit']) ? min(100, (int)$_GET['limit']) : 50;

try {
    $stmt = $pdo->prepare('SELECT id, provider, scheduled_at, status, notes, created_at FROM telehealth_sessions WHERE user_id = ? ORDER BY scheduled_at DESC LIMIT ?');
    $stmt->execute([$user_id, $limit]);
    $rows = $stmt->fetchAll();
    json_response(['ok' => true, 'items' => $rows]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error'], 500);
}
