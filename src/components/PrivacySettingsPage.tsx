import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Shield, Lock, Eye, Database, Building2, Bot, FileText } from 'lucide-react';
import { useState } from 'react';
import { Alert, AlertDescription } from './ui/alert';

export function PrivacySettingsPage() {
  const [proSharing, setProSharing] = useState(false);
  const [aiExplanations, setAiExplanations] = useState(true);
  const [anonymizedResearch, setAnonymizedResearch] = useState(false);
  const [analyticsTracking, setAnalyticsTracking] = useState(true);

  const handleSave = () => {
    (async () => {
      try {
        const settings = { proSharing, aiExplanations, anonymizedResearch, analyticsTracking };
        await (await import('../services/api')).default.savePrivacy(settings);
        alert('âœ… Privacy settings updated');
      } catch (err: any) {
        alert('Could not save privacy settings: ' + (err?.message ?? String(err)));
      }
    })();
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <div className="pt-6 p-6 bg-gradient-to-r from-blue-100 via-purple-100 to-blue-100 rounded-2xl border border-blue-300 shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="size-8 text-blue-700" />
          <h1 className="text-slate-900">Privacy & Data Protection</h1>
        </div>
        <p className="text-slate-600">Manage your data sharing preferences and privacy controls (GDPR-compliant)</p>
      </div>

      {/* Data Processing Overview */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100">
          <CardTitle className="flex items-center gap-2">
            <Database className="size-5" />
            Your Data Processing Summary
          </CardTitle>
          <CardDescription>How we process and protect your health information</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <Alert className="border-green-300 bg-green-50">
            <Lock className="size-4 text-green-700" />
            <AlertDescription className="text-sm text-green-900">
              <strong>Secure Processing:</strong> All data is encrypted in transit (TLS 1.3) and at rest (AES-256). 
              Servers located in EU (Frankfurt, Germany) with GDPR compliance.
            </AlertDescription>
          </Alert>

          <div className="grid gap-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-slate-900 mb-1">Data Minimization Principle</p>
              <p className="text-xs text-slate-600">
                We only collect data necessary for app functionality. You can delete any data at any time.
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-slate-900 mb-1">Purpose Limitation</p>
              <p className="text-xs text-slate-600">
                Your health data is used ONLY for app features you consent to. No third-party marketing or advertising.
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-slate-900 mb-1">Storage Duration</p>
              <p className="text-xs text-slate-600">
                Data retained as long as your account is active. Automatically deleted 90 days after account closure.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Settings */}
      <Card className="border-purple-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-purple-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <Bot className="size-5" />
            AI & Automated Processing
          </CardTitle>
          <CardDescription>Control AI-generated insights and explanations (EU AI Act compliant)</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="flex items-center justify-between p-4 border border-purple-300 rounded-lg bg-purple-50">
            <div className="flex-1 pr-4">
              <Label htmlFor="ai-explanations" className="text-sm text-slate-900 cursor-pointer">
                Show AI Explanations Automatically
              </Label>
              <p className="text-xs text-slate-600 mt-1">
                Display "Why am I seeing this?" explanations with every AI-generated suggestion
              </p>
            </div>
            <Switch
              id="ai-explanations"
              checked={aiExplanations}
              onCheckedChange={setAiExplanations}
            />
          </div>

          <Alert className="border-purple-300 bg-purple-50">
            <Bot className="size-4 text-purple-700" />
            <AlertDescription className="text-xs text-purple-900">
              <strong>Your Rights:</strong> You can object to automated decision-making at any time. 
              Contact us to request human review of any AI output.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Data Sharing */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-amber-100">
          <CardTitle className="flex items-center gap-2">
            <Building2 className="size-5" />
            Clinical Data Sharing
          </CardTitle>
          <CardDescription>Control what you share with your healthcare provider</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="flex items-center justify-between p-4 border border-yellow-300 rounded-lg bg-yellow-50">
            <div className="flex-1 pr-4">
              <Label htmlFor="pro-sharing" className="text-sm text-slate-900 cursor-pointer">
                Share PRO Data with My Clinic
              </Label>
              <p className="text-xs text-slate-600 mt-1">
                Allow your healthcare team to view symptom logs, fatigue scores, and PRO reports
              </p>
            </div>
            <Switch
              id="pro-sharing"
              checked={proSharing}
              onCheckedChange={setProSharing}
            />
          </div>

          {proSharing && (
            <div className="p-4 bg-yellow-50 border border-yellow-300 rounded-lg">
              <p className="text-sm text-slate-900 mb-2">What will be shared:</p>
              <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
                <li>Daily symptom reports (pain, urination, bowel, fatigue)</li>
                <li>Medication adherence logs</li>
                <li>PRO analytics and trend graphs</li>
                <li>Exercise and nutrition compliance</li>
              </ul>
              <p className="text-xs text-slate-500 mt-3">
                Shared with: <strong>Your registered clinic only</strong> (not with third parties)
              </p>
            </div>
          )}

          <Alert className="border-blue-300 bg-blue-50">
            <Eye className="size-4 text-blue-700" />
            <AlertDescription className="text-xs text-blue-900">
              You can enable/disable sharing anytime. Previously shared data remains accessible to your clinic 
              unless you request deletion.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Research & Analytics */}
      <Card className="border-green-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-5" />
            Research & Quality Improvement
          </CardTitle>
          <CardDescription>Optional: Help improve cancer care for others</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="flex items-center justify-between p-4 border border-green-300 rounded-lg bg-green-50">
            <div className="flex-1 pr-4">
              <Label htmlFor="research-data" className="text-sm text-slate-900 cursor-pointer">
                Contribute Anonymized Data to Research
              </Label>
              <p className="text-xs text-slate-600 mt-1">
                Help cancer research by allowing anonymized data to be used in aggregate studies
              </p>
            </div>
            <Switch
              id="research-data"
              checked={anonymizedResearch}
              onCheckedChange={setAnonymizedResearch}
            />
          </div>

          {anonymizedResearch && (
            <div className="p-4 bg-green-50 border border-green-300 rounded-lg">
              <p className="text-sm text-slate-900 mb-2">
                <strong>Anonymization Process:</strong>
              </p>
              <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
                <li>All identifying information (name, email, location) is removed</li>
                <li>Data is aggregated with 100+ other patients before analysis</li>
                <li>IP addresses and device IDs are not stored</li>
                <li>Cannot be traced back to you individually</li>
              </ul>
              <p className="text-xs text-slate-500 mt-3">
                Used for: Clinical guideline improvements, symptom pattern research, DiGA effectiveness studies
              </p>
            </div>
          )}

          <div className="flex items-center justify-between p-4 border border-slate-300 rounded-lg bg-slate-50">
            <div className="flex-1 pr-4">
              <Label htmlFor="analytics" className="text-sm text-slate-900 cursor-pointer">
                Usage Analytics
              </Label>
              <p className="text-xs text-slate-600 mt-1">
                Help us improve the app with basic usage statistics (screens visited, features used)
              </p>
            </div>
            <Switch
              id="analytics"
              checked={analyticsTracking}
              onCheckedChange={setAnalyticsTracking}
            />
          </div>
        </CardContent>
      </Card>

      {/* Data Access Rights */}
      <Card className="border-slate-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-slate-100 to-slate-200">
          <CardTitle className="flex items-center gap-2">
            <Shield className="size-5" />
            Your GDPR Rights
          </CardTitle>
          <CardDescription>Exercise your data protection rights</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          <div className="grid gap-2">
            <Button variant="outline" className="justify-start">
              <Eye className="size-4 mr-2" />
              Request Copy of My Data (Art. 15 GDPR)
            </Button>
            <Button variant="outline" className="justify-start">
              <FileText className="size-4 mr-2" />
              Correct Inaccurate Data (Art. 16 GDPR)
            </Button>
            <Button variant="outline" className="justify-start">
              <Lock className="size-4 mr-2" />
              Restrict Processing (Art. 18 GDPR)
            </Button>
            <Button variant="outline" className="justify-start text-red-600 hover:text-red-700">
              <Shield className="size-4 mr-2" />
              Object to Automated Processing (Art. 21 GDPR)
            </Button>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg mt-4">
            <p className="text-xs text-slate-600">
              <strong>Response Time:</strong> We respond to GDPR requests within 30 days. 
              For urgent matters, contact: datenschutz@companioncare.eu
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="sticky bottom-20 z-10">
        <Button 
          className="w-full bg-blue-600 hover:bg-blue-700 shadow-lg"
          onClick={handleSave}
        >
          Save Privacy Settings
        </Button>
      </div>

      {/* Legal Notice */}
      <div className="p-4 bg-slate-50 rounded-lg text-center">
        <p className="text-xs text-slate-600">
          Enlora Care GmbH is the data controller. Our Data Protection Officer: datenschutz@companioncare.eu<br />
          Supervisory Authority: Berlin Commissioner for Data Protection and Freedom of Information
        </p>
      </div>
    </div>
  );
}

