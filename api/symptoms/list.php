<?php
// api/symptoms/list.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$user_id = (int)$_SESSION['user_id'];
$limit = isset($_GET['limit']) ? min(100, (int)$_GET['limit']) : 50;

try {
    $stmt = $pdo->prepare('SELECT id, recorded_at, type, severity, notes FROM symptoms WHERE user_id = ? ORDER BY recorded_at DESC LIMIT ?');
    $stmt->execute([$user_id, $limit]);
    $rows = $stmt->fetchAll();
    json_response(['ok' => true, 'items' => $rows]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error'], 500);
}
