<?php
// api/ai/providers/huggingface.php
// Minimal wrapper for HuggingFace Inference API calls.

function hf_call_model(string $model, string $input_text, string $api_key, array $options = []) {
    $url = "https://api-inference.huggingface.co/models/" . urlencode($model);

    // Default generation parameters tuned for instruction/chat-capable Llama models
    // These are conservative defaults for an instruct/chat model. Callers may override via $options.
    $defaultParameters = [
        'max_new_tokens' => 512,
        'temperature' => 0.2,
        'top_k' => 50,
        'top_p' => 0.95,
        'repetition_penalty' => 1.1,
        // 'do_sample' => true, // HF may infer sampling from temperature/top_p
    ];

    $payload = [
        'inputs' => $input_text,
        'options' => ['wait_for_model' => true],
        'parameters' => $defaultParameters,
    ];

    // Allow caller to override parameters/options via $options['parameters'] or $options['options']
    if (!empty($options) && is_array($options)) {
        if (isset($options['parameters']) && is_array($options['parameters'])) {
            $payload['parameters'] = array_merge($payload['parameters'], $options['parameters']);
        }
        if (isset($options['options']) && is_array($options['options'])) {
            $payload['options'] = array_merge($payload['options'], $options['options']);
        }
    }

    $ch = curl_init($url);
    $headers = [
        'Authorization: Bearer ' . $api_key,
        'Content-Type: application/json'
    ];
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_TIMEOUT, 60);

    $resp = curl_exec($ch);
    $err = curl_error($ch);
    $code = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);

    if ($err) {
        throw new Exception('HF request error: ' . $err);
    }
    if ($code >= 400) {
        throw new Exception('HF returned HTTP ' . $code . ': ' . substr($resp, 0, 1000));
    }

    // Try to decode as JSON
    $decoded = json_decode($resp, true);
    if ($decoded !== null) {
        // Many HF text-generation models return an array with 'generated_text'
        if (isset($decoded[0]) && is_array($decoded[0]) && isset($decoded[0]['generated_text'])) {
            return $decoded[0]['generated_text'];
        }
        // Some models may return text directly as a key
        if (isset($decoded['generated_text'])) return $decoded['generated_text'];
        // Some models return a JSON object already
        return json_encode($decoded);
    }

    // If not JSON, return raw string
    return $resp;
}
