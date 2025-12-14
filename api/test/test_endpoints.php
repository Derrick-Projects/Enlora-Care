<?php
// api/test/test_endpoints.php
// CLI script to run quick sanity checks against the Enlora Care API.
// Usage: php api/test/test_endpoints.php

$base = 'http://localhost/Companion_Care/api';
$cookieJar = sys_get_temp_dir() . '/cc_api_test_cookies.txt';
@unlink($cookieJar);

function do_post($url, $data, $cookieJar) {
    $ch = curl_init($url);
    $json = json_encode($data);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $json);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_COOKIEJAR, $cookieJar);
    curl_setopt($ch, CURLOPT_COOKIEFILE, $cookieJar);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    $body = curl_exec($ch);
    $info = curl_getinfo($ch);
    $err = curl_error($ch);
    // use curl_close but silence deprecated warning for older PHP versions
    if (function_exists('curl_close')) {
        @curl_close($ch);
    }
    $decoded = json_decode($body, true);
    return ['code' => $info['http_code'], 'body' => $decoded, 'raw' => $body, 'err' => $err];
}

function do_get($url, $cookieJar) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_COOKIEFILE, $cookieJar);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    $body = curl_exec($ch);
    $info = curl_getinfo($ch);
    $err = curl_error($ch);
    if (function_exists('curl_close')) {
        @curl_close($ch);
    }
    $decoded = json_decode($body, true);
    return ['code' => $info['http_code'], 'body' => $decoded, 'raw' => $body, 'err' => $err];
}

echo "Running API sanity tests against $base\n\n";

$email = 'test+cli@companioncare.test';
$password = 'Password123!';

// 1) Register
$reg = do_post("$base/auth/register.php", ['name' => 'CLI Tester', 'email' => $email, 'password' => $password], $cookieJar);
echo "Register ({$reg['code']}):\n";
print_r($reg['body']);

// 2) Login
$login = do_post("$base/auth/login.php", ['email' => $email, 'password' => $password], $cookieJar);
echo "Login ({$login['code']}):\n";
print_r($login['body']);

// 3) Me
$me = do_get("$base/auth/me.php", $cookieJar);
echo "Me ({$me['code']}):\n";
print_r($me['body']);

// 4) Save consent
$consent = do_post("$base/consent/save.php", ['aiConsent' => true, 'healthDataConsent' => true, 'acknowledgeRisks' => true], $cookieJar);
echo "Consent save ({$consent['code']}):\n";
print_r($consent['body']);

// 5) Logout
$logout = do_post("$base/auth/logout.php", [], $cookieJar);
echo "Logout ({$logout['code']}):\n";
print_r($logout['body']);

// 6) Me after logout
$me2 = do_get("$base/auth/me.php", $cookieJar);
echo "Me after logout ({$me2['code']}):\n";
print_r($me2['body']);

echo "\nTemporary cookie jar: $cookieJar\n";
echo "Done.\n";
