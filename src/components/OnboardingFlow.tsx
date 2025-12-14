import { useState, useEffect } from 'react';
import api from '../services/api';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Globe, ChevronRight } from 'lucide-react';

interface OnboardingFlowProps {
  onComplete: () => void;
  onJourneyStageChange?: (stage: string) => void;
  initialJourneyStage?: string;
}

export function OnboardingFlow({ onComplete, onJourneyStageChange, initialJourneyStage }: OnboardingFlowProps) {
  const [step, setStep] = useState(1);
  const [language, setLanguage] = useState('en');
  const [journeyStage, setJourneyStage] = useState(initialJourneyStage ?? '');
  const [consents, setConsents] = useState({
    gdpr: false,
    dataSharing: false,
    research: false,
  });
  const [hospital, setHospital] = useState('');

  const handleNext = () => {
    // New flow: 3 steps total (language, journey, setup). Consent is handled earlier on the ConsentScreen.
    if (step < 3) {
      const next = step + 1;
      // save progress for current step before advancing
      (async () => {
        try {
          await api.saveOnboarding({ language, journey_stage: journeyStage, consents, hospital, completed: 0 });
        } catch (err) {
          console.warn('Could not save onboarding step:', err);
        }
        setStep(next);
      })();
    } else {
      (async () => {
        try {
          await api.saveOnboarding({ language, journey_stage: journeyStage, consents, hospital, completed: 1 });
        } catch (err) {
          console.warn('Could not complete onboarding save:', err);
        }
        onComplete();
      })();
    }
  };

  useEffect(() => {
    if (typeof initialJourneyStage === 'string' && initialJourneyStage.length > 0) {
      setJourneyStage(initialJourneyStage);
    }
  }, [initialJourneyStage]);

  const handleJourneyStageSelect = (value: string) => {
    setJourneyStage(value);
    onJourneyStageChange?.(value);
  };

  const canProceed = () => {
    if (step === 1) return language !== '';
    if (step === 2) return journeyStage !== '';
    // Final step (3) requires hospital selection (optional in previous flow)
    if (step === 3) return hospital !== '';
    return true;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-blue-50 to-yellow-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-2xl border-blue-300">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100 rounded-t-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-blue-700">Step {step} of 3</span>
            <div className="flex gap-1">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-2 w-8 rounded-full transition-all ${
                    s <= step ? 'bg-gradient-to-r from-blue-600 to-yellow-500' : 'bg-blue-200'
                  }`}
                />
              ))}
            </div>
          </div>
          <CardTitle>
            {step === 1 && 'Welcome to Enlora Care'}
            {step === 2 && 'Your Cancer Journey'}
            {step === 3 && 'Setup Your Care'}
          </CardTitle>
          <CardDescription>
            {step === 1 && 'Select your preferred language to get started'}
            {step === 2 && 'Help us understand where you are in your journey'}
            {step === 3 && 'Connect with your hospital and schedule appointments'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-blue-700 mb-4">
                <Globe className="size-6" />
                <span>Choose Your Language</span>
              </div>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="de">Deutsch (German)</SelectItem>
                  <SelectItem value="fr">FranÃ§ais (French)</SelectItem>
                  <SelectItem value="es">EspaÃ±ol (Spanish)</SelectItem>
                  <SelectItem value="it">Italiano (Italian)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-slate-600">
                This helps us personalize your care plan and provide relevant information.
              </p>
              <Select value={journeyStage} onValueChange={handleJourneyStageSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="diagnosed">Recently Diagnosed</SelectItem>
                  <SelectItem value="planning">Treatment Planning</SelectItem>
                  <SelectItem value="active">Active Treatment</SelectItem>
                  <SelectItem value="radiation">Undergoing Radiation</SelectItem>
                  <SelectItem value="recovery">Recovery & Monitoring</SelectItem>
                  <SelectItem value="remission">In Remission</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Step 3 previously contained privacy & consent checkboxes. Consent is now handled on the ConsentScreen
              so onboarding no longer asks for privacy again. Step 3 is now the setup step. */}

          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="hospital">Hospital / Clinic</Label>
                <Select value={hospital} onValueChange={setHospital}>
                  <SelectTrigger id="hospital">
                    <SelectValue placeholder="Select your hospital" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="charite">CharitÃ© - Berlin</SelectItem>
                    <SelectItem value="ukm">University Hospital Munich</SelectItem>
                    <SelectItem value="ukf">University Hospital Frankfurt</SelectItem>
                    <SelectItem value="ukh">University Hospital Hamburg</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="appointment">First Appointment Date (Optional)</Label>
                <Input id="appointment" type="date" />
              </div>

              <div className="p-4 bg-gradient-to-r from-yellow-100 to-blue-100 border border-yellow-300 rounded-lg">
                <p className="text-sm text-blue-800">
                  You can add more appointments and set up transport booking after setup.
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
                Back
              </Button>
            )}
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex-1"
            >
              {step === 3 ? 'Complete Setup' : 'Continue'}
              <ChevronRight className="size-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
