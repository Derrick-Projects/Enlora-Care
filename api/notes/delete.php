<?php
// api/notes/delete.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$note_id = isset($input['id']) ? (int)$input['id'] : 0;
if ($note_id <= 0) json_response(['error' => 'Invalid id'], 400);
$user_id = (int)$_SESSION['user_id'];

try {
    $stmt = $pdo->prepare('SELECT audio_path FROM private_notes WHERE id = ? AND user_id = ? AND is_archived = 0');
    $stmt->execute([$note_id, $user_id]);
    $row = $stmt->fetch();
    if (!$row) {
        json_response(['error' => 'Note not found'], 404);
    }

    $upd = $pdo->prepare('UPDATE private_notes SET is_archived = 1 WHERE id = ? AND user_id = ?');
    $upd->execute([$note_id, $user_id]);

    if (!empty($row['audio_path'])) {
        $storageRoot = realpath(dirname(__DIR__) . '/../storage');
        $fullPath = realpath(dirname(__DIR__) . '/../storage/' . $row['audio_path']);
        if ($storageRoot && $fullPath && strpos($fullPath, $storageRoot) === 0) {
            @unlink($fullPath);
        }
    }

    json_response(['ok' => true]);
} catch (PDOException $e) {
    log_error('[notes/delete] ' . $e->getMessage());
    json_response(['error' => 'DB error'], 500);
}
