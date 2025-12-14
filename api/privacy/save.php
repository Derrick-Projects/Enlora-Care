<?php
// api/privacy/save.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

require_auth();
$input = get_json_input();
if (!$input) json_response(['error' => 'Invalid JSON'], 400);

$pro_sharing = !empty($input['proSharing']) ? 1 : 0;
$ai_explanations = !empty($input['aiExplanations']) ? 1 : 0;
$anonymized_research = !empty($input['anonymizedResearch']) ? 1 : 0;
$analytics_tracking = !empty($input['analyticsTracking']) ? 1 : 0;
$user_id = (int)$_SESSION['user_id'];

try {
    // Upsert privacy settings for the user
    $stmt = $pdo->prepare('INSERT INTO privacy_settings (user_id, pro_sharing, ai_explanations, anonymized_research, analytics_tracking, updated_at) VALUES (?, ?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE pro_sharing = VALUES(pro_sharing), ai_explanations = VALUES(ai_explanations), anonymized_research = VALUES(anonymized_research), analytics_tracking = VALUES(analytics_tracking), updated_at = NOW()');
    $stmt->execute([$user_id, $pro_sharing, $ai_explanations, $anonymized_research, $analytics_tracking]);
    json_response(['ok' => true]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error'], 500);
}
