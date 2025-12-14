<?php
// api/medications/list.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$user_id = (int)$_SESSION['user_id'];
$limit = isset($_GET['limit']) ? min(200, (int)$_GET['limit']) : 200;

try {
    $stmt = $pdo->prepare('SELECT id, name, dose, schedule, active, notes, created_at FROM medications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?');
    $stmt->execute([$user_id, $limit]);
    $rows = $stmt->fetchAll();
    json_response(['ok' => true, 'items' => $rows]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error'], 500);
}
