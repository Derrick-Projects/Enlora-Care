import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Slider } from './ui/slider';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Activity, Download, TrendingUp, Sparkles, Loader2 } from 'lucide-react';
import { Badge } from './ui/badge';
import { EnhancedPROAnalytics } from './EnhancedPROAnalytics';
import { toast } from 'sonner';
import api from '../services/api';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export function SymptomTracker() {
  const [selectedSymptom, setSelectedSymptom] = useState<string | null>(null);
  const [urinaryScore, setUrinaryScore] = useState([3]);
  const [fatigueScore, setFatigueScore] = useState([5]);
  const [painScore, setPainScore] = useState([2]);
  const [moodScore, setMoodScore] = useState([7]);
  const [sleepScore, setSleepScore] = useState([6]);
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isExportingPro, setIsExportingPro] = useState(false);
  const [summaryDialogOpen, setSummaryDialogOpen] = useState(false);
  const [summaryData, setSummaryData] = useState<{
    summary: string;
    key_trends?: string[];
    questions?: string[];
    alerts?: string[];
    source?: string;
    generated_at?: string;
    disclaimer?: string;
  } | null>(null);

  const handleLogSymptom = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const payloads = [
        { type: 'urinary', severity: urinaryScore[0], notes },
        { type: 'fatigue', severity: fatigueScore[0], notes },
        { type: 'pain', severity: painScore[0], notes },
        { type: 'mood', severity: moodScore[0], notes },
        { type: 'sleep', severity: sleepScore[0], notes },
      ];
      await Promise.all(payloads.map((p) => api.saveSymptom(p)));
      await api.saveProReport({
        report_type: 'daily_symptoms',
        data: {
          urinary: urinaryScore[0],
          fatigue: fatigueScore[0],
          pain: painScore[0],
          mood: moodScore[0],
          sleep: sleepScore[0],
          notes,
        },
      });
      toast.success('Symptoms saved and synced to your record.');
      setNotes('');
      setSelectedSymptom(null);
    } catch (err: any) {
      toast.error('Could not save symptoms: ' + (err?.message ?? String(err)));
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportData = () => {
    toast.info('Export requested. A PDF will download once it is generated.');
  };

  const handleSummarizeSymptoms = async () => {
    if (isSummarizing) return;
    setIsSummarizing(true);
    try {
      const result = await api.symptomSummary();
      setSummaryData(result);
      setSummaryDialogOpen(true);
      toast.success('AI summary ready. Review the highlights and discuss with your care team.');
    } catch (err: any) {
      toast.error('Unable to generate summary: ' + (err?.message ?? String(err)));
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleGenerateProReport = async () => {
    if (isExportingPro) return;
    setIsExportingPro(true);
    try {
      const response = await api.listProReports(60);
      const items = Array.isArray(response?.items) ? response.items : [];
      if (!items.length) {
        toast.info('No PRO data yet. Log a few entries first.');
        return;
      }

      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      const title = 'Patient-Reported Outcome Report';
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text(title, 14, 20);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);

      let cursorY = 38;
      items.forEach((item: any, index: number) => {
        if (cursorY > 270) {
          doc.addPage();
          cursorY = 20;
        }
        const createdLabel = formatDateLabel(item.created_at);
        const header = `${index + 1}. ${formatKeyLabel(item.report_type ?? 'summary')} — ${createdLabel}`;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text(header, 14, cursorY);
        cursorY += 6;

        const entries: string[] = [];
        if (item?.data && typeof item.data === 'object') {
          Object.entries(item.data).forEach(([key, value]) => {
            entries.push(`${formatKeyLabel(key)}: ${formatValueLabel(value)}`);
          });
        } else if (item?.data) {
          entries.push(String(item.data));
        }

        if (!entries.length) {
          entries.push('No additional details provided.');
        }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        entries.forEach((line) => {
          const wrapped = doc.splitTextToSize(line, 180);
          wrapped.forEach((wrappedLine) => {
            doc.text(wrappedLine, 14, cursorY);
            cursorY += 5;
            if (cursorY > 275) {
              doc.addPage();
              cursorY = 20;
            }
          });
        });
        cursorY += 4;
      });

      const fileName = `PRO_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
      doc.save(fileName);
      toast.success('PRO report ready. Check your downloads.');
    } catch (err: any) {
      toast.error('Could not export PRO report: ' + (err?.message ?? String(err)));
    } finally {
      setIsExportingPro(false);
    }
  };

  const formattedGeneratedAt = useMemo(() => {
    if (!summaryData?.generated_at) return '';
    try {
      return new Date(summaryData.generated_at).toLocaleString();
    } catch {
      return summaryData.generated_at;
    }
  }, [summaryData?.generated_at]);

  const symptomHistory = [
    { date: 'Nov 21', fatigue: 5, pain: 2, urinary: 3, mood: 7, sleep: 6 },
    { date: 'Nov 20', fatigue: 6, pain: 3, urinary: 4, mood: 6, sleep: 5 },
    { date: 'Nov 19', fatigue: 4, pain: 2, urinary: 3, mood: 8, sleep: 7 },
    { date: 'Nov 18', fatigue: 7, pain: 4, urinary: 5, mood: 5, sleep: 4 },
    { date: 'Nov 17', fatigue: 5, pain: 3, urinary: 3, mood: 7, sleep: 6 },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 pt-6">
      <Dialog open={summaryDialogOpen} onOpenChange={setSummaryDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="size-5 text-purple-600" />
              AI Symptom Summary
            </DialogTitle>
            <DialogDescription>Draft insights to discuss with your clinician.</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            {summaryData ? (
              <div className="space-y-4 text-sm text-slate-700">
                <p className="text-slate-900 whitespace-pre-line">{summaryData.summary}</p>
                {summaryData.alerts && summaryData.alerts.length > 0 && (
                  <Alert className="bg-amber-50 border-amber-200 text-amber-900">
                    <AlertTitle>Watch-outs flagged</AlertTitle>
                    <AlertDescription>
                      <ul className="list-disc list-inside space-y-1 text-amber-900">
                        {summaryData.alerts.map((alert, idx) => (
                          <li key={idx}>{alert}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}
                {summaryData.key_trends && summaryData.key_trends.length > 0 && (
                  <div>
                    <p className="font-semibold text-slate-900 mb-2">Key Trends</p>
                    <ul className="list-disc list-inside space-y-1">
                      {summaryData.key_trends.map((trend, idx) => (
                        <li key={idx}>{trend}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {summaryData.questions && summaryData.questions.length > 0 && (
                  <div>
                    <p className="font-semibold text-slate-900 mb-2">Questions for your care team</p>
                    <ul className="list-disc list-inside space-y-1">
                      {summaryData.questions.map((question, idx) => (
                        <li key={idx}>{question}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="text-xs text-slate-500 space-y-1">
                  <p>
                    Source:{' '}
                    {summaryData.source === 'ollama'
                      ? 'Ollama (local Mistral)'
                      : summaryData.source === 'huggingface'
                        ? 'HuggingFace (feature-flagged Llama-3)'
                        : 'Local heuristic summary'}
                  </p>
                  {formattedGeneratedAt && <p>Generated at: {formattedGeneratedAt}</p>}
                  <p>{summaryData.disclaimer ?? 'Educational only – not medical advice. Always consult your clinician before making decisions.'}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-600">No summary available yet.</p>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <div className="flex items-center justify-between p-6 bg-gradient-to-r from-violet-50 via-purple-50 to-fuchsia-50 rounded-2xl border border-violet-200">
        <div>
          <h1 className="text-slate-900">Symptom Tracker</h1>
          <p className="text-slate-600">Daily health monitoring</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleExportData}>
            <Download className="size-4 mr-2" />
            Export Report
          </Button>
          <Button onClick={handleSummarizeSymptoms} disabled={isSummarizing}>
            {isSummarizing ? (
              <Loader2 className="size-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="size-4 mr-2" />
            )}
            AI Summary
          </Button>
        </div>
      </div>

      {/* Today's Tracking */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle>Today's Symptoms - November 22, 2025</CardTitle>
          <CardDescription>Rate your symptoms from 0 (none) to 10 (severe)</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="urinary">
            <TabsList className="grid grid-cols-5 w-full">
              <TabsTrigger value="urinary">Urinary</TabsTrigger>
              <TabsTrigger value="fatigue">Fatigue</TabsTrigger>
              <TabsTrigger value="pain">Pain</TabsTrigger>
              <TabsTrigger value="mood">Mood</TabsTrigger>
              <TabsTrigger value="sleep">Sleep</TabsTrigger>
            </TabsList>

            <TabsContent value="urinary" className="space-y-6 mt-6">
              <div className="space-y-4">
                <Label>Urinary Symptoms Severity</Label>
                <Slider
                  value={urinaryScore}
                  onValueChange={setUrinaryScore}
                  max={10}
                  step={1}
                />
                <div className="flex justify-between text-sm text-slate-600">
                  <span>None</span>
                  <span className="text-blue-600">{urinaryScore[0]}/10</span>
                  <span>Severe</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Specific Issues (optional)</Label>
                <div className="space-y-2">
                  <Button variant="outline" size="sm">Frequency</Button>
                  <Button variant="outline" size="sm" className="ml-2">Urgency</Button>
                  <Button variant="outline" size="sm" className="ml-2">Weak stream</Button>
                  <Button variant="outline" size="sm" className="ml-2">Leakage</Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Additional Notes</Label>
                <Textarea placeholder="Any additional details..." value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </TabsContent>

            <TabsContent value="fatigue" className="space-y-6 mt-6">
              <div className="space-y-4">
                <Label>Fatigue Level</Label>
                <Slider
                  value={fatigueScore}
                  onValueChange={setFatigueScore}
                  max={10}
                  step={1}
                />
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Energetic</span>
                  <span className="text-blue-600">{fatigueScore[0]}/10</span>
                  <span>Exhausted</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Impact on Daily Activities</Label>
                <div className="space-y-2">
                  <Button variant="outline" size="sm">No impact</Button>
                  <Button variant="outline" size="sm" className="ml-2">Mild impact</Button>
                  <Button variant="outline" size="sm" className="ml-2">Moderate</Button>
                  <Button variant="outline" size="sm" className="ml-2">Severe</Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="pain" className="space-y-6 mt-6">
              <div className="space-y-4">
                <Label>Pain Level</Label>
                <Slider
                  value={painScore}
                  onValueChange={setPainScore}
                  max={10}
                  step={1}
                />
                <div className="flex justify-between text-sm text-slate-600">
                  <span>No pain</span>
                  <span className="text-blue-600">{painScore[0]}/10</span>
                  <span>Severe pain</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <div className="space-y-2">
                  <Button variant="outline" size="sm">Pelvic area</Button>
                  <Button variant="outline" size="sm" className="ml-2">Lower back</Button>
                  <Button variant="outline" size="sm" className="ml-2">Abdomen</Button>
                  <Button variant="outline" size="sm" className="ml-2">Other</Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="mood" className="space-y-6 mt-6">
              <div className="space-y-4">
                <Label>Emotional Well-being</Label>
                <Slider
                  value={moodScore}
                  onValueChange={setMoodScore}
                  max={10}
                  step={1}
                />
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Very low</span>
                  <span className="text-blue-600">{moodScore[0]}/10</span>
                  <span>Excellent</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Feelings Today</Label>
                <div className="space-y-2">
                  <Button variant="outline" size="sm">Anxious</Button>
                  <Button variant="outline" size="sm" className="ml-2">Hopeful</Button>
                  <Button variant="outline" size="sm" className="ml-2">Sad</Button>
                  <Button variant="outline" size="sm" className="ml-2">Calm</Button>
                  <Button variant="outline" size="sm" className="ml-2">Worried</Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="sleep" className="space-y-6 mt-6">
              <div className="space-y-4">
                <Label>Sleep Quality</Label>
                <Slider
                  value={sleepScore}
                  onValueChange={setSleepScore}
                  max={10}
                  step={1}
                />
                <div className="flex justify-between text-sm text-slate-600">
                  <span>Very poor</span>
                  <span className="text-blue-600">{sleepScore[0]}/10</span>
                  <span>Excellent</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Hours Slept</Label>
                <div className="flex gap-2">
                  {[4, 5, 6, 7, 8, 9, 10].map((hours) => (
                    <Button key={hours} variant="outline" size="sm">
                      {hours}h
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-6 pt-6 border-t">
            <Button className="w-full" onClick={handleLogSymptom} disabled={isSaving}>
              {isSaving ? 'Saving…' : "Save Today's Symptoms"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Symptom History & Trends */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="size-5" />
            Recent Trends (Last 5 Days)
          </CardTitle>
          <CardDescription>Track how your symptoms are changing over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {symptomHistory.map((day, index) => (
              <div key={index} className="p-4 border border-slate-200 rounded-lg">
                <p className="text-slate-900 mb-3">{day.date}</p>
                <div className="grid grid-cols-5 gap-3 text-center">
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Fatigue</p>
                    <Badge variant={day.fatigue > 6 ? 'default' : 'secondary'} className={day.fatigue > 6 ? 'bg-blue-700' : ''}>
                      {day.fatigue}/10
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Pain</p>
                    <Badge variant={day.pain > 5 ? 'default' : 'secondary'} className={day.pain > 5 ? 'bg-blue-700' : ''}>
                      {day.pain}/10
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Urinary</p>
                    <Badge variant={day.urinary > 6 ? 'default' : 'secondary'} className={day.urinary > 6 ? 'bg-blue-700' : ''}>
                      {day.urinary}/10
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Mood</p>
                    <Badge variant={day.mood < 5 ? 'default' : 'secondary'} className={day.mood < 5 ? 'bg-blue-700' : ''}>
                      {day.mood}/10
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-slate-600 mb-1">Sleep</p>
                    <Badge variant={day.sleep < 5 ? 'default' : 'secondary'} className={day.sleep < 5 ? 'bg-blue-700' : ''}>
                      {day.sleep}/10
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Export PRO Report */}
      <Card className="border-blue-300 bg-gradient-to-r from-blue-100 to-yellow-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-5 text-blue-700" />
            Patient-Reported Outcome (PRO) Report
          </CardTitle>
          <CardDescription className="text-blue-900">
            Share comprehensive symptom data with your healthcare team
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-4 bg-white rounded-lg space-y-2">
            <p className="text-sm text-slate-600">
              Your PRO report includes:
            </p>
            <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
              <li>30-day symptom trends</li>
              <li>Treatment side effects</li>
              <li>Quality of life indicators</li>
              <li>Medication adherence</li>
            </ul>
          </div>
          <Button className="w-full" onClick={handleGenerateProReport} disabled={isExportingPro}>
            {isExportingPro ? <Loader2 className="size-4 mr-2 animate-spin" /> : <Download className="size-4 mr-2" />}
            {isExportingPro ? 'Generating...' : 'Generate & Export PRO Report'}
          </Button>
          <Button variant="outline" className="w-full">
            Share Directly with Doctor
          </Button>
        </CardContent>
      </Card>

      {/* Enhanced PRO Analytics */}
      <Card className="border-blue-300 bg-gradient-to-r from-blue-100 to-yellow-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-5 text-blue-700" />
            Enhanced PRO Analytics
          </CardTitle>
          <CardDescription className="text-blue-900">
            Gain deeper insights into your symptom trends
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <EnhancedPROAnalytics />
        </CardContent>
      </Card>
    </div>
  );
}

function formatDateLabel(input?: string) {
  if (!input) return 'Unknown date';
  try {
    return new Date(input).toLocaleString();
  } catch {
    return input;
  }
}

function formatKeyLabel(input: string) {
  if (!input) return 'Detail';
  return input
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatValueLabel(value: any) {
  if (value === null || typeof value === 'undefined') return 'N/A';
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return '[complex value]';
    }
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value.toString() : 'N/A';
  return String(value);
}