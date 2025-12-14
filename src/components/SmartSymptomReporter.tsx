import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { AlertCircle, Activity, Droplets, Wind, Timer } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

export function SmartSymptomReporter({ userId }: { userId?: number | null }) {
  const [painLevel, setPainLevel] = useState([0]);
  const [urinationDifficulty, setUrinationDifficulty] = useState([0]);
  const [bowelFrequency, setBowelFrequency] = useState([0]);
  const [flatulence, setFlatulence] = useState([0]);
  const [constipation, setConstipation] = useState([0]);
  const [fatigue, setFatigue] = useState([0]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const savedTimeoutRef = useRef<number | null>(null);

  const getSymptomSeverity = (value: number) => {
    if (value <= 3) return { color: 'text-yellow-600', label: 'Mild' };
    if (value <= 6) return { color: 'text-blue-600', label: 'Moderate' };
    return { color: 'text-blue-800', label: 'Severe' };
  };

  const handleSubmit = () => {
    const symptoms = {
      pain: painLevel[0],
      urination: urinationDifficulty[0],
      bowelFrequency: bowelFrequency[0],
      flatulence: flatulence[0],
      constipation: constipation[0],
      fatigue: fatigue[0],
      notes: notes
    };
    (async () => {
      if (saving || saved) return;
      setSaving(true);
      try {
        const api = await import('../services/api');
        const payloads = [
          { type: 'pain', severity: painLevel[0], notes },
          { type: 'urination', severity: urinationDifficulty[0], notes },
          { type: 'bowelFrequency', severity: bowelFrequency[0], notes },
          { type: 'flatulence', severity: flatulence[0], notes },
          { type: 'constipation', severity: constipation[0], notes },
          { type: 'fatigue', severity: fatigue[0], notes },
        ];
        // Save individual symptom entries into `symptoms` table
        const results = await Promise.all(payloads.map(p => api.saveSymptom(p)));
        const ok = results.every(r => r && r.ok);
        if (ok) {
          setSaved(true);
          try { const key = userId ? `savedSymptomAt_${userId}` : 'savedSymptomAt'; localStorage.setItem(key, new Date().toISOString()); } catch (e) {}
          if (savedTimeoutRef.current) window.clearTimeout(savedTimeoutRef.current);
          savedTimeoutRef.current = window.setTimeout(() => {
            setSaved(false);
            try { const key = userId ? `savedSymptomAt_${userId}` : 'savedSymptomAt'; localStorage.removeItem(key); } catch (e) {}
            savedTimeoutRef.current = null;
          }, 24 * 60 * 60 * 1000);
          // optional UX: collapse or navigate after save could be done here
        } else {
          console.warn('Could not save one or more symptom entries', results);
        }
      } catch (err: any) {
        console.error('Error saving symptom report', err);
      } finally {
        setSaving(false);
      }
      console.log('Saved symptoms:', symptoms);
    })();
  };

  // Restore saved state from localStorage
  useEffect(() => {
    try {
      const key = userId ? `savedSymptomAt_${userId}` : 'savedSymptomAt';
      const ts = localStorage.getItem(key);
      if (ts) {
        const then = new Date(ts).getTime();
        const now = Date.now();
        const elapsed = now - then;
        const day = 24 * 60 * 60 * 1000;
        if (elapsed < day) {
          setSaved(true);
          const remaining = day - elapsed;
          savedTimeoutRef.current = window.setTimeout(() => {
            setSaved(false);
            try { localStorage.removeItem(key); } catch (e) {}
            savedTimeoutRef.current = null;
          }, remaining);
        } else {
          try { localStorage.removeItem(key); } catch (e) {}
        }
      }
    } catch (e) {
      // ignore
    }
    return () => {
      if (savedTimeoutRef.current) window.clearTimeout(savedTimeoutRef.current);
    };
  }, []);

  return (
    <Card className="border-blue-300 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
        <CardTitle className="flex items-center gap-2">
          <Activity className="size-5" />
          Smart Symptom Reporter
        </CardTitle>
        <CardDescription>Track your daily symptoms after radiation therapy</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        {/* Pain Level */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <AlertCircle className="size-4" />
              Pain Level
            </Label>
            <span className={`${getSymptomSeverity(painLevel[0]).color}`}>
              {painLevel[0]}/10 - {getSymptomSeverity(painLevel[0]).label}
            </span>
          </div>
          <Slider
            value={painLevel}
            onValueChange={setPainLevel}
            max={10}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-slate-500">
            <span>No pain</span>
            <span>Worst pain</span>
          </div>
        </div>

        {/* Urination Difficulty */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <Droplets className="size-4" />
              Urination Difficulty
            </Label>
            <span className={`${getSymptomSeverity(urinationDifficulty[0]).color}`}>
              {urinationDifficulty[0]}/10 - {getSymptomSeverity(urinationDifficulty[0]).label}
            </span>
          </div>
          <Slider
            value={urinationDifficulty}
            onValueChange={setUrinationDifficulty}
            max={10}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-slate-500">
            <span>No difficulty</span>
            <span>Severe difficulty</span>
          </div>
        </div>

        {/* Bowel Frequency */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <Timer className="size-4" />
              Bowel Frequency (times per day)
            </Label>
            <span className="text-blue-600">{bowelFrequency[0]} times/day</span>
          </div>
          <Slider
            value={bowelFrequency}
            onValueChange={setBowelFrequency}
            max={10}
            step={1}
            className="w-full"
          />
        </div>

        {/* Flatulence */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <Wind className="size-4" />
              Flatulence
            </Label>
            <span className={`${getSymptomSeverity(flatulence[0]).color}`}>
              {flatulence[0]}/10 - {getSymptomSeverity(flatulence[0]).label}
            </span>
          </div>
          <Slider
            value={flatulence}
            onValueChange={setFlatulence}
            max={10}
            step={1}
            className="w-full"
          />
        </div>

        {/* Constipation */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Constipation</Label>
            <span className={`${getSymptomSeverity(constipation[0]).color}`}>
              {constipation[0]}/10 - {getSymptomSeverity(constipation[0]).label}
            </span>
          </div>
          <Slider
            value={constipation}
            onValueChange={setConstipation}
            max={10}
            step={1}
            className="w-full"
          />
        </div>

        {/* Fatigue */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Fatigue Level</Label>
            <span className={`${getSymptomSeverity(fatigue[0]).color}`}>
              {fatigue[0]}/10 - {getSymptomSeverity(fatigue[0]).label}
            </span>
          </div>
          <Slider
            value={fatigue}
            onValueChange={setFatigue}
            max={10}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-slate-500">
            <span>Energetic</span>
            <span>Exhausted</span>
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <Label>Additional Notes</Label>
          <Textarea
            placeholder="Describe any other symptoms or concerns..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </div>

        {/* Alert if severe symptoms */}
        {(painLevel[0] > 7 || urinationDifficulty[0] > 7) && (
          <Alert className="border-blue-400 bg-gradient-to-r from-blue-100 to-blue-50">
            <AlertCircle className="size-4 text-blue-700" />
            <AlertDescription className="text-blue-900">
              Your symptoms are severe. Consider contacting your healthcare provider.
            </AlertDescription>
          </Alert>
        )}

        <Button
          onClick={handleSubmit}
          className={`w-full ${saved ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
          disabled={saving || saved}
        >
          {saved ? 'Saved' : 'Save Symptom Report'}
        </Button>
      </CardContent>
    </Card>
  );
}