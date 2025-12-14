<?php
// api/notes/list.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$user_id = (int)$_SESSION['user_id'];
$limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
if ($limit < 1) $limit = 1;
if ($limit > 200) $limit = 200;

try {
    $sql = 'SELECT id, note_type, content, transcript, audio_path, created_at FROM private_notes WHERE user_id = :uid AND is_archived = 0 ORDER BY created_at DESC LIMIT ' . $limit;
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':uid' => $user_id]);
    $rows = $stmt->fetchAll();
    $notes = array_map(function ($row) {
        $row['audio_url'] = $row['audio_path'] ? build_audio_url((int)$row['id']) : null;
        return $row;
    }, $rows);
    json_response(['notes' => $notes]);
} catch (PDOException $e) {
    log_error('[notes/list] ' . $e->getMessage());
    json_response(['error' => 'DB error'], 500);
}

function build_audio_url(int $noteId): string {
    $ts = time();
    return '/api/notes/audio.php?id=' . $noteId . '&t=' . $ts;
}
