<?php
// api/auth/register.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$name = trim($input['name'] ?? '');
$email = strtolower(trim($input['email'] ?? ''));
$password = $input['password'] ?? '';

if (!$name || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
    json_response(['error' => 'Invalid input'], 400);
}

try {
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        json_response(['error' => 'User already exists'], 409);
    }

    $pwHash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, NOW())');
    $stmt->execute([$name, $email, $pwHash]);

    json_response(['ok' => true]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error'], 500);
}
