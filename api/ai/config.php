<?php
// api/ai/config.php
// AI provider configuration - load from environment and optional .env file.

ai_try_load_dotenv();

// Preferred: set AI provider details via environment (outside repo)
define('AI_PROVIDER', getenv('AI_PROVIDER') !== false ? getenv('AI_PROVIDER') : (defined('AI_PROVIDER') ? AI_PROVIDER : 'ollama'));
define('HF_API_KEY', getenv('HF_API_KEY') !== false ? getenv('HF_API_KEY') : (defined('HF_API_KEY') ? HF_API_KEY : null));
define('HF_MODEL', getenv('HF_MODEL') !== false ? getenv('HF_MODEL') : (defined('HF_MODEL') ? HF_MODEL : 'meta-llama/Llama-3-8b-Instruct'));
define('OLLAMA_BASE_URL', getenv('OLLAMA_BASE_URL') !== false ? getenv('OLLAMA_BASE_URL') : (defined('OLLAMA_BASE_URL') ? OLLAMA_BASE_URL : 'http://localhost:11434'));
define('OLLAMA_MODEL', getenv('OLLAMA_MODEL') !== false ? getenv('OLLAMA_MODEL') : (defined('OLLAMA_MODEL') ? OLLAMA_MODEL : 'mistral'));
define('AI_ENABLED', getenv('AI_ENABLED') !== false ? (bool)getenv('AI_ENABLED') : true);

function ai_active_provider(): string {
    return strtolower(AI_PROVIDER);
}

// Helper: whether we should call configured provider
function ai_should_use_provider(): bool {
    if (!AI_ENABLED) {
        return false;
    }
    $provider = ai_active_provider();
    if ($provider === 'huggingface') {
        return !empty(HF_API_KEY);
    }
    if ($provider === 'ollama') {
        return !empty(OLLAMA_MODEL) && !empty(OLLAMA_BASE_URL);
    }
    return false;
}

function ai_try_load_dotenv(): void {
    static $loaded = false;
    if ($loaded) {
        return;
    }
    $loaded = true;

    $candidates = [
        dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . '.env',
        dirname(__DIR__) . DIRECTORY_SEPARATOR . '.env',
    ];

    foreach ($candidates as $path) {
        if (!is_readable($path)) {
            continue;
        }
        $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if ($lines === false) {
            continue;
        }
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || ai_str_starts_with($line, '#')) {
                continue;
            }
            $parts = explode('=', $line, 2);
            if (count($parts) !== 2) {
                continue;
            }
            $key = trim($parts[0]);
            $value = trim($parts[1]);
            $value = trim($value, "'\"");
            if ($key === '') {
                continue;
            }
            if (getenv($key) === false) {
                putenv($key . '=' . $value);
                $_ENV[$key] = $value;
            }
        }
        // Stop after the first readable .env file
        break;
    }
}

function ai_str_starts_with(string $haystack, string $needle): bool {
    if (function_exists('str_starts_with')) {
        return str_starts_with($haystack, $needle);
    }
    return substr($haystack, 0, strlen($needle)) === $needle;
}

?>
