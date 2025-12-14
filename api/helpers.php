<?php
// api/helpers.php
// Small helpers used by endpoints

function json_response($data, $code = 200) {
    // Ensure no stray output (warnings, whitespace) corrupts the JSON response
    while (ob_get_level() > 0) {
        ob_end_clean();
    }
    // Do not expose PHP warnings/notices in API responses; log them instead
    ini_set('display_errors', '0');
    header('Content-Type: application/json');
    http_response_code($code);
    echo json_encode($data);
    exit;
}

function get_json_input() {
    $raw = file_get_contents('php://input');
    if (!$raw) return null;
    $data = json_decode($raw, true);
    if (json_last_error() !== JSON_ERROR_NONE) return null;
    return $data;
}

function require_auth() {
    if (empty($_SESSION['user_id'])) {
        json_response(['error' => 'Not authenticated'], 401);
    }
}

function log_error($msg) {
    try {
        $dir = __DIR__ . '/logs';
        if (!is_dir($dir)) @mkdir($dir, 0755, true);
        $file = $dir . '/app.log';
        $ts = date('Y-m-d H:i:s');
        $line = "[$ts] " . trim($msg) . PHP_EOL;
        @file_put_contents($file, $line, FILE_APPEND | LOCK_EX);
    } catch (Exception $e) {
        // best effort logging — ignore failures
    }
}
