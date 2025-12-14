<?php
// api/auth/me.php
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../helpers.php';

if (empty($_SESSION['user_id'])) {
    json_response(['authenticated' => false]);
}

try {
    $user_id = (int)$_SESSION['user_id'];
    $stmt = $pdo->prepare('SELECT id, name, email FROM users WHERE id = ?');
    $stmt->execute([$user_id]);
    $user = $stmt->fetch();
    if (!$user) {
        json_response(['authenticated' => false]);
    }

    // Onboarding completion
    $onboarding = null;
    try {
        $stmt = $pdo->prepare('SELECT completed FROM onboarding WHERE user_id = ? LIMIT 1');
        $stmt->execute([$user_id]);
        $onboarding = $stmt->fetch();
    } catch (PDOException $e) {
        // ignore
    }

    // Onboarding details
    $onboarding_details = null;
    try {
        $stmt = $pdo->prepare('SELECT language, journey_stage, consents, hospital, first_appointment, completed FROM onboarding_details WHERE user_id = ? LIMIT 1');
        $stmt->execute([$user_id]);
        $onboarding_details = $stmt->fetch();
        if ($onboarding_details && $onboarding_details['consents']) {
            $onboarding_details['consents'] = json_decode($onboarding_details['consents'], true);
        }
    } catch (PDOException $e) {
        // ignore
    }

    // Latest consent (from consents table)
    $consents = null;
    try {
        $stmt = $pdo->prepare('SELECT ai_consent, health_data_consent, ack_risks, created_at FROM consents WHERE user_id = ? ORDER BY created_at DESC LIMIT 1');
        $stmt->execute([$user_id]);
        $consents = $stmt->fetch();
    } catch (PDOException $e) {
        // ignore
    }

    // Privacy settings
    $privacy = null;
    try {
        $stmt = $pdo->prepare('SELECT pro_sharing, ai_explanations, anonymized_research, analytics_tracking, updated_at FROM privacy_settings WHERE user_id = ? LIMIT 1');
        $stmt->execute([$user_id]);
        $privacy = $stmt->fetch();
    } catch (PDOException $e) {
        // ignore
    }

    json_response([
        'authenticated' => true,
        'user' => $user,
        'onboarding' => $onboarding ?: null,
        'onboarding_details' => $onboarding_details ?: null,
        'consents' => $consents ?: null,
        'privacy' => $privacy ?: null,
    ]);
} catch (PDOException $e) {
    json_response(['error' => 'DB error'], 500);
}
