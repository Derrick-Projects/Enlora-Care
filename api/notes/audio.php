<?php
// api/notes/audio.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$note_id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if ($note_id <= 0) json_response(['error' => 'Invalid id'], 400);
$user_id = (int)$_SESSION['user_id'];

try {
    $stmt = $pdo->prepare('SELECT audio_path FROM private_notes WHERE id = ? AND user_id = ? AND is_archived = 0');
    $stmt->execute([$note_id, $user_id]);
    $row = $stmt->fetch();
    if (!$row || empty($row['audio_path'])) {
        json_response(['error' => 'Audio not found'], 404);
    }

    $storageRoot = realpath(dirname(__DIR__) . '/../storage');
    $fullPath = realpath(dirname(__DIR__) . '/../storage/' . $row['audio_path']);
    if (!$storageRoot || !$fullPath || strpos($fullPath, $storageRoot) !== 0 || !is_file($fullPath)) {
        log_error('[notes/audio] Invalid path for note ' . $note_id);
        json_response(['error' => 'Audio unavailable'], 404);
    }

    $ext = strtolower(pathinfo($fullPath, PATHINFO_EXTENSION));
    $mime = 'audio/webm';
    if ($ext === 'mp3') $mime = 'audio/mpeg';
    if ($ext === 'wav') $mime = 'audio/wav';
    $size = filesize($fullPath);

    while (ob_get_level() > 0) {
        ob_end_clean();
    }
    header('Content-Type: ' . $mime);
    header('Content-Length: ' . $size);
    header('Content-Disposition: inline; filename="voice-note-' . $note_id . '.' . $ext . '"');
    header('Cache-Control: private, max-age=0, no-cache');
    readfile($fullPath);
    exit;
} catch (PDOException $e) {
    log_error('[notes/audio] ' . $e->getMessage());
    json_response(['error' => 'DB error'], 500);
}
