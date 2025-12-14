<?php
// api/notes/create.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$user_id = (int)$_SESSION['user_id'];
$note_type = strtolower(trim($input['note_type'] ?? 'text'));
if (!in_array($note_type, ['text', 'voice'], true)) {
    json_response(['error' => 'Invalid note_type'], 400);
}

$content = null;
$transcript = null;
$audio_path = null;

if ($note_type === 'text') {
    $content = trim((string)($input['body'] ?? ''));
    if ($content === '') {
        json_response(['error' => 'Note text is required'], 400);
    }
    if (mb_strlen($content) > 5000) {
        json_response(['error' => 'Note is too long (max 5000 chars)'], 400);
    }
} else {
    $base64 = (string)($input['audio_base64'] ?? '');
    if ($base64 === '') {
        json_response(['error' => 'Voice note audio is required'], 400);
    }
    $transcript = trim((string)($input['body'] ?? '')) ?: null;
    $audio_path = save_voice_payload($base64, $user_id);
}

try {
    $stmt = $pdo->prepare('INSERT INTO private_notes (user_id, note_type, content, audio_path, transcript) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$user_id, $note_type, $content, $audio_path, $transcript]);
    $id = (int)$pdo->lastInsertId();

    $noteStmt = $pdo->prepare('SELECT id, note_type, content, transcript, audio_path, created_at FROM private_notes WHERE id = ? AND user_id = ?');
    $noteStmt->execute([$id, $user_id]);
    $note = $noteStmt->fetch();
    if (!$note) {
        json_response(['error' => 'Note not found after insert'], 500);
    }
    $note['audio_url'] = $note['audio_path'] ? build_audio_url((int)$note['id']) : null;
    json_response(['ok' => true, 'note' => $note]);
} catch (PDOException $e) {
    log_error('[notes/create] ' . $e->getMessage());
    json_response(['error' => 'DB error'], 500);
}

function save_voice_payload(string $payload, int $user_id): string {
    $maxBytes = 6 * 1024 * 1024; // ~6MB safety limit
    if (stripos($payload, 'base64,') !== false) {
        $payload = substr($payload, strpos($payload, 'base64,') + 7);
    }
    $payload = trim($payload);
    if ($payload === '') {
        json_response(['error' => 'Invalid audio payload'], 400);
    }
    $binary = base64_decode($payload, true);
    if ($binary === false) {
        json_response(['error' => 'Could not decode audio payload'], 400);
    }
    if (strlen($binary) > $maxBytes) {
        json_response(['error' => 'Audio file exceeds 6MB limit'], 400);
    }

    $baseDir = dirname(__DIR__) . '/../storage/voice_notes/' . $user_id;
    if (!is_dir($baseDir) && !@mkdir($baseDir, 0755, true) && !is_dir($baseDir)) {
        log_error('[notes/create] Failed to create voice note directory for user ' . $user_id);
        json_response(['error' => 'Storage error'], 500);
    }

    $filename = 'note_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.webm';
    $fullPath = $baseDir . '/' . $filename;

    if (@file_put_contents($fullPath, $binary, LOCK_EX) === false) {
        log_error('[notes/create] Failed to write voice note for user ' . $user_id);
        json_response(['error' => 'Could not save audio'], 500);
    }

    return 'voice_notes/' . $user_id . '/' . $filename;
}

function build_audio_url(int $noteId): string {
    $ts = time();
    return '/api/notes/audio.php?id=' . $noteId . '&t=' . $ts;
}
