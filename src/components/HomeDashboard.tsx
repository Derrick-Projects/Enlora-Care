import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Calendar, Car, Smile, Frown, Meh, Droplets, Pill, AlertCircle, Phone, Flag, Stethoscope, Compass, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { SmartSymptomReporter } from './SmartSymptomReporter';
import { PelvicSurgeryCoach } from './PelvicSurgeryCoach';
import { MedicationReminder } from './MedicationReminder';
import { EducationBites } from './EducationBites';
import { AITransparencyBadge } from './AITransparencyBadge';
import { Badge } from './ui/badge';

interface HomeDashboardProps {
  userName: string;
  userId?: number | null;
  journeyStage?: string;
}

type StageActionType = 'explain' | 'treatment' | 'transport' | 'water' | 'urgent';

interface StageConfig {
  title: string;
  description: string;
  checklist: string[];
  action?: { label: string; type: StageActionType };
}

const stageLabelMap: Record<string, string> = {
  diagnosed: 'Recently Diagnosed',
  planning: 'Treatment Planning',
  active: 'Active Treatment',
  radiation: 'Undergoing Radiation',
  recovery: 'Recovery & Monitoring',
  remission: 'Long-term Remission',
};

const stageConfigs: Record<string, StageConfig> = {
  diagnosed: {
    title: 'Recently Diagnosed Game Plan',
    description: 'Organize the first two weeks and prepare for clinical conversations.',
    checklist: [
      'Capture questions for your oncologist inside Private Notes.',
      'Log baseline urinary, pain, and sleep symptoms daily.',
      'Upload PSA/Gleason values so the explainer can translate them.',
    ],
    action: { label: 'Explain My Results', type: 'explain' },
  },
  planning: {
    title: 'Treatment Planning Toolkit',
    description: 'Compare options, trade-offs, and prep decisions with your care team.',
    checklist: [
      'Summarize doctor recommendations in Private Notes.',
      'Log medications or supplements you plan to continue.',
      'Flag values or quality-of-life goals you want to preserve.',
    ],
    action: { label: 'Review Treatment Options', type: 'treatment' },
  },
  active: {
    title: 'Treatment Day Readiness',
    description: 'Stay on top of transport, hydration, and urgent symptom triage.',
    checklist: [
      'Book tomorrow’s transport or rideshare backup.',
      'Track hydration + fatigue to catch dips early.',
      'Use urgent symptom reporter for anything new or severe.',
    ],
    action: { label: 'Book Transport Reminder', type: 'transport' },
  },
  radiation: {
    title: 'Radiation Support Checklist',
    description: 'Keep hydration and skin-care routines consistent throughout sessions.',
    checklist: [
      'Log water/glass intake each treatment day.',
      'Capture GI/GU changes so your care team sees trends.',
      'Share quick fatigue check-ins to personalize coaching.',
    ],
    action: { label: 'Track Water Intake', type: 'water' },
  },
  recovery: {
    title: 'Recovery & Monitoring Guide',
    description: 'Surface lingering issues quickly and prep for follow-up visits.',
    checklist: [
      'Export PRO report before each follow-up visit.',
      'Report any unexpected pain, swelling, or bleeding immediately.',
      'Document small victories to discuss with rehab teams.',
    ],
    action: { label: 'Report New Symptom', type: 'urgent' },
  },
  remission: {
    title: 'Long-term Remission Maintenance',
    description: 'Celebrate progress, but keep a close eye on subtle changes.',
    checklist: [
      'Log quarterly check-ins or lab notes in Private Notes.',
      'Keep hydration + exercise streaks tracked to stay accountable.',
      'Set reminders for annual screenings and imaging.',
    ],
    action: { label: 'Report Concern', type: 'urgent' },
  },
};

