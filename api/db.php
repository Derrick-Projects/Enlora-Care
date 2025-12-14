<?php
// api/db.php
// Minimal PDO-based MySQL connection. Edit the credentials for your XAMPP setup.

declare(strict_types=1);

// Allow quick configuration via environment variables or fallback to these defaults
$dbHost = getenv('DB_HOST') ?: '127.0.0.1';
$dbName = getenv('DB_NAME') ?: 'companion_care';
$dbUser = getenv('DB_USER') ?: 'root';
$dbPass = getenv('DB_PASS') ?: ''; // XAMPP default often blank for root

$dsn = "mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4";

try {
    $pdo = new PDO($dsn, $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}

// Start a session if not already started (auth endpoints will use sessions)
if (session_status() === PHP_SESSION_NONE) {
    // Harden session cookie flags for production use where possible
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    if (PHP_VERSION_ID >= 70300) {
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'secure' => $secure,
            'httponly' => true,
            'samesite' => 'Lax'
        ]);
    } else {
        // fallback for older PHP versions
        session_set_cookie_params(0, '/', '', $secure, true);
    }
    session_start();
}

// Helper: allow CORS for local development (adjust for production!)
$isCli = (PHP_SAPI === 'cli' || defined('STDIN'));
if (!$isCli) {
    if (isset($_SERVER['HTTP_ORIGIN'])) {
        // Allow requests from localhost and same origin during development
        $allowed = [
            'http://localhost:3000',
            'http://127.0.0.1:3000',
            'http://localhost',
            'http://127.0.0.1'
        ];
        if (in_array($_SERVER['HTTP_ORIGIN'], $allowed)) {
            header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']);
            header('Access-Control-Allow-Credentials: true');
            header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
            header('Access-Control-Allow-Headers: Content-Type');
        }
    }

    // Handle preflight
    if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}
