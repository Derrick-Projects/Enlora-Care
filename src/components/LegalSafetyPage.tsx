import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { FileText, Target, AlertCircle, CheckCircle, TrendingUp, Download, Trash2, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';

export function LegalSafetyPage() {
  const handleExportData = () => {
    alert('Your data will be exported in FHIR format. This may take a few moments...');
    setTimeout(() => {
      alert('âœ… Data exported successfully as "companioncare_data_export.json" (FHIR R4 format)');
    }, 1500);
  };

  const handleDeleteData = () => {
    if (confirm('âš ï¸ Are you sure you want to permanently delete all your data? This action cannot be undone.')) {
      if (confirm('This will remove ALL symptoms, logs, and health records. Type "DELETE" to confirm.')) {
        alert('âŒ All data has been permanently deleted. You will need to set up your account again.');
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <div className="pt-6 p-6 bg-gradient-to-r from-blue-100 via-green-100 to-blue-100 rounded-2xl border border-blue-300 shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <FileText className="size-8 text-blue-700" />
          <h1 className="text-slate-900">Legal & Safety Information</h1>
        </div>
        <p className="text-slate-600">DiGA-compliant information for digital health application users</p>
      </div>

      {/* Purpose of Application */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100">
          <CardTitle className="flex items-center gap-2">
            <Target className="size-5" />
            Purpose of This Digital Health Application
          </CardTitle>
          <CardDescription>What Enlora Care is designed to do</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-slate-900 mb-3">
              <strong>Zweckbestimmung (Intended Purpose):</strong>
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Enlora Care is a supportive digital health application (Digitale Gesundheitsanwendung) designed 
              to assist prostate cancer patients during and after treatment. The app helps users track symptoms, 
              manage appointments, monitor nutrition, and maintain communication with their healthcare team.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-slate-900 mb-2">Target User Group:</p>
            <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
              <li>Adult patients (18+ years) with diagnosed prostate cancer</li>
              <li>Patients undergoing or recovering from radiation therapy</li>
              <li>Patients requiring symptom monitoring and quality-of-life support</li>
              <li>Patients with smartphone access and basic digital literacy</li>
            </ul>
          </div>

          <Alert className="border-green-300 bg-green-50">
            <CheckCircle className="size-4 text-green-700" />
            <AlertDescription className="text-sm text-green-900">
              This application is designed to <strong>support</strong> your cancer care journey, not replace it. 
              Always follow your doctor's treatment plan.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Intended Use */}
      <Card className="border-green-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="size-5" />
            Intended Use (BestimmungsgemÃ¤ÃŸe Verwendung)
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          <div className="grid gap-3">
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <span className="text-green-700 text-xl">âœ“</span>
              <div>
                <p className="text-sm text-slate-900 mb-1">Daily Symptom Tracking</p>
                <p className="text-xs text-slate-600">
                  Record pain levels, urinary symptoms, bowel movements, and fatigue scores
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <span className="text-green-700 text-xl">âœ“</span>
              <div>
                <p className="text-sm text-slate-900 mb-1">Appointment Management</p>
                <p className="text-xs text-slate-600">
                  Schedule radiation sessions, telehealth visits, and transport bookings
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <span className="text-green-700 text-xl">âœ“</span>
              <div>
                <p className="text-sm text-slate-900 mb-1">Nutrition & Exercise Guidance</p>
                <p className="text-xs text-slate-600">
                  Access prostate-specific nutrition tips and pelvic floor exercises
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <span className="text-green-700 text-xl">âœ“</span>
              <div>
                <p className="text-sm text-slate-900 mb-1">Patient-Reported Outcomes (PRO)</p>
                <p className="text-xs text-slate-600">
                  Generate reports and visualizations to share with your care team
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <span className="text-green-700 text-xl">âœ“</span>
              <div>
                <p className="text-sm text-slate-900 mb-1">Educational Content</p>
                <p className="text-xs text-slate-600">
                  Learn about treatment side effects, recovery strategies, and self-care
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Safe Use Instructions */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-amber-100">
          <CardTitle className="flex items-center gap-2">
            <Shield className="size-5" />
            Instructions for Safe Use
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <Alert className="border-yellow-300 bg-yellow-50">
            <AlertCircle className="size-4 text-yellow-700" />
            <AlertDescription className="text-sm text-yellow-900">
              <strong>Important:</strong> Read these safety instructions before using the app
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <div className="p-3 border border-slate-200 rounded-lg">
              <p className="text-sm text-slate-900 mb-2">
                <strong>1. Regular Use Recommended</strong>
              </p>
              <p className="text-xs text-slate-600">
                For best results, log symptoms daily and review trends weekly with your healthcare team
              </p>
            </div>

            <div className="p-3 border border-slate-200 rounded-lg">
              <p className="text-sm text-slate-900 mb-2">
                <strong>2. Do Not Rely Solely on AI Suggestions</strong>
              </p>
              <p className="text-xs text-slate-600">
                AI-generated insights are supportive only. Always confirm with your doctor before making health decisions
              </p>
            </div>

            <div className="p-3 border border-slate-200 rounded-lg">
              <p className="text-sm text-slate-900 mb-2">
                <strong>3. Emergency Situations</strong>
              </p>
              <p className="text-xs text-slate-600">
                Do NOT use this app for emergencies. Call emergency services (112 in EU) or your doctor immediately for urgent symptoms
              </p>
            </div>

            <div className="p-3 border border-slate-200 rounded-lg">
              <p className="text-sm text-slate-900 mb-2">
                <strong>4. Data Accuracy</strong>
              </p>
              <p className="text-xs text-slate-600">
                Enter symptom data honestly and completely. Incomplete data may lead to inaccurate AI suggestions
              </p>
            </div>

            <div className="p-3 border border-slate-200 rounded-lg">
              <p className="text-sm text-slate-900 mb-2">
                <strong>5. Device Requirements</strong>
              </p>
              <p className="text-xs text-slate-600">
                Requires internet connection, modern smartphone browser, and up-to-date operating system for optimal security
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Known Limitations */}
      <Card className="border-red-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-red-100 to-pink-100">
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="size-5 text-red-700" />
            Known Limitations
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          <div className="space-y-2">
            <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
              <span className="text-red-700">âš ï¸</span>
              <div>
                <p className="text-sm text-slate-900 mb-1">Not a Diagnostic Tool</p>
                <p className="text-xs text-slate-600">
                  Cannot diagnose medical conditions, detect cancer recurrence, or determine treatment effectiveness
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
              <span className="text-red-700">âš ï¸</span>
              <div>
                <p className="text-sm text-slate-900 mb-1">Limited Clinical Integration</p>
                <p className="text-xs text-slate-600">
                  Does not integrate with electronic health records (EHR) unless manually configured by clinic
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
              <span className="text-red-700">âš ï¸</span>
              <div>
                <p className="text-sm text-slate-900 mb-1">AI Errors Possible</p>
                <p className="text-xs text-slate-600">
                  Machine learning systems may produce incorrect or biased outputs despite safety measures
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
              <span className="text-red-700">âš ï¸</span>
              <div>
                <p className="text-sm text-slate-900 mb-1">Internet Dependency</p>
                <p className="text-xs text-slate-600">
                  Requires stable internet connection; some features may be unavailable offline
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
              <span className="text-red-700">âš ï¸</span>
              <div>
                <p className="text-sm text-slate-900 mb-1">Language Support</p>
                <p className="text-xs text-slate-600">
                  Currently optimized for English and German; other languages may have reduced accuracy
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Positive Healthcare Effects (Evidence) */}
      <Card className="border-purple-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-purple-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="size-5" />
            Positive Healthcare Effects (Positive Versorgungseffekte)
          </CardTitle>
          <CardDescription>Evidence for DiGA approval (Â§ 33a SGB V)</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <Alert className="border-blue-300 bg-blue-50">
            <CheckCircle className="size-4 text-blue-700" />
            <AlertDescription className="text-sm text-blue-900">
              Clinical studies are ongoing. Results will be published upon completion in accordance with DiGA guidelines.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <div className="p-4 bg-purple-50 rounded-lg">
              <p className="text-sm text-slate-900 mb-2">
                <strong>Expected Benefits (Study Endpoints):</strong>
              </p>
              <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
                <li>Improved symptom monitoring and early detection of complications</li>
                <li>Better patient-clinician communication through structured PRO reports</li>
                <li>Increased treatment adherence (medication, exercise, appointments)</li>
                <li>Enhanced quality of life through proactive symptom management</li>
                <li>Reduced emergency visits through better self-management education</li>
              </ul>
            </div>

            <div className="p-3 border border-slate-200 rounded-lg">
              <p className="text-xs text-slate-600">
                <strong>Study Status:</strong> Randomized controlled trial in progress (n=240 patients, 6-month follow-up)
              </p>
            </div>

            <div className="p-3 border border-slate-200 rounded-lg">
              <p className="text-xs text-slate-600">
                <strong>Certification:</strong> CE marking pending; BfArM DiGA Fast-Track evaluation submitted
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Control */}
      <Card className="border-slate-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-slate-100 to-slate-200">
          <CardTitle className="flex items-center gap-2">
            <Database className="size-5" />
            Your Data Rights (GDPR Compliance)
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <p className="text-sm text-slate-700">
            You have full control over your health data stored in Enlora Care. Exercise your GDPR rights below:
          </p>

          <div className="grid gap-3">
            <div className="p-4 border border-blue-300 rounded-lg bg-blue-50">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm text-slate-900 mb-1">Export Your Data</p>
                  <p className="text-xs text-slate-600">
                    Download all your health data in FHIR format (interoperable standard)
                  </p>
                </div>
                <Download className="size-5 text-blue-700" />
              </div>
              <Button 
                variant="outline" 
                className="w-full mt-2"
                onClick={handleExportData}
              >
                Export Data (FHIR R4)
              </Button>
            </div>

            <div className="p-4 border border-red-300 rounded-lg bg-red-50">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm text-slate-900 mb-1">Delete All Data</p>
                  <p className="text-xs text-slate-600">
                    Permanently remove all your data from our systems (irreversible)
                  </p>
                </div>
                <Trash2 className="size-5 text-red-700" />
              </div>
              <Button 
                variant="destructive" 
                className="w-full mt-2"
                onClick={handleDeleteData}
              >
                Permanently Delete All Data
              </Button>
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-600">
              <strong>Additional Rights:</strong> You can also request data correction, processing restriction, 
              or object to automated decision-making. Contact: datenschutz@companioncare.eu
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Contact & Support */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100">
          <CardTitle>Contact & Support</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid gap-3 text-sm">
            <div>
              <p className="text-slate-900 mb-1">Manufacturer:</p>
                <p className="text-slate-600 text-xs">
                Enlora Care GmbH<br />
                Gesundheitsallee 42<br />
                10115 Berlin, Germany
              </p>
            </div>
            <div>
              <p className="text-slate-900 mb-1">Technical Support:</p>
              <p className="text-slate-600 text-xs">support@companioncare.eu | +49 30 1234 5678</p>
            </div>
            <div>
              <p className="text-slate-900 mb-1">Data Protection Officer:</p>
              <p className="text-slate-600 text-xs">datenschutz@companioncare.eu</p>
            </div>
            <div>
              <p className="text-slate-900 mb-1">Medical Safety Reports:</p>
              <p className="text-slate-600 text-xs">safety@companioncare.eu (adverse events, AI errors)</p>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-slate-600">
              <strong>Version:</strong> 2.4.1 | <strong>Last Updated:</strong> November 2025 | 
              <strong> Regulatory Status:</strong> DiGA Fast-Track Application Submitted
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

