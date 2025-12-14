<?php
// api/ai/chat.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';
require_once __DIR__ . '/config.php';

$activeProvider = ai_active_provider();
if ($activeProvider === 'huggingface') {
    require_once __DIR__ . '/providers/huggingface.php';
} elseif ($activeProvider === 'ollama') {
    require_once __DIR__ . '/providers/ollama.php';
}

require_auth();
$input = get_json_input();
if (!$input || !isset($input['message'])) json_response(['error' => 'Invalid JSON'], 400);

$userId = $_SESSION['user_id'];

// Consent check
try {
    $stmt = $pdo->prepare('SELECT ai_consent FROM consents WHERE user_id = ? ORDER BY created_at DESC LIMIT 1');
    $stmt->execute([$userId]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row || intval($row['ai_consent']) !== 1) {
        json_response(['error' => 'AI processing consent not given'], 403);
    }
} catch (PDOException $e) {
    log_error('Consent check failed: ' . $e->getMessage());
    json_response(['error' => 'Server error'], 500);
}

$msg = trim(strval($input['message']));
if ($msg === '') json_response(['error' => 'Empty message'], 400);

// Basic PII guardrail: detect obvious emails/phones/SSNs and refuse to process those requests
$contains_pii = false;
// email
if (preg_match('/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i', $msg)) $contains_pii = true;
// phone-like (simple)
if (preg_match('/\+?\d[\d \-()]{6,}\d/', $msg)) $contains_pii = true;
// SSN-ish (US)
if (preg_match('/\b\d{3}-?\d{2}-?\d{4}\b/', $msg)) $contains_pii = true;

if ($contains_pii) {
    json_response(['error' => 'Please remove personal identifiers from your message before using the chat.'], 400);
}

// Accept optional conversation array for multi-turn context: [{role:'user'|'assistant'|'system', text: '...'}]
$messages = [];
if (isset($input['messages']) && is_array($input['messages'])) {
    foreach ($input['messages'] as $m) {
        if (!is_array($m)) continue;
        $role = $m['role'] ?? 'user';
        $text = trim(strval($m['text'] ?? ''));
        if ($text === '') continue;
        // Ignore any incoming system messages from client to avoid duplicating the server system prompt
        if (strtolower($role) === 'system') continue;
        $messages[] = ['role' => $role, 'text' => $text];
    }
}
// Avoid appending duplicate last user message if client already included it; check last message text
$shouldAppend = true;
$last = end($messages);
if ($last && isset($last['role']) && strtolower($last['role']) === 'user' && isset($last['text']) && trim($last['text']) === $msg) {
    $shouldAppend = false;
}
if ($shouldAppend) {
    $messages[] = ['role' => 'user', 'text' => $msg];
}

// Build a single prompt string with system instructions + conversation turns for instruct models
$system = "You are an AI medical information assistant. Provide simple, calm, educational explanations. NEVER include disclaimers, warnings, or safety text unless the user explicitly asks for medical advice. Do NOT give diagnoses, prescriptive medical instructions, or dosing information. Keep answers concise and non-prescriptive.";

// Build provider chat messages (system + sanitized conversation turns)
$providerMessages = [
    ['role' => 'system', 'content' => $system],
];
foreach ($messages as $m) {
    $role = strtolower($m['role'] ?? 'user');
    $role = $role === 'assistant' ? 'assistant' : 'user';
    $providerMessages[] = ['role' => $role, 'content' => strval($m['text'])];
}

// Retain a single-turn prompt string for logging and Hugging Face fallback
$prompt = $system . "\n\n" . "User question: " . $msg . "\n\nAnswer in 3-5 concise sentences:";

$modelUsed = 'mock';
$reply = null;

