import { useState, useEffect } from 'react';
import api from './services/api';
import { LoginRegister, LoginSuccessPayload } from './components/LoginRegister';
import { ConsentScreen } from './components/ConsentScreen';
import { OnboardingFlow } from './components/OnboardingFlow';
import { HomeDashboard } from './components/HomeDashboard';
import { Appointments } from './components/Appointments';
import { Nutrition } from './components/Nutrition';
import { EmotionalSupport } from './components/EmotionalSupport';
import { Telehealth } from './components/Telehealth';
import { SymptomTracker } from './components/SymptomTracker';
import { Settings } from './components/Settings';
import { AITransparencyPage } from './components/AITransparencyPage';
import { LegalSafetyPage } from './components/LegalSafetyPage';
import { PrivacySettingsPage } from './components/PrivacySettingsPage';
import { Navigation } from './components/Navigation';
import { Toaster } from './components/ui/sonner';
import AIChatWidget from './components/AIChatWidget';
import { PrivateNotes } from './components/PrivateNotes';

export type Page =
  | 'onboarding'
  | 'home'
  | 'appointments'
  | 'nutrition'
  | 'support'
  | 'notes'
  | 'telehealth'
  | 'symptoms'
  | 'settings'
  | 'ai-transparency'
  | 'legal-safety'
  | 'privacy-settings';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [hasConsented, setHasConsented] = useState(false);
  const [aiConsent, setAiConsent] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>('onboarding');
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userId, setUserId] = useState<number | null>(null);
  const [journeyStage, setJourneyStage] = useState('');

  const applyServerState = (res: any) => {
    setUserName(res.user?.name ?? '');
    setUserEmail(res.user?.email ?? '');
    setUserId(res.user?.id ?? null);
    const onboardCompleted = (res.onboarding && res.onboarding.completed == 1) ||
      (res.onboarding_details && res.onboarding_details.completed == 1);
    setOnboardingComplete(!!onboardCompleted);
    setHasConsented(!!res.consents || !!(res.onboarding_details && res.onboarding_details.consents));

    let aiC = false;
    if (res.consents && typeof res.consents.ai_consent !== 'undefined') {
      aiC = !!Number(res.consents.ai_consent);
    } else if (
      res.onboarding_details &&
      res.onboarding_details.consents &&
      typeof res.onboarding_details.consents.ai_consent !== 'undefined'
    ) {
      aiC = !!res.onboarding_details.consents.ai_consent;
    }
    setAiConsent(aiC);

    const stage =
      (res.onboarding_details && res.onboarding_details.journey_stage) ||
      (res.onboarding && res.onboarding.journey_stage) ||
      '';
    setJourneyStage(stage ?? '');

    if (onboardCompleted) {
      setCurrentPage('home');
    }
  };

  const hydrateSession = async () => {
    try {
      const res = await api.me();
      if (res && res.authenticated) {
        applyServerState(res);
      }
    } catch (err) {
      console.warn('Could not refresh user session after login', err);
    }
  };

  const handleLogin = (payload: LoginSuccessPayload) => {
    setIsLoggedIn(true);
    setUserName(payload.name);
    setUserEmail(payload.email);
    setUserId(payload.id ?? null);
    hydrateSession();
    if (payload.mode === 'login') {
      setCurrentPage('home');
    }
  };

  useEffect(() => {
    if (!isLoggedIn) return;
    hydrateSession();
  }, [isLoggedIn]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.me();
        if (res && res.authenticated) {
          setIsLoggedIn(true);
          applyServerState(res);
        }
      } catch (e) {
        // no active session or me() failed; ignore silently
      }
    })();
  }, []);

  const handleConsentComplete = () => setHasConsented(true);

  const handleOnboardingComplete = () => {
    setOnboardingComplete(true);
    setCurrentPage('home');
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (err) {
      // ignore logout network errors
    }
    setIsLoggedIn(false);
    setUserName('');
    setUserEmail('');
    setUserId(null);
    setCurrentPage('onboarding');
    setOnboardingComplete(false);
    setHasConsented(false);
    setAiConsent(false);
    setJourneyStage('');
  };

  if (!isLoggedIn) {
    return <LoginRegister onLogin={handleLogin} />;
  }

  if (!hasConsented) {
    return <ConsentScreen onComplete={handleConsentComplete} />;
  }

  if (!onboardingComplete && currentPage === 'onboarding') {
    return (
      <OnboardingFlow
        onComplete={handleOnboardingComplete}
        onJourneyStageChange={setJourneyStage}
        initialJourneyStage={journeyStage}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-blue-50 to-yellow-100">
      <Toaster />
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
      <main className="pb-20">
        {currentPage === 'home' && (
          <HomeDashboard userName={userName} userId={userId} journeyStage={journeyStage} />
        )}
        {currentPage === 'appointments' && <Appointments />}
        {currentPage === 'nutrition' && <Nutrition />}
        {currentPage === 'support' && <EmotionalSupport />}
        {currentPage === 'notes' && <PrivateNotes />}
        {currentPage === 'telehealth' && <Telehealth />}
        {currentPage === 'symptoms' && <SymptomTracker />}
        {currentPage === 'settings' && (
          <Settings
            userName={userName}
            userEmail={userEmail}
            onNavigate={setCurrentPage}
            onLogout={handleLogout}
          />
        )}
        {currentPage === 'ai-transparency' && <AITransparencyPage />}
        {currentPage === 'legal-safety' && <LegalSafetyPage />}
        {currentPage === 'privacy-settings' && <PrivacySettingsPage />}
      </main>
      {(() => {
        const allowed: Page[] = ['home', 'appointments', 'nutrition', 'support', 'notes', 'telehealth', 'symptoms'];
        const devForce =
          typeof window !== 'undefined' &&
          window.localStorage &&
          window.localStorage.getItem('ai_widget_force') === '1';
        const show = (isLoggedIn && aiConsent && allowed.includes(currentPage)) || devForce;
        return show ? <AIChatWidget userId={userId} /> : null;
      })()}
    </div>
  );
}
