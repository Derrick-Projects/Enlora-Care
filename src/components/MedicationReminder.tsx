import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Pill, Plus, CheckCircle, XCircle, AlertTriangle, TrendingUp } from 'lucide-react';
import { Textarea } from './ui/textarea';

type Med = {
  id: number;
  name: string;
};

function SideEffectDialog({ med, userId }: { med: Med; userId?: number | null }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [severity, setSeverity] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const key = userId ? `savedSideEffectAt_${userId}_${med.id}` : `savedSideEffectAt_${med.id}`;
      const ts = localStorage.getItem(key);
      if (ts) {
        const then = new Date(ts).getTime();
        const now = Date.now();
        const elapsed = now - then;
        const day = 24 * 60 * 60 * 1000;
        if (elapsed < day) {
          setSaved(true);
          const remaining = day - elapsed;
          timeoutRef.current = window.setTimeout(() => {
            setSaved(false);
            try { localStorage.removeItem(key); } catch (e) {}
            timeoutRef.current = null;
          }, remaining);
        } else {
          try { localStorage.removeItem(key); } catch (e) {}
        }
      }
    } catch (e) {
      // ignore
    }
    return () => { if (timeoutRef.current) window.clearTimeout(timeoutRef.current); };
  }, [med.id]);

  const handleSubmit = async () => {
    if (saving || saved) return;
    if (!name) { toast.error('Please enter the side effect name'); return; }
    setSaving(true);
    try {
      const api = await import('../services/api');
      const payload: any = { type: name, severity, notes: description, medication_id: med.id };
      const res = await api.saveSymptom(payload);
        if (res) {
        setSaved(true);
        const key = userId ? `savedSideEffectAt_${userId}_${med.id}` : `savedSideEffectAt_${med.id}`;
        try { localStorage.setItem(key, new Date().toISOString()); } catch (e) {}
        if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
        timeoutRef.current = window.setTimeout(() => {
          setSaved(false);
          try { localStorage.removeItem(key); } catch (e) {}
          timeoutRef.current = null;
        }, 24 * 60 * 60 * 1000);
        toast.success('Side effect reported');
        setName(''); setSeverity(''); setDescription('');
      } else {
        toast.error('Could not submit side effect');
      }
    } catch (err) {
      console.error('Error submitting side effect', err);
      toast.error('Error submitting side effect');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">Report Side Effect</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report Side Effect</DialogTitle>
          <DialogDescription>Track side effects for {med.name}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Side Effect</Label>
            <Input placeholder="e.g., Nausea, Dizziness" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Severity</Label>
            <Select value={severity} onValueChange={setSeverity}>
              <SelectTrigger>
                <SelectValue placeholder="Select severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mild">Mild</SelectItem>
                <SelectItem value="moderate">Moderate</SelectItem>
                <SelectItem value="severe">Severe</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea placeholder="Describe the side effect..." rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <Button
            className={`w-full ${saved ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'}`}
            onClick={async () => {
              await handleSubmit();
              if (!saving && !open && saved) return; // no-op
              if (saved) setOpen(false);
            }}
            disabled={saving || saved}
          >
            {saved ? 'Saved' : 'Submit Report'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function MedicationReminder({ userId }: { userId?: number | null }) {
  const [medications, setMedications] = useState<any[]>([]);

  const [newName, setNewName] = useState('');
  const [newDose, setNewDose] = useState('');
  const [newTime, setNewTime] = useState('08:00');
  const [newFrequency, setNewFrequency] = useState('daily');
  const [savingMedication, setSavingMedication] = useState(false);
  const [savedMedication, setSavedMedication] = useState(false);
  const medTimeoutRef = useRef<number | null>(null);

  // Load medications from backend on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await (await import('../services/api')).listMedications(50);
        if (res && res.ok && Array.isArray(res.items)) {
          const items = res.items.map((it: any) => {
            let schedule = { time: '08:00', frequency: 'daily' };
            try {
              if (it.schedule) schedule = JSON.parse(it.schedule);
            } catch (e) {
              // ignore
            }
            return {
              id: it.id,
              name: it.name,
              dose: it.dose,
              frequency: schedule.frequency || it.frequency || 'daily',
              time: schedule.time || '08:00',
              adherence: it.adherence ?? 0,
              lastTaken: it.lastTaken ?? 'Never',
              status: it.active ? (it.active ? 'scheduled' : 'inactive') : 'scheduled',
              sideEffects: it.sideEffects ?? [],
            };
          });
          setMedications(items);
        }
      } catch (err) {
        // keep defaults if fetch fails
        console.warn('Could not load medications', err);
      }
    })();
  }, []);

  // Restore saved medication state from localStorage
  useEffect(() => {
    try {
      const key = userId ? `savedMedicationAt_${userId}` : 'savedMedicationAt';
      const ts = localStorage.getItem(key);
      if (ts) {
        const then = new Date(ts).getTime();
        const now = Date.now();
        const elapsed = now - then;
        const day = 24 * 60 * 60 * 1000;
        if (elapsed < day) {
          setSavedMedication(true);
          const remaining = day - elapsed;
          medTimeoutRef.current = window.setTimeout(() => {
            setSavedMedication(false);
            try { localStorage.removeItem(key); } catch (e) {}
            medTimeoutRef.current = null;
          }, remaining);
        } else {
          try { localStorage.removeItem(key); } catch (e) {}
        }
      }
    } catch (e) {
      // ignore storage errors
    }
    return () => { if (medTimeoutRef.current) window.clearTimeout(medTimeoutRef.current); };
  }, [userId]);

  const markAsTaken = (medId: number) => {
    try {
      setMedications(medications.map(med => 
        med.id === medId 
          ? { ...med, status: 'taken', lastTaken: 'Just now', adherence: 100 }
          : med
      ));
      toast.success('Medication marked as taken');
    } catch (err) {
      console.error('Error marking medication as taken', err);
      toast.error('Could not mark medication as taken');
    }
  };

  const [correlations] = useState([
    { symptom: 'Fatigue', medication: 'Bicalutamide', correlation: 'High', severity: 'Moderate' },
    { symptom: 'Hot Flashes', medication: 'Bicalutamide', correlation: 'High', severity: 'Mild' },
    { symptom: 'Nausea', medication: 'Pain Relief', correlation: 'Low', severity: 'None' }
  ]);

  return (
    <div className="space-y-6">
      {/* Medication List */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Pill className="size-5" />
                Medication Tracker
              </CardTitle>
              <CardDescription>Manage your therapy medications</CardDescription>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-yellow-500 hover:bg-yellow-600">
                  <Plus className="size-4 mr-2" />
                  Add Med
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Medication</DialogTitle>
                  <DialogDescription>Set up a new medication reminder</DialogDescription>
                </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Medication Name</Label>
                      <Input placeholder="e.g., Bicalutamide" value={newName} onChange={(e) => setNewName(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Dose</Label>
                        <Input placeholder="e.g., 50mg" value={newDose} onChange={(e) => setNewDose(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Time</Label>
                        <Input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Frequency</Label>
                      <Select value={newFrequency} onValueChange={setNewFrequency}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Once daily</SelectItem>
                          <SelectItem value="twice">Twice daily</SelectItem>
                          <SelectItem value="three">Three times daily</SelectItem>
                          <SelectItem value="asneeded">As needed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      className={`w-full ${savedMedication ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
                      onClick={async () => {
                        if (savingMedication || savedMedication) return;
                        if (!newName) { console.warn('Please enter a medication name'); return; }
                        setSavingMedication(true);
                        try {
                          const schedule = JSON.stringify({ time: newTime, frequency: newFrequency });
                          const res = await (await import('../services/api')).saveMedication({ name: newName, dose: newDose, schedule, active: 1 });
                          if (res && res.ok) {
                            const id = res.id ?? Math.floor(Math.random() * 1000000);
                            setMedications(prev => [{ id, name: newName, dose: newDose, frequency: newFrequency, time: newTime, adherence: 0, lastTaken: 'Never', status: 'scheduled', sideEffects: [] }, ...prev]);
                            // reset inputs
                            setNewName(''); setNewDose(''); setNewTime('08:00'); setNewFrequency('daily');
                            setSavedMedication(true);
                            try { const key = userId ? `savedMedicationAt_${userId}` : 'savedMedicationAt'; localStorage.setItem(key, new Date().toISOString()); } catch (e) {}
                            if (medTimeoutRef.current) window.clearTimeout(medTimeoutRef.current);
                            medTimeoutRef.current = window.setTimeout(() => {
                              setSavedMedication(false);
                              try { const key = userId ? `savedMedicationAt_${userId}` : 'savedMedicationAt'; localStorage.removeItem(key); } catch (e) {}
                              medTimeoutRef.current = null;
                            }, 24 * 60 * 60 * 1000);
                          } else {
                            console.warn('Could not save medication', res);
                          }
                        } catch (err: any) {
                          console.error('Error saving medication', err);
                        } finally {
                          setSavingMedication(false);
                        }
                      }}
                      disabled={savingMedication || savedMedication}
                    >
                      {savedMedication ? 'Saved' : 'Save Medication'}
                    </Button>
                  </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          {medications.map((med, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border ${
                med.status === 'taken'
                  ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-300'
                  : 'bg-gradient-to-r from-blue-50 to-blue-100 border-blue-300'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-slate-900">{med.name}</p>
                    {med.status === 'taken' ? (
                      <CheckCircle className="size-4 text-yellow-600" />
                    ) : (
                      <XCircle className="size-4 text-blue-600" />
                    )}
                  </div>
                  <p className="text-sm text-slate-600">
                    {med.dose} • {med.frequency} • {med.time}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Last taken: {med.lastTaken}
                  </p>
                </div>
                <Badge
                  variant={med.status === 'taken' ? 'default' : 'outline'}
                  className={med.status === 'taken' ? 'bg-yellow-600' : 'border-blue-600 text-blue-600'}
                >
                  {med.status === 'taken' ? 'Taken' : 'Missed'}
                </Badge>
              </div>

              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs text-slate-600">Adherence:</span>
                <div className="flex-1 h-2 bg-white rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      med.adherence >= 90 ? 'bg-yellow-500' : 'bg-blue-600'
                    }`}
                    style={{ width: `${med.adherence}%` }}
                  />
                </div>
                <span className="text-xs">{med.adherence}%</span>
              </div>

              {med.sideEffects.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-200">
                  <p className="text-xs text-slate-600 mb-2">Known Side Effects:</p>
                  <div className="flex flex-wrap gap-2">
                    {med.sideEffects.map((effect, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {effect}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 mt-3">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => markAsTaken(med.id)}
                  disabled={med.status === 'taken'}
                >
                  {med.status === 'taken' ? 'Taken' : 'Mark as Taken'}
                </Button>
                <SideEffectDialog med={{ id: med.id, name: med.name }} userId={userId} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Side Effect Correlations */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="size-5" />
            Side Effect Correlations
          </CardTitle>
          <CardDescription>Track symptoms related to radiation therapy and medications</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          {correlations.map((corr, index) => (
            <div
              key={index}
              className="p-3 border border-blue-200 rounded-lg bg-gradient-to-r from-blue-50 to-white"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="size-4 text-blue-600" />
                  <p className="text-sm text-slate-900">{corr.symptom}</p>
                </div>
                <Badge
                  variant="outline"
                  className={
                    corr.correlation === 'High'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-yellow-500 text-yellow-600'
                  }
                >
                  {corr.correlation} Correlation
                </Badge>
              </div>
              <p className="text-xs text-slate-600">
                Related to: {corr.medication} • Severity: {corr.severity}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}