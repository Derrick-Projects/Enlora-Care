<?php
// api/ai/providers/ollama.php
// Minimal wrapper for talking to a local Ollama runtime via /api/chat.

function ollama_chat(string $baseUrl, string $model, array $messages, array $options = []): string {
    if (trim($model) === '') {
        throw new InvalidArgumentException('Ollama model is not configured');
    }
    if (empty($messages)) {
        throw new InvalidArgumentException('Ollama chat requires at least one message');
    }

    $url = rtrim($baseUrl ?: 'http://localhost:11434', '/') . '/api/chat';

    $payloadMessages = [];
    foreach ($messages as $message) {
        if (!is_array($message)) {
            continue;
        }
        $role = strtolower($message['role'] ?? 'user');
        if (!in_array($role, ['system', 'user', 'assistant'], true)) {
            $role = 'user';
        }
        $content = trim(strval($message['content'] ?? ''));
        if ($content === '') {
            continue;
        }
        $payloadMessages[] = ['role' => $role, 'content' => $content];
    }

    if (empty($payloadMessages)) {
        throw new InvalidArgumentException('No valid chat messages were provided to Ollama');
    }

    $payload = [
        'model' => $model,
        'messages' => $payloadMessages,
        'stream' => false,
    ];

    // Allow callers to pass generation parameters like temperature, top_p, etc.
    foreach (['temperature', 'top_p', 'top_k', 'repeat_penalty', 'max_tokens'] as $key) {
        if (isset($options[$key])) {
            $payload[$key] = $options[$key];
        }
    }

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_TIMEOUT, isset($options['timeout']) ? (int)$options['timeout'] : 45);

    $resp = curl_exec($ch);
    $err = curl_error($ch);
    $code = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);

    if ($err) {
        throw new Exception('Ollama request error: ' . $err);
    }
    if ($code >= 400) {
        throw new Exception('Ollama returned HTTP ' . $code . ': ' . substr($resp, 0, 1000));
    }

    $decoded = json_decode($resp, true);
    if (!is_array($decoded) || !isset($decoded['message']['content'])) {
        throw new Exception('Unexpected response from Ollama: ' . substr($resp ?? '', 0, 1000));
    }

    return trim(strval($decoded['message']['content']));
}

?>
