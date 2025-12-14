import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Bot, Shield, AlertTriangle, Users, Database, GitBranch } from 'lucide-react';
import { Badge } from './ui/badge';

export function AITransparencyPage() {
  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <div className="pt-6 p-6 bg-gradient-to-r from-purple-100 via-blue-100 to-purple-100 rounded-2xl border border-purple-300 shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <Bot className="size-8 text-purple-700" />
          <h1 className="text-slate-900">AI Transparency & Explainability</h1>
        </div>
        <p className="text-slate-600">Understanding how AI works in your Enlora Care app</p>
      </div>

      {/* What AI Does */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-purple-100">
          <CardTitle className="flex items-center gap-2">
            <Bot className="size-5" />
            What AI Does in This App
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <span className="text-blue-700">✓</span>
            <div>
              <p className="text-sm text-slate-900 mb-1">Personalized Recommendations</p>
              <p className="text-xs text-slate-600">
                Analyzes your symptom patterns, fatigue scores, and nutrition preferences to suggest personalized care tips
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <span className="text-blue-700">✓</span>
            <div>
              <p className="text-sm text-slate-900 mb-1">Symptom Pattern Recognition</p>
              <p className="text-xs text-slate-600">
                Identifies trends in your health data to help you and your care team monitor progress
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <span className="text-blue-700">✓</span>
            <div>
              <p className="text-sm text-slate-900 mb-1">Supportive Insights</p>
              <p className="text-xs text-slate-600">
                Provides educational content and wellness suggestions based on clinical guidelines
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <span className="text-blue-700">✓</span>
            <div>
              <p className="text-sm text-slate-900 mb-1">PRO Analytics</p>
              <p className="text-xs text-slate-600">
                Generates visual reports of Patient-Reported Outcomes for you and your healthcare team
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* What AI Does NOT Do */}
      <Card className="border-amber-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-amber-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="size-5 text-amber-700" />
            What AI Does NOT Do
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
            <span className="text-amber-700">✗</span>
            <div>
              <p className="text-sm text-slate-900 mb-1">No Medical Diagnosis</p>
              <p className="text-xs text-slate-600">
                AI cannot diagnose diseases or medical conditions. Only qualified healthcare professionals can diagnose.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
            <span className="text-amber-700">✗</span>
            <div>
              <p className="text-sm text-slate-900 mb-1">No Treatment Decisions</p>
              <p className="text-xs text-slate-600">
                AI does not prescribe treatments or replace your doctor's treatment plan. Always follow your care team's advice.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
            <span className="text-amber-700">✗</span>
            <div>
              <p className="text-sm text-slate-900 mb-1">No Emergency Response</p>
              <p className="text-xs text-slate-600">
                AI cannot handle medical emergencies. For urgent concerns, contact your doctor or emergency services immediately.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
            <span className="text-amber-700">✗</span>
            <div>
              <p className="text-sm text-slate-900 mb-1">No Guarantee of Accuracy</p>
              <p className="text-xs text-slate-600">
                AI suggestions may contain errors or be incomplete. Always verify important information with your healthcare team.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risks & Limitations */}
      <Card className="border-red-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-red-100 to-pink-100">
          <CardTitle className="flex items-center gap-2">
            <Shield className="size-5 text-red-700" />
            Risks & Limitations
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="p-4 bg-red-50 border border-red-300 rounded-lg">
            <p className="text-sm text-red-900 mb-3">
              <strong>⚠️ Important Safety Information</strong>
            </p>
            <ul className="text-xs text-red-800 space-y-2 list-disc list-inside">
              <li>AI recommendations are based on patterns and may not apply to your specific situation</li>
              <li>The system cannot access your complete medical history unless manually entered</li>
              <li>Rare or unusual symptoms may not be recognized accurately</li>
              <li>Language interpretation may be imperfect, especially for complex medical terms</li>
              <li>Technical errors or data issues may affect AI output quality</li>
            </ul>
          </div>

          <div>
            <p className="text-sm text-slate-900 mb-2">When to Contact Your Doctor Instead:</p>
            <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
              <li>Severe or worsening symptoms</li>
              <li>New symptoms that concern you</li>
              <li>Questions about your treatment plan</li>
              <li>Before making significant health decisions</li>
              <li>If AI suggestions seem incorrect or unhelpful</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Human Oversight */}
      <Card className="border-green-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5 text-green-700" />
            Human Oversight & Safety
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-slate-900 mb-2">
              <strong>Clinical Oversight:</strong>
            </p>
            <p className="text-xs text-slate-600">
              This app is designed to support—not replace—the care provided by your healthcare team. 
              All AI algorithms are developed following clinical guidelines and reviewed by medical professionals.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-slate-900">Safety Mechanisms:</p>
            <ul className="text-xs text-slate-600 space-y-1">
              <li className="flex items-start gap-2">
                <span className="text-green-600">•</span>
                <span>AI outputs are filtered against safety rules before display</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">•</span>
                <span>High-risk suggestions trigger additional review prompts</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">•</span>
                <span>Users can report incorrect or concerning AI outputs</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600">•</span>
                <span>Healthcare providers can review all AI-generated insights</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Data Sources */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100">
          <CardTitle className="flex items-center gap-2">
            <Database className="size-5 text-blue-700" />
            Data Sources Used by AI
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid gap-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-slate-900 mb-1">Your Input Data:</p>
              <p className="text-xs text-slate-600">
                Daily fatigue scores, symptom logs, nutrition diary, mood tracking, medication adherence
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-slate-900 mb-1">Clinical Guidelines:</p>
              <p className="text-xs text-slate-600">
                Evidence-based prostate cancer care protocols, nutrition recommendations, exercise guidelines
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-slate-900 mb-1">Anonymized Patterns:</p>
              <p className="text-xs text-slate-600">
                De-identified aggregate data from similar patient journeys (with consent, GDPR-compliant)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Version Info */}
      <Card className="border-slate-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-slate-100 to-slate-200">
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="size-5 text-slate-700" />
            AI System Information
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-600 text-xs mb-1">AI Module Version</p>
              <Badge variant="outline">v2.4.1</Badge>
            </div>
            <div>
              <p className="text-slate-600 text-xs mb-1">Last Updated</p>
              <Badge variant="outline">Nov 2025</Badge>
            </div>
            <div>
              <p className="text-slate-600 text-xs mb-1">Model Type</p>
              <Badge variant="outline">Clinical NLP</Badge>
            </div>
            <div>
              <p className="text-slate-600 text-xs mb-1">Risk Classification</p>
              <Badge className="bg-yellow-500">High-Risk AI</Badge>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-600">
              <strong>EU AI Act Classification:</strong> This system is classified as a high-risk AI system under 
              EU AI Act Article 6(1) as it impacts health and safety. It complies with transparency, 
              accuracy, and human oversight requirements under Articles 13-14.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