export function HomeDashboard({ userName, userId, journeyStage }: HomeDashboardProps) {
  const [fatigueLevel, setFatigueLevel] = useState([5]);
  const [savedFatigue, setSavedFatigue] = useState(false);
  const [savingFatigue, setSavingFatigue] = useState(false);
  const fatigueTimeoutRef = useRef<number | null>(null);
  const [showTransportDialog, setShowTransportDialog] = useState(false);
  const [savingTransport, setSavingTransport] = useState(false);
  const [savedTransport, setSavedTransport] = useState(false);
  const transportTimeoutRef = useRef<number | null>(null);
  const [showWaterDialog, setShowWaterDialog] = useState(false);
  const [showUrgentDialog, setShowUrgentDialog] = useState(false);
  const [waterGlasses, setWaterGlasses] = useState(4);
  const [urgentSymptom, setUrgentSymptom] = useState('');
  const [savingUrgent, setSavingUrgent] = useState(false);
  const [savedUrgent, setSavedUrgent] = useState(false);
  const urgentTimeoutRef = useRef<number | null>(null);
  const [savingWater, setSavingWater] = useState(false);
  const [savedWater, setSavedWater] = useState(false);
  const waterTimeoutRef = useRef<number | null>(null);
  const [selectedMood, setSelectedMood] = useState('');
  const [savingMood, setSavingMood] = useState(false);
  const [savedMood, setSavedMood] = useState(false);
  const moodTimeoutRef = useRef<number | null>(null);

  const moods = [
    { id: 'great', icon: Smile, label: 'Great', color: 'text-yellow-600' },
    { id: 'okay', icon: Meh, label: 'Okay', color: 'text-blue-600' },
    { id: 'tired', icon: Frown, label: 'Tired', color: 'text-blue-700' },
  ];

  const stageKey = (journeyStage ?? '').toLowerCase();
  const stageConfig = stageConfigs[stageKey];
  const stageLabel = stageLabelMap[stageKey];

  const handleStageAction = (type: StageActionType) => {
    switch (type) {
      case 'explain':
        setAiExplainOpen(true);
        break;
      case 'treatment':
        setAiTreatOpen(true);
        break;
      case 'transport':
        setShowTransportDialog(true);
        break;
      case 'water':
        setShowWaterDialog(true);
        break;
      case 'urgent':
        setShowUrgentDialog(true);
        break;
      default:
        break;
    }
  };

  const handleSaveFatigue = () => {
    (async () => {
      if (savingFatigue || savedFatigue) return;
      setSavingFatigue(true);
      try {
        const api = await import('../services/api');
        const payload = { report_type: 'daily_fatigue', data: { fatigue: fatigueLevel[0], date: new Date().toISOString().slice(0, 10) } };
        const res = await api.saveProReport(payload);
        if (res && res.ok) {
          setSavedFatigue(true);
          try { const key = userId ? `savedFatigueAt_${userId}` : 'savedFatigueAt'; localStorage.setItem(key, new Date().toISOString()); } catch (e) {}
          // schedule reset after 24 hours
          if (fatigueTimeoutRef.current) window.clearTimeout(fatigueTimeoutRef.current);
          fatigueTimeoutRef.current = window.setTimeout(() => {
            setSavedFatigue(false);
            try { const key = userId ? `savedFatigueAt_${userId}` : 'savedFatigueAt'; localStorage.removeItem(key); } catch (e) {}
            fatigueTimeoutRef.current = null;
          }, 24 * 60 * 60 * 1000);
        } else {
          console.warn('Could not save fatigue score', res);
        }
      } catch (err) {
        console.error('Error saving fatigue score', err);
      } finally {
        setSavingFatigue(false);
      }
    })();
  };

  // Restore saved state from localStorage on mount and schedule resets
  useEffect(() => {
    try {
      const key = userId ? `savedFatigueAt_${userId}` : 'savedFatigueAt';
      const ts = localStorage.getItem(key);
      if (ts) {
        const then = new Date(ts).getTime();
        const now = Date.now();
        const elapsed = now - then;
        const day = 24 * 60 * 60 * 1000;
        if (elapsed < day) {
          setSavedFatigue(true);
          const remaining = day - elapsed;
          fatigueTimeoutRef.current = window.setTimeout(() => {
            setSavedFatigue(false);
            try { localStorage.removeItem(key); } catch (e) {}
            fatigueTimeoutRef.current = null;
          }, remaining);
        } else {
          try { localStorage.removeItem(key); } catch (e) {}
        }
      }
    } catch (e) {
      // ignore storage errors
    }
    return () => {
      if (fatigueTimeoutRef.current) window.clearTimeout(fatigueTimeoutRef.current);
    };
  }, []);

  // AI Explain Results state (Recently Diagnosed feature)
  const [aiExplainOpen, setAiExplainOpen] = useState(false);
  const [aiExplainLoading, setAiExplainLoading] = useState(false);
  const [aiPsa, setAiPsa] = useState('');
  const [aiGleason, setAiGleason] = useState('');
  const [aiExplainResult, setAiExplainResult] = useState<any>(null);

  // Stage 2: Treatment options (consent-guarded, pros/cons only)
  const [aiTreatOpen, setAiTreatOpen] = useState(false);
  const [aiTreatLoading, setAiTreatLoading] = useState(false);
  const [aiDiagnosis, setAiDiagnosis] = useState('');
  const [aiConcerns, setAiConcerns] = useState('');
  const [aiTreatResult, setAiTreatResult] = useState<any>(null);

  // Restore transport saved state
  useEffect(() => {
    try {
      const key = userId ? `savedTransportAt_${userId}` : 'savedTransportAt';
      const ts = localStorage.getItem(key);
      if (ts) {
        const then = new Date(ts).getTime();
        const now = Date.now();
        const elapsed = now - then;
        const day = 24 * 60 * 60 * 1000;
        if (elapsed < day) {
          setSavedTransport(true);
          const remaining = day - elapsed;
          transportTimeoutRef.current = window.setTimeout(() => {
            setSavedTransport(false);
            try { localStorage.removeItem(key); } catch (e) {}
            transportTimeoutRef.current = null;
          }, remaining);
        } else {
          try { localStorage.removeItem(key); } catch (e) {}
        }
      }
    } catch (e) {
      // ignore
    }
    return () => { if (transportTimeoutRef.current) window.clearTimeout(transportTimeoutRef.current); };
  }, []);

  const handleSaveMood = () => {
    (async () => {
      if (!selectedMood || savingMood || savedMood) return;
      setSavingMood(true);
      try {
        const mood = moods.find(m => m.id === selectedMood);
        const api = await import('../services/api');
        const payload = { report_type: 'quick_mood', data: { mood: selectedMood, label: mood?.label ?? '', date: new Date().toISOString().slice(0,10) } };
        const res = await api.saveProReport(payload);
        if (res && res.ok) {
          setSavedMood(true);
          try { const key = userId ? `savedMoodAt_${userId}` : 'savedMoodAt'; localStorage.setItem(key, new Date().toISOString()); } catch (e) {}
          if (moodTimeoutRef.current) window.clearTimeout(moodTimeoutRef.current);
          moodTimeoutRef.current = window.setTimeout(() => {
            setSavedMood(false);
            try { const key = userId ? `savedMoodAt_${userId}` : 'savedMoodAt'; localStorage.removeItem(key); } catch (e) {}
            moodTimeoutRef.current = null;
          }, 24 * 60 * 60 * 1000);
        } else {
          console.warn('Could not save mood', res);
        }
      } catch (err) {
        console.error('Error saving mood', err);
      } finally {
        setSavingMood(false);
      }
    })();
  };

  useEffect(() => {
    try {
      const key = userId ? `savedMoodAt_${userId}` : 'savedMoodAt';
      const ts = localStorage.getItem(key);
      if (ts) {
        const then = new Date(ts).getTime();
        const now = Date.now();
        const elapsed = now - then;
        const day = 24 * 60 * 60 * 1000;
        if (elapsed < day) {
          setSavedMood(true);
          const remaining = day - elapsed;
          moodTimeoutRef.current = window.setTimeout(() => {
            setSavedMood(false);
            try { localStorage.removeItem(key); } catch (e) {}
            moodTimeoutRef.current = null;
          }, remaining);
        } else {
          try { localStorage.removeItem(key); } catch (e) {}
        }
      }
    } catch (e) {
      // ignore storage errors
    }
    return () => {
      if (moodTimeoutRef.current) window.clearTimeout(moodTimeoutRef.current);
    };
  }, []);

  // Restore urgent saved state
  useEffect(() => {
    try {
      const key = userId ? `savedUrgentAt_${userId}` : 'savedUrgentAt';
      const ts = localStorage.getItem(key);
      if (ts) {
        const then = new Date(ts).getTime();
        const now = Date.now();
        const elapsed = now - then;
        const day = 24 * 60 * 60 * 1000;
        if (elapsed < day) {
          setSavedUrgent(true);
          const remaining = day - elapsed;
            urgentTimeoutRef.current = window.setTimeout(() => {
            setSavedUrgent(false);
            try { localStorage.removeItem(key); } catch (e) {}
            urgentTimeoutRef.current = null;
          }, remaining);
        } else {
          try { localStorage.removeItem(key); } catch (e) {}
        }
      }
    } catch (e) {
      // ignore storage errors
    }
    return () => { if (urgentTimeoutRef.current) window.clearTimeout(urgentTimeoutRef.current); };
  }, []);

  // Restore water saved state
  useEffect(() => {
    try {
      const key = userId ? `savedWaterAt_${userId}` : 'savedWaterAt';
      const ts = localStorage.getItem(key);
      if (ts) {
        const then = new Date(ts).getTime();
        const now = Date.now();
        const elapsed = now - then;
        const day = 24 * 60 * 60 * 1000;
        if (elapsed < day) {
          setSavedWater(true);
          const remaining = day - elapsed;
          waterTimeoutRef.current = window.setTimeout(() => {
            setSavedWater(false);
            try { localStorage.removeItem(key); } catch (e) {}
            waterTimeoutRef.current = null;
          }, remaining);
        } else {
          try { localStorage.removeItem(key); } catch (e) {}
        }
      }
    } catch (e) {
      // ignore storage errors
    }
    return () => { if (waterTimeoutRef.current) window.clearTimeout(waterTimeoutRef.current); };
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <div className="pt-6 p-6 bg-gradient-to-r from-blue-100 via-yellow-100 to-blue-100 rounded-2xl border border-blue-300 shadow-lg">
        <h1 className="text-slate-900 mb-2">Welcome back, {userName}</h1>
        <p className="text-slate-600">Here's your health overview for today</p>
      </div>

      {stageConfig && (
        <Card className="border-purple-300 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <Compass className="size-5 text-purple-600" />
                {stageConfig.title}
              </CardTitle>
              {stageLabel && <Badge className="capitalize" variant="secondary">{stageLabel}</Badge>}
            </div>
            <CardDescription className="text-slate-700">{stageConfig.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-700">
            <ul className="space-y-2">
              {stageConfig.checklist.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="size-4 text-green-600 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {stageConfig.action && (
              <Button
                className="w-full sm:w-auto"
                onClick={() => handleStageAction(stageConfig.action.type)}
              >
                {stageConfig.action.label}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* AI Explain Results Dialog */}
      {aiExplainOpen && (
        <Dialog open={aiExplainOpen} onOpenChange={setAiExplainOpen}>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Explain My Results</DialogTitle>
              <DialogDescription>Enter PSA and/or Gleason score to get a plain-language explanation (demo).</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="ai-psa">PSA (ng/mL)</Label>
                <Input id="ai-psa" value={aiPsa} onChange={(e) => setAiPsa(e.target.value)} placeholder="e.g. 3.5" />
              </div>
              <div>
                <Label htmlFor="ai-gleason">Gleason score</Label>
                <Input id="ai-gleason" value={aiGleason} onChange={(e) => setAiGleason(e.target.value)} placeholder="e.g. 3+4" />
              </div>
              <div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => { setAiExplainOpen(false); setAiExplainResult(null); }}>Cancel</Button>
                  <Button
                    onClick={async () => {
                      if (aiExplainLoading) return;
                      setAiExplainLoading(true);
                      setAiExplainResult(null);
                      try {
                        const api = await import('../services/api');
                        const res = await api.explainResults(aiPsa || undefined, aiGleason || undefined);
                        setAiExplainResult(res);
                      } catch (err: any) {
                        toast.error('Could not generate explanation: ' + (err?.message ?? String(err)));
                      } finally {
                        setAiExplainLoading(false);
                      }
                    }}
                  >
                    {aiExplainLoading ? 'Generating...' : 'Generate Explanation'}
                  </Button>
                </div>
              </div>
              {aiExplainResult && (
                <div className="p-6 bg-slate-50 rounded-lg">
                  <div className="prose prose-sm max-w-none text-slate-800">
                    <h3>Summary</h3>
                    <p>{aiExplainResult.summary}</p>
                    <h4>Patient tip</h4>
                    <p>{aiExplainResult.patient_tip}</p>
                    {aiExplainResult.sources && aiExplainResult.sources.length > 0 && (
                      <div className="mt-2 text-xs text-slate-500">
                        <strong>Sources:</strong>
                        <ul className="list-disc list-inside mt-1">
                          {aiExplainResult.sources.map((s: any) => (
                            <li key={s.url}><a className="text-blue-600 hover:underline" href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Treatment Options Dialog (Stage 2 prototype) */}
      {aiTreatOpen && (
        <Dialog open={aiTreatOpen} onOpenChange={setAiTreatOpen}>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Treatment Options (Informational)</DialogTitle>
              <DialogDescription>
                Enter a brief diagnosis or condition summary to see common treatment approaches with pros and cons. This is educational only and not medical advice.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="ai-diagnosis">Diagnosis / Condition (brief)</Label>
                <Input id="ai-diagnosis" value={aiDiagnosis} onChange={(e) => setAiDiagnosis(e.target.value)} placeholder="e.g. Localized prostate cancer" />
              </div>
              <div>
                <Label htmlFor="ai-concerns">Concerns (optional)</Label>
                <Textarea id="ai-concerns" value={aiConcerns} onChange={(e) => setAiConcerns(e.target.value)} placeholder="e.g. worried about side effects" />
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => { setAiTreatOpen(false); setAiTreatResult(null); }}>Cancel</Button>
                <Button
                  onClick={async () => {
                    if (aiTreatLoading) return;
                    if (!aiDiagnosis) { toast.error('Please enter a brief diagnosis'); return; }
                    setAiTreatLoading(true);
                    setAiTreatResult(null);
                    try {
                      const api = await import('../services/api');
                      const res = await api.explainTreatmentOptions(aiDiagnosis, aiConcerns || undefined);
                      setAiTreatResult(res);
                    } catch (err: any) {
                      toast.error('Could not generate treatment options: ' + (err?.message ?? String(err)));
                    } finally {
                      setAiTreatLoading(false);
                    }
                  }}
                >
                  {aiTreatLoading ? 'Generating...' : 'Show Options'}
                </Button>
              </div>

              {aiTreatResult && (
                <div className="p-6 bg-slate-50 rounded-lg">
                  <div className="prose prose-sm max-w-none text-slate-800">
                    <p className="text-xs text-red-600 font-semibold">{aiTreatResult.disclaimer}</p>
                    <h4>Patient tip</h4>
                    <p>{aiTreatResult.patient_tip}</p>
                    <h4>Options</h4>
                    <div className="space-y-4 mt-2">
                      {aiTreatResult.options && aiTreatResult.options.map((opt: any, idx: number) => (
                        <div key={idx} className="p-4 border rounded-lg bg-white">
                          <div className="font-semibold text-sm mb-2">{opt.name}</div>
                          <div className="text-sm text-slate-700">
                            <div className="font-medium">Pros</div>
                            <ul className="list-disc list-inside ml-4">
                              {opt.pros.map((p: string, i: number) => <li key={i}>{p}</li>)}
                            </ul>
                            <div className="font-medium mt-2">Cons</div>
                            <ul className="list-disc list-inside ml-4">
                              {opt.cons.map((c: string, i: number) => <li key={i}>{c}</li>)}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>
                    {aiTreatResult.sources && aiTreatResult.sources.length > 0 && (
                      <div className="mt-2 text-xs text-slate-500">
                        <strong>Sources:</strong>
                        <ul className="list-disc list-inside mt-1">
                          {aiTreatResult.sources.map((s: any) => (
                            <li key={s.url}><a className="text-blue-600 hover:underline" href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Alerts */}
      <div className="space-y-3">
        <Alert className="border-blue-300 bg-gradient-to-r from-blue-100 to-blue-50 shadow-md">
          <Droplets className="size-4 text-blue-700" />
          <AlertDescription className="text-blue-900">
            <span className="font-medium">Hydration reminder:</span> Try to drink 2L of water today
          </AlertDescription>
        </Alert>
        <Alert className="border-yellow-300 bg-gradient-to-r from-yellow-100 to-yellow-50 shadow-md">
          <Pill className="size-4 text-yellow-700" />
          <AlertDescription className="text-yellow-900">
            <span className="font-medium">Medication due:</span> Take evening medication at 8:00 PM
          </AlertDescription>
        </Alert>
      </div>

      {/* Daily Fatigue Score */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle>Daily Fatigue Score</CardTitle>
          <CardDescription>Rate your energy level today (0 = exhausted, 10 = energetic)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Slider
              value={fatigueLevel}
              onValueChange={setFatigueLevel}
              max={10}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-slate-600">
              <span>0</span>
              <span className="text-blue-600">{fatigueLevel[0]}/10</span>
              <span>10</span>
            </div>
          </div>
          <Button
            className={`w-full ${savedFatigue ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
            onClick={handleSaveFatigue}
            disabled={savedFatigue}
          >
            {savedFatigue ? 'Saved' : `Save Today's Score`}
          </Button>
        </CardContent>
      </Card>

      {/* Quick Mood Check */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle>How are you feeling?</CardTitle>
          <CardDescription>Quick emotional check-in</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {moods.map((mood) => {
              const Icon = mood.icon;
              return (
                <button
                  key={mood.id}
                  onClick={() => setSelectedMood(mood.id)}
                  className={`p-6 rounded-lg border-2 transition-all ${
                    selectedMood === mood.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                  type="button"
                >
                  <Icon className={`size-8 mx-auto mb-2 ${mood.color}`} />
                  <p className="text-sm">{mood.label}</p>
                </button>
              );
            })}
          </div>
          <Button
            className={`w-full ${savedMood ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
            onClick={handleSaveMood}
            disabled={!selectedMood || savingMood || savedMood}
          >
            {savedMood ? 'Saved' : 'Save Mood'}
          </Button>
        </CardContent>
      </Card>

      {/* Next Appointment */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="size-5 text-blue-700" />
            Next Radiation Appointment
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-lg space-y-2">
            <p className="text-slate-900">Thursday, November 28, 2025</p>
            <p className="text-slate-600">10:30 AM - Charité Hospital</p>
            <p className="text-slate-600">Dr. Schmidt - Radiation Oncology</p>
          </div>
          <Button
            variant="outline"
            className={`w-full ${savedTransport ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
            onClick={() => {
              // open dialog and optimistic UI polish + toast
              if (savingTransport || savedTransport) return;
              setShowTransportDialog(true);
              setSavingTransport(true);
              // simulate save (no transport API currently)
              setTimeout(() => {
                setSavingTransport(false);
                setSavedTransport(true);
                try { const key = userId ? `savedTransportAt_${userId}` : 'savedTransportAt'; localStorage.setItem(key, new Date().toISOString()); } catch (e) {}
                toast.success('Transport booking saved');
                if (transportTimeoutRef.current) window.clearTimeout(transportTimeoutRef.current);
                transportTimeoutRef.current = window.setTimeout(() => {
                  setSavedTransport(false);
                  try { const key = userId ? `savedTransportAt_${userId}` : 'savedTransportAt'; localStorage.removeItem(key); } catch (e) {}
                  transportTimeoutRef.current = null;
                }, 24 * 60 * 60 * 1000);
              }, 400);
            }}
            disabled={savingTransport || savedTransport}
          >
            <Car className="size-4 mr-2" />
            {savedTransport ? 'Saved' : 'Book Transport'}
          </Button>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Card 
          className="cursor-pointer hover:shadow-xl transition-shadow border-blue-300 bg-gradient-to-br from-blue-100 to-blue-50"
          onClick={() => setAiExplainOpen(true)}
        >
          <CardContent className="pt-6 text-center">
            <Flag className="size-8 mx-auto mb-2 text-blue-700" />
            <p className="text-sm">Explain My Results</p>
            <p className="text-xs text-slate-500">(PSA & Gleason)</p>
          </CardContent>
        </Card>
        <Card 
          className="cursor-pointer hover:shadow-xl transition-shadow border-blue-300 bg-gradient-to-br from-blue-100 to-blue-50"
          onClick={() => setShowUrgentDialog(true)}
        >
          <CardContent className="pt-6 text-center">
            <AlertCircle className="size-8 mx-auto mb-2 text-blue-700" />
            <p className="text-sm">Report Urgent Symptom</p>
          </CardContent>
        </Card>
        <Card 
          className="cursor-pointer hover:shadow-xl transition-shadow border-yellow-300 bg-gradient-to-br from-yellow-100 to-yellow-50"
          onClick={() => setShowWaterDialog(true)}
        >
          <CardContent className="pt-6 text-center">
            <Droplets className="size-8 mx-auto mb-2 text-yellow-600" />
            <p className="text-sm">Track Water Intake</p>
          </CardContent>
        </Card>
        <Card
          className="cursor-pointer hover:shadow-xl transition-shadow border-green-300 bg-gradient-to-br from-green-100 to-green-50"
          onClick={() => setAiTreatOpen(true)}
        >
          <CardContent className="pt-6 text-center">
            <Stethoscope className="size-8 mx-auto mb-2 text-green-700" />
            <p className="text-sm">Treatment Options</p>
            <p className="text-xs text-slate-500">Pros & cons (informational)</p>
          </CardContent>
        </Card>
      </div>

      {/* Smart Symptom Reporter */}
      <SmartSymptomReporter userId={userId} />

      {/* Medication Reminder */}
      <MedicationReminder userId={userId} />

      {/* Pelvic Surgery Coach */}
      <PelvicSurgeryCoach />

      {/* Education Bites */}
      <EducationBites />

      {/* Human Oversight & Safety */}
      <Card className="border-green-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <Phone className="size-5" />
            Need Human Support?
          </CardTitle>
          <CardDescription>Contact your healthcare team anytime</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button 
            className="w-full bg-green-600 hover:bg-green-700"
            onClick={() => alert('Connecting you to your clinician... (Demo: This would open secure messaging or schedule callback)')}
          >
            <Phone className="size-4 mr-2" />
            Contact Your Clinician
          </Button>
          <Button 
            variant="outline" 
            className="w-full text-red-600 hover:text-red-700 border-red-300"
            onClick={() => {
              alert('Thank you for reporting this concern. Please describe the issue:\n\n(Demo: This would open a form to report incorrect AI output to medical safety team)');
            }}
          >
            <Flag className="size-4 mr-2" />
            Report Concern About AI Output
          </Button>
          <p className="text-xs text-slate-600 text-center pt-2">
            For emergencies, call 112 (EU) or your local emergency number
          </p>
        </CardContent>
      </Card>

      {/* AI Transparency Badge */}
      <AITransparencyBadge />

      {/* Transport Dialog */}
      <Dialog open={showTransportDialog} onOpenChange={setShowTransportDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Book Transport</DialogTitle>
            <DialogDescription>
              Book a transport service for your next radiation appointment.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Label htmlFor="transportType">Transport Type</Label>
            <Select>
              <SelectTrigger>
                <SelectValue>Car</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="car">Car</SelectItem>
                <SelectItem value="taxi">Taxi</SelectItem>
                <SelectItem value="public">Public Transport</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button className="w-full mt-4" onClick={() => setShowTransportDialog(false)}>
            Book Transport
          </Button>
        </DialogContent>
      </Dialog>

      {/* Water Intake Dialog */}
      <Dialog open={showWaterDialog} onOpenChange={setShowWaterDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Track Water Intake</DialogTitle>
            <DialogDescription>
              Track your water intake for the day.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Label htmlFor="waterGlasses">Water Glasses</Label>
            <Select value={String(waterGlasses)} onValueChange={(v: string) => setWaterGlasses(Number(v))}>
              <SelectTrigger>
                <SelectValue>{waterGlasses}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1</SelectItem>
                <SelectItem value="2">2</SelectItem>
                <SelectItem value="3">3</SelectItem>
                <SelectItem value="4">4</SelectItem>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="6">6</SelectItem>
                <SelectItem value="7">7</SelectItem>
                <SelectItem value="8">8</SelectItem>
                <SelectItem value="9">9</SelectItem>
                <SelectItem value="10">10</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            className={`w-full mt-4 ${savedWater ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
            onClick={() => {
              (async () => {
                if (savingWater || savedWater) return;
                setSavingWater(true);
                try {
                  const api = await import('../services/api');
                  const payload = { report_type: 'water_intake', data: { glasses: waterGlasses, date: new Date().toISOString().slice(0,10) } };
                  const res = await api.saveProReport(payload);
                  if (res) {
                    setSavedWater(true);
                    try { const key = userId ? `savedWaterAt_${userId}` : 'savedWaterAt'; localStorage.setItem(key, new Date().toISOString()); } catch (e) {}
                      if (waterTimeoutRef.current) window.clearTimeout(waterTimeoutRef.current);
                      waterTimeoutRef.current = window.setTimeout(() => {
                        setSavedWater(false);
                        try { const key = userId ? `savedWaterAt_${userId}` : 'savedWaterAt'; localStorage.removeItem(key); } catch (e) {}
                        waterTimeoutRef.current = null;
                      }, 24 * 60 * 60 * 1000);
                    toast.success('Water intake saved');
                    // close dialog after success so user sees Saved then dialog closes
                    setShowWaterDialog(false);
                  } else {
                    toast.error('Could not save water intake');
                  }
                } catch (err) {
                  console.error('Error saving water intake', err);
                  toast.error('Error saving water intake');
                } finally {
                  setSavingWater(false);
                }
              })();
            }}
            disabled={savingWater || savedWater}
          >
            {savedWater ? 'Saved' : 'Save'}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Urgent Symptom Dialog */}
      <Dialog open={showUrgentDialog} onOpenChange={setShowUrgentDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Report Urgent Symptom</DialogTitle>
            <DialogDescription>
              Report any urgent symptoms to your healthcare team.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Label htmlFor="urgentSymptom">Symptom Description</Label>
            <Textarea
              id="urgentSymptom"
              value={urgentSymptom}
              onChange={(e) => setUrgentSymptom(e.target.value)}
              placeholder="Describe the symptom..."
            />
          </div>
          <Button
            className={`w-full mt-4 ${savedUrgent ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
            onClick={() => {
              (async () => {
                if (savingUrgent || savedUrgent) return;
                setSavingUrgent(true);
                try {
                  const api = await import('../services/api');
                  const payload = { type: 'urgent', notes: urgentSymptom };
                  const res = await api.saveSymptom(payload);
                  // api.saveSymptom throws on non-ok, but keep defensive check
                  if (res) {
                    setSavedUrgent(true);
                    try { const key = userId ? `savedUrgentAt_${userId}` : 'savedUrgentAt'; localStorage.setItem(key, new Date().toISOString()); } catch (e) {}
                    if (urgentTimeoutRef.current) window.clearTimeout(urgentTimeoutRef.current);
                    urgentTimeoutRef.current = window.setTimeout(() => {
                      setSavedUrgent(false);
                      try { const key = userId ? `savedUrgentAt_${userId}` : 'savedUrgentAt'; localStorage.removeItem(key); } catch (e) {}
                      urgentTimeoutRef.current = null;
                    }, 24 * 60 * 60 * 1000);
                    toast.success('Urgent symptom reported');
                    // close the urgent dialog so user returns to the dashboard
                    setShowUrgentDialog(false);
                    // clear the textarea for clarity
                    setUrgentSymptom('');
                  } else {
                    toast.error('Could not report symptom');
                  }
                } catch (err) {
                  console.error('Error saving urgent symptom', err);
                  toast.error('Error reporting symptom');
                } finally {
                  setSavingUrgent(false);
                }
              })();
            }}
            disabled={savingUrgent || savedUrgent}
          >
            {savedUrgent ? 'Saved' : 'Report Symptom'}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}