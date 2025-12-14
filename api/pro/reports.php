<?php
// api/pro/reports.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$user_id = (int)$_SESSION['user_id'];

// Simple endpoint to create or list PRO reports. POST to create, GET to list latest.
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = get_json_input();
    if (!$input) json_response(['error' => 'Invalid JSON'], 400);
    $report_type = $input['report_type'] ?? 'summary';
    $data = json_encode($input['data'] ?? null);
    try {
        $stmt = $pdo->prepare('INSERT INTO pro_reports (user_id, report_type, data) VALUES (?, ?, ?)');
        $stmt->execute([$user_id, $report_type, $data]);
        json_response(['ok' => true, 'id' => (int)$pdo->lastInsertId()]);
    } catch (PDOException $e) {
        log_error('[pro/reports POST] ' . $e->getMessage());
        json_response(['error' => 'DB error'], 500);
    }
} else {
    $limit = isset($_GET['limit']) ? min(50, (int)$_GET['limit']) : 10;
    try {
        $stmt = $pdo->prepare('SELECT id, report_type, data, created_at FROM pro_reports WHERE user_id = ? ORDER BY created_at DESC LIMIT ?');
        $stmt->execute([$user_id, $limit]);
        $rows = $stmt->fetchAll();
        // decode JSON data per item
        foreach ($rows as &$r) {
            $r['data'] = $r['data'] ? json_decode($r['data'], true) : null;
        }
        json_response(['ok' => true, 'items' => $rows]);
    } catch (PDOException $e) {
        log_error('[pro/reports GET] ' . $e->getMessage());
        json_response(['error' => 'DB error'], 500);
    }
}