// Call provider if enabled
if (ai_should_use_provider()) {
    try {
        if ($activeProvider === 'ollama') {
            $reply = ollama_chat(
                OLLAMA_BASE_URL,
                OLLAMA_MODEL,
                $providerMessages,
                ['temperature' => 0.2, 'max_tokens' => 512]
            );
            $modelUsed = OLLAMA_MODEL . '@ollama';
        } elseif ($activeProvider === 'huggingface') {
            $model = HF_MODEL;
            $out = hf_call_model($model, $prompt, HF_API_KEY, ['parameters' => ['max_new_tokens' => 512, 'temperature' => 0.2]]);
            if (is_string($out)) {
                $reply = trim($out);
            } else {
                $reply = json_encode($out);
            }
            $modelUsed = $model;
        }
    } catch (Exception $e) {
        log_error(strtoupper($activeProvider ?: 'ai') . ' call failed: ' . $e->getMessage());
        // fallback to mock reply below
        $reply = null;
    }
}

if (!$reply) {
    // Fallback safe responder: provide helpful, non-prescriptive education without echoing user input.
    function generate_fallback_reply(string $text): string {
        $t = strtolower($text);
        // Short patterns for common medical info queries
        if (strpos($t, 'prostate') !== false && strpos($t, 'cancer') !== false) {
            return "Prostate cancer is a disease where cells in the prostate gland grow uncontrollably. The prostate is a small gland in people assigned male at birth that helps make semen. Prostate cancer often grows slowly and may not cause symptoms early. Common ways it is detected include elevated PSA blood tests, abnormal digital rectal exam (DRE), and imaging or biopsy when indicated. Treatment depends on stage and patient factors and can include active surveillance, surgery, radiation, hormone therapy, or other options — discuss with your clinician for personalized care.";
        }
        if (strpos($t, 'lung') !== false && strpos($t, 'cancer') !== false) {
            return "Lung cancer is a disease in which cells in the lungs grow uncontrollably. The two main types are non-small cell lung cancer (NSCLC) and small cell lung cancer (SCLC). Symptoms can include persistent cough, coughing up blood, shortness of breath, and unexplained weight loss, but early stages may be asymptomatic. Diagnosis commonly uses imaging (X-ray, CT) and biopsy; treatment depends on type and stage and may include surgery, radiation, chemotherapy, targeted therapy, or immunotherapy. Discuss options with your care team for personalized recommendations.";
        }
        if (preg_match('/\b(psa)\b/i', $t)) {
            return "PSA (prostate-specific antigen) is a protein produced by the prostate. A higher PSA level can be caused by prostate cancer but also by benign conditions like prostatitis or enlarged prostate. PSA is one piece of information clinicians use along with exams and other tests when assessing prostate health.";
        }
        if (preg_match('/\b(symptom|symptoms)\b/i', $t) && strpos($t, 'prostate') !== false) {
            return "Early prostate cancer may not cause symptoms. When symptoms occur they can include difficulty urinating, blood in the urine or semen, and pelvic discomfort. These symptoms can have many causes — see your clinician for evaluation.";
        }
        if (preg_match('/gleason/i', $t)) {
            return "The Gleason score is a system to grade prostate cancer based on how abnormal the cancer cells look under a microscope. Pathologists assign a primary and secondary pattern (each scored 1–5) and sum them; common reported scores are 6 (less aggressive), 7 (intermediate), and 8–10 (more aggressive). The score helps guide prognosis and treatment decisions in combination with other tests.";
        }

        // If the user asks a direct 'what is' style question, attempt to answer from a small local knowledge map
        if (preg_match('/\b(what is|what are|define|explain)\s+(.+?)\??$/i', $text, $m)) {
            $term = trim($m[2]);
            // Clean suffixes and normalize
            $termClean = preg_replace('/[\?\.]+$/', '', $term);
            $key = strtolower($termClean);

            // Small in-process knowledge map for common terms (fallback when model unavailable)
            $kb = array(
                'prostate cancer' => "Prostate cancer is a disease where cells in the prostate gland grow uncontrollably. The prostate is a small gland in people assigned male at birth that helps make semen. Prostate cancer often grows slowly and may not cause symptoms early. Detection often uses PSA testing, rectal exam, imaging, and biopsy. Treatment depends on stage and patient factors and can include active surveillance, surgery, radiation, and systemic therapies.",
                'lung cancer' => "Lung cancer is a disease in which cells in the lungs grow uncontrollably. The two main categories are non-small cell and small cell lung cancer. Symptoms can include cough, shortness of breath, and weight loss; diagnosis uses imaging and biopsy. Treatments include surgery, radiation, chemotherapy, targeted therapy, and immunotherapy, depending on stage and type.",
                'gleason score' => "The Gleason score is a system to grade prostate cancer based on how abnormal the cancer cells look under a microscope. Pathologists assign a primary and secondary pattern (each scored 1–5) and sum them; common reported scores are 6 (less aggressive), 7 (intermediate), and 8–10 (more aggressive). It helps guide prognosis and treatment planning.",
                'psa' => "PSA (prostate-specific antigen) is a protein produced by the prostate. PSA blood tests can be used to screen or monitor prostate health; elevated levels may be due to cancer or benign conditions. PSA is one factor clinicians use alongside exams and imaging.",
                'cbc' => "CBC stands for Complete Blood Count. It measures components of the blood including red blood cells, white blood cells, hemoglobin, hematocrit, and platelets. Abnormal values can indicate infection, anemia, bleeding, or blood cancers and guide further testing.",
                'leukemia' => "Leukemia is a cancer of blood-forming tissues, including the bone marrow. It leads to abnormal white blood cell production, which can cause infections, anemia, and bleeding. Diagnosis typically uses blood tests and bone marrow biopsy; treatment varies by leukemia type and can include chemotherapy, targeted therapy, and stem cell transplant.",
                'racism' => "Racism is prejudice, discrimination, or antagonism directed against people because of their race or ethnicity. It is a social and structural issue, not a medical diagnosis, and can have wide-ranging effects on individuals' health and access to care. If you're asking about its health impacts, public health and social medicine research explores how racism contributes to health disparities.",
                'anemia' => "Anemia is a condition where the blood has a lower-than-normal number of red blood cells or hemoglobin, reducing oxygen delivery to tissues. Common causes include iron deficiency, chronic disease, or blood loss. Symptoms can include fatigue, shortness of breath, and pallor; diagnosis uses a CBC and additional tests to find the cause.",
                'diabetes' => "Diabetes is a group of metabolic diseases characterized by high blood sugar. Type 1 is caused by autoimmune destruction of insulin-producing cells; Type 2 is associated with insulin resistance. Management includes lifestyle, glucose monitoring, and medications; complications affect multiple organs if uncontrolled.",
            );

            // Direct match
            if (isset($kb[$key])) return $kb[$key];

            // Try contains-match for phrases like 'lung cancer' when user typed 'what is cancer of the lung'
            foreach ($kb as $k => $v) {
                if (stripos($key, $k) !== false || stripos($k, $key) !== false) return $v;
            }

            // If term is short (acronym), try upper-case key
            if (strlen($key) <= 5 && isset($kb[strtoupper($key)])) return $kb[strtoupper($key)];

            // Generic explanatory template: attempt to give a concise, neutral definition without leading disclaimers
            $simple = ucfirst($termClean) . " is a concept or medical term. In brief: provide a concise, general explanation and suggest consulting a clinician or trusted sources for specifics. If you want a more detailed explanation, ask for details about causes, symptoms, diagnosis, or treatment.";
            return $simple;
        }

        // Generic educational fallback (no leading disclaimer) — ask for a specific term or request
        return "I can explain medical terms or tests briefly — tell me which term you'd like explained (for example: 'What is PSA?' or 'What is a Gleason score?').";
    }

    $reply = generate_fallback_reply($msg);
}

// Final safety pass: refuse to provide prescriptive actions
if (preg_match('/\b(diagnos|prescrib|dose|take|administer|inject)\b/i', $reply)) {
    $reply = "I can't provide diagnoses or prescriptive medical instructions. Please consult your clinician for personalized medical advice.";
}

// Log chat request (best-effort)
try {
    $stmt = $pdo->prepare('INSERT INTO ai_requests (user_id, endpoint, prompt_hash, model, response_summary, created_at) VALUES (?, ?, ?, ?, ?, NOW())');
    $promptHash = substr(hash('sha256', $prompt),0,32);
    $stmt->execute([$userId, 'chat', $promptHash, $modelUsed, substr($reply,0,500)]);
} catch (Exception $e) {
    // ignore logging failures
}

json_response(['reply' => $reply]);

?>
