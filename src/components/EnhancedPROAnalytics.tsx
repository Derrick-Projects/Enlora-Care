import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, Download, FileText, StickyNote } from 'lucide-react';
import { useState } from 'react';
import { Label } from './ui/label';

export function EnhancedPROAnalytics() {
  const [notes, setNotes] = useState('');

  // Mood Trend Data (last 30 days)
  const moodTrendData = [
    { date: 'Nov 1', mood: 7, week: 'Week 1' },
    { date: 'Nov 3', mood: 6, week: 'Week 1' },
    { date: 'Nov 5', mood: 7, week: 'Week 1' },
    { date: 'Nov 8', mood: 5, week: 'Week 2' },
    { date: 'Nov 10', mood: 6, week: 'Week 2' },
    { date: 'Nov 12', mood: 7, week: 'Week 2' },
    { date: 'Nov 15', mood: 8, week: 'Week 3' },
    { date: 'Nov 17', mood: 7, week: 'Week 3' },
    { date: 'Nov 19', mood: 8, week: 'Week 3' },
    { date: 'Nov 22', mood: 7, week: 'Week 4' },
  ];

  // Fatigue Graph Data
  const fatigueData = [
    { date: 'Nov 1', fatigue: 6 },
    { date: 'Nov 3', fatigue: 7 },
    { date: 'Nov 5', fatigue: 5 },
    { date: 'Nov 8', fatigue: 6 },
    { date: 'Nov 10', fatigue: 4 },
    { date: 'Nov 12', fatigue: 5 },
    { date: 'Nov 15', fatigue: 3 },
    { date: 'Nov 17', fatigue: 4 },
    { date: 'Nov 19', fatigue: 5 },
    { date: 'Nov 22', fatigue: 5 },
  ];

  // Symptom Trends (Multiple symptoms)
  const symptomTrendsData = [
    { date: 'Week 1', pain: 4, urinary: 5, bowel: 3 },
    { date: 'Week 2', pain: 3, urinary: 4, bowel: 4 },
    { date: 'Week 3', pain: 2, urinary: 3, bowel: 2 },
    { date: 'Week 4', pain: 2, urinary: 3, bowel: 3 },
  ];

  // Medication Adherence Chart
  const medicationAdherenceData = [
    { medication: 'Bicalutamide', adherence: 95 },
    { medication: 'Pain Relief', adherence: 80 },
    { medication: 'Vitamin D', adherence: 100 },
    { medication: 'Stool Softener', adherence: 75 },
  ];

  const weeklySummary = {
    avgMood: 7.2,
    avgFatigue: 4.8,
    avgPain: 2.5,
    medicationAdherence: 87.5,
    symptomsImproving: true,
    keyInsights: [
      'Mood has improved by 15% this week',
      'Fatigue levels are decreasing consistently',
      'Pain levels remain stable and low',
      'Urinary symptoms showing improvement',
    ]
  };

  const handleSaveNotes = () => {
    // Add logic to save notes
    console.log('Notes saved:', notes);
  };

  return (
    <div className="space-y-6">
      {/* Mood Trend Graph */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="size-5" />
            Mood Trend (30 Days)
          </CardTitle>
          <CardDescription>Track your emotional well-being over time</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={moodTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="mood" 
                stroke="#eab308" 
                strokeWidth={3}
                name="Mood Score (0-10)"
                dot={{ fill: '#eab308', r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Fatigue Graph */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle>Fatigue Levels (30 Days)</CardTitle>
          <CardDescription>Monitor your energy and fatigue patterns</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={fatigueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="fatigue" 
                stroke="#1d4ed8" 
                strokeWidth={3}
                name="Fatigue Score (0-10)"
                dot={{ fill: '#1d4ed8', r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Symptom Trends */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle>Symptom Trends (Weekly)</CardTitle>
          <CardDescription>Compare different symptom severities</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={symptomTrendsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="pain" stroke="#ef4444" strokeWidth={2} name="Pain" />
              <Line type="monotone" dataKey="urinary" stroke="#3b82f6" strokeWidth={2} name="Urinary" />
              <Line type="monotone" dataKey="bowel" stroke="#eab308" strokeWidth={2} name="Bowel" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Medication Adherence Chart */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle>Medication Adherence</CardTitle>
          <CardDescription>Your medication compliance this month</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={medicationAdherenceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="medication" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="adherence" fill="#1d4ed8" name="Adherence %" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-slate-900">
              Overall Adherence: <span className="text-blue-700">{weeklySummary.medicationAdherence}%</span>
            </p>
            <p className="text-xs text-slate-600 mt-1">
              Great job! Maintaining high medication adherence improves treatment outcomes.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Summary */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-5" />
            Weekly Summary
          </CardTitle>
          <CardDescription>Key health metrics and insights</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-lg border border-yellow-300">
              <p className="text-xs text-slate-600 mb-1">Avg Mood</p>
              <p className="text-2xl text-yellow-700">{weeklySummary.avgMood}/10</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg border border-blue-300">
              <p className="text-xs text-slate-600 mb-1">Avg Fatigue</p>
              <p className="text-2xl text-blue-700">{weeklySummary.avgFatigue}/10</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-lg border border-yellow-300">
              <p className="text-xs text-slate-600 mb-1">Avg Pain</p>
              <p className="text-2xl text-yellow-700">{weeklySummary.avgPain}/10</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg border border-blue-300">
              <p className="text-xs text-slate-600 mb-1">Med Adherence</p>
              <p className="text-2xl text-blue-700">{weeklySummary.medicationAdherence}%</p>
            </div>
          </div>

          <div className="p-4 bg-gradient-to-r from-yellow-50 to-blue-50 rounded-lg border border-blue-300">
            <h3 className="text-slate-900 mb-3">Key Insights</h3>
            <ul className="space-y-2">
              {weeklySummary.keyInsights.map((insight, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
                  <span className="text-yellow-600 mt-0.5">•</span>
                  {insight}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex gap-3">
            <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
              <Download className="size-4 mr-2" />
              Download PDF Report
            </Button>
            <Button variant="outline" className="flex-1">
              Share with Doctor
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notes Section */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <StickyNote className="size-5" />
            Personal Notes
          </CardTitle>
          <CardDescription>Add notes about your symptoms, treatments, or questions</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label>Your Notes</Label>
            <Textarea
              placeholder="Record any observations, questions for your doctor, or how you're feeling..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={6}
            />
          </div>
          <Button 
            className="w-full bg-yellow-500 hover:bg-yellow-600"
            onClick={handleSaveNotes}
            disabled={!notes.trim()}
          >
            Save Notes
          </Button>

          {/* Previous Notes */}
          <div className="pt-4 border-t space-y-3">
            <h3 className="text-sm text-slate-900">Recent Notes</h3>
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-slate-500 mb-1">Nov 20, 2025</p>
              <p className="text-sm text-slate-700">Feeling much better after adjusting medication schedule. Fatigue improving.</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-slate-500 mb-1">Nov 15, 2025</p>
              <p className="text-sm text-slate-700">Pelvic floor exercises helping with urinary control. Will continue daily routine.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}