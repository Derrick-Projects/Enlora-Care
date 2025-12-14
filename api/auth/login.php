<?php
// api/auth/login.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$email = strtolower(trim($input['email'] ?? ''));
$password = $input['password'] ?? '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !$password) {
    json_response(['error' => 'Invalid input'], 400);
}

try {
    $stmt = $pdo->prepare('SELECT id, name, password_hash FROM users WHERE email = ?');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        json_response(['error' => 'Invalid credentials'], 401);
    }

    // Regenerate session id on login
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int)$user['id'];

    json_response(['ok' => true, 'user' => ['id' => $user['id'], 'name' => $user['name'], 'email' => $email]]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error'], 500);
}
