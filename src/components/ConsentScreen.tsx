import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';
import { Shield, Bot, Database, AlertTriangle, ExternalLink, FileText } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { toast } from 'sonner';
import api from '../services/api';

interface ConsentScreenProps {
  onComplete: () => void;
}

export function ConsentScreen({ onComplete }: ConsentScreenProps) {
  const [aiConsent, setAiConsent] = useState(false);
  const [healthDataConsent, setHealthDataConsent] = useState(false);
  const [acknowledgeRisks, setAcknowledgeRisks] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const allConsentsGiven = aiConsent && healthDataConsent && acknowledgeRisks;

  const handleContinue = async () => {
    if (!allConsentsGiven || isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      await api.saveConsent(aiConsent, healthDataConsent, acknowledgeRisks);
      toast.success('Consents saved. You can continue to onboarding.');
      onComplete();
    } catch (err: any) {
      const message = err?.message ? String(err.message) : 'Unexpected error while saving consents.';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-blue-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl border-blue-300">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-t-lg">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="size-8 text-blue-700" />
            <CardTitle className="text-2xl">Your Consent & Data Protection</CardTitle>
          </div>
          <CardDescription>
            Please review and accept the following before using Enlora Care
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          {/* EU AI Act Warning */}
          <Alert className="border-purple-300 bg-purple-50">
            <Bot className="size-4 text-purple-700" />
            <AlertDescription className="text-purple-900 text-sm">
              <strong>Important:</strong> This app uses AI (Artificial Intelligence) to provide personalized health insights. 
              AI may make errors and does not replace your doctor's advice.
            </AlertDescription>
          </Alert>

          {/* Consent Checkboxes */}
          <div className="space-y-6">
            {/* AI Consent */}
            <div className="p-4 border border-blue-300 rounded-lg bg-blue-50 space-y-3">
              <div className="flex items-start gap-3">
                <Bot className="size-5 text-blue-700 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <Label className="text-sm text-slate-900 mb-2 block">
                    AI-Generated Insights (Required)
                  </Label>
                  <p className="text-xs text-slate-600 mb-3">
                    By continuing, you acknowledge that this app uses AI to generate personalized recommendations. 
                    AI suggestions may contain errors and do not replace professional medical advice. You should 
                    always consult your doctor for medical decisions.
                  </p>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="ai-consent" 
                      checked={aiConsent} 
                      onCheckedChange={(checked) => setAiConsent(checked as boolean)}
                    />
                    <Label 
                      htmlFor="ai-consent" 
                      className="text-sm cursor-pointer"
                    >
                      I understand and accept AI-generated content
                    </Label>
                  </div>
                </div>
              </div>
            </div>

            {/* Health Data Processing */}
            <div className="p-4 border border-green-300 rounded-lg bg-green-50 space-y-3">
              <div className="flex items-start gap-3">
                <Database className="size-5 text-green-700 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <Label className="text-sm text-slate-900 mb-2 block">
                    Processing Special Category Health Data (Required)
                  </Label>
                  <p className="text-xs text-slate-600 mb-3">
                    We will process your health information (symptoms, fatigue, medical history) as required 
                    for app functionality. Your data is encrypted, stored securely in the EU, and processed 
                    in accordance with GDPR and German data protection law (BDSG).
                  </p>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="health-data-consent" 
                      checked={healthDataConsent} 
                      onCheckedChange={(checked) => setHealthDataConsent(checked as boolean)}
                    />
                    <Label 
                      htmlFor="health-data-consent" 
                      className="text-sm cursor-pointer"
                    >
                      I consent to processing my health data
                    </Label>
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Acknowledgment */}
            <div className="p-4 border border-red-300 rounded-lg bg-red-50 space-y-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="size-5 text-red-700 mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <Label className="text-sm text-slate-900 mb-2 block">
                    Safety & Limitations (Required)
                  </Label>
                  <p className="text-xs text-slate-600 mb-3">
                    I understand that Enlora Care is a supportive digital health tool and NOT a medical device. 
                    It cannot diagnose conditions, prescribe treatments, or handle emergencies. I will contact 
                    my doctor for all medical decisions and urgent concerns.
                  </p>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="risk-acknowledge" 
                      checked={acknowledgeRisks} 
                      onCheckedChange={(checked) => setAcknowledgeRisks(checked as boolean)}
                    />
                    <Label 
                      htmlFor="risk-acknowledge" 
                      className="text-sm cursor-pointer"
                    >
                      I acknowledge the limitations and risks
                    </Label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Legal Links */}
          <div className="flex flex-wrap gap-3 text-xs justify-center">
            <Dialog>
              <DialogTrigger asChild>
                <button className="flex items-center gap-1 text-blue-600 hover:underline">
                  Privacy Policy <ExternalLink className="size-3" />
                </button>
              </DialogTrigger>
                  <DialogContent className="max-w-3xl max-h-[80vh]" aria-describedby="privacy-policy-description">
                <DialogHeader>
                  <DialogTitle>Privacy Policy</DialogTitle>
                  <DialogDescription id="privacy-policy-description">Enlora Care GmbH - GDPR Compliant Privacy Policy</DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-[60vh] pr-4">
                  <div className="space-y-4 text-sm">
                    <section>
                      <h3 className="text-slate-900 mb-2">1. Data Controller</h3>
                      <p className="text-slate-600">
                        Enlora Care GmbH<br />
                        Gesundheitsallee 42<br />
                        10115 Berlin, Germany<br />
                        Email: datenschutz@companioncare.eu<br />
                        Phone: +49 30 1234 5678
                      </p>
                    </section>
                    
                    <section>
                      <h3 className="text-slate-900 mb-2">2. Data We Collect</h3>
                      <p className="text-slate-600 mb-2">We collect and process the following personal data:</p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li><strong>Account Information:</strong> Name, email address, date of birth</li>
                        <li><strong>Health Data (Special Category):</strong> Symptom logs, fatigue scores, pain levels, urination/bowel tracking, medication adherence, mood tracking</li>
                        <li><strong>Usage Data:</strong> App interactions, feature usage, technical logs</li>
                        <li><strong>Appointment Data:</strong> Radiation session schedules, telehealth bookings, transport reservations</li>
                        <li><strong>Nutrition Data:</strong> Meal preferences, dietary restrictions, hydration logs</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">3. Legal Basis for Processing (GDPR Article 6 & 9)</h3>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li><strong>Consent (Art. 6(1)(a) & 9(2)(a)):</strong> You provide explicit consent for processing health data</li>
                        <li><strong>Contract Performance (Art. 6(1)(b)):</strong> Processing necessary to provide app services</li>
                        <li><strong>Legal Obligation (Art. 6(1)(c)):</strong> Compliance with medical device regulations</li>
                        <li><strong>Vital Interests (Art. 6(1)(d)):</strong> Emergency symptom alerts to healthcare providers</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">4. How We Use Your Data</h3>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>Provide personalized health recommendations via AI</li>
                        <li>Track your treatment progress and symptom patterns</li>
                        <li>Enable communication with your healthcare team</li>
                        <li>Generate Patient-Reported Outcome (PRO) reports</li>
                        <li>Send medication and appointment reminders</li>
                        <li>Improve app functionality and user experience</li>
                        <li>Conduct anonymized research (with separate consent)</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">5. Data Sharing & Recipients</h3>
                      <p className="text-slate-600 mb-2">We share your data only when necessary:</p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li><strong>Your Healthcare Provider:</strong> PRO data shared only with your explicit consent</li>
                        <li><strong>EU Cloud Servers:</strong> AWS Frankfurt (encrypted storage, GDPR-compliant)</li>
                        <li><strong>No Third-Party Marketing:</strong> We never sell your data to advertisers</li>
                        <li><strong>Research Partners:</strong> Only anonymized, aggregated data (requires separate opt-in)</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">6. Data Security</h3>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>Encryption in transit: TLS 1.3</li>
                        <li>Encryption at rest: AES-256</li>
                        <li>Servers located in EU (Frankfurt, Germany)</li>
                        <li>Regular security audits and penetration testing</li>
                        <li>Access controls and two-factor authentication</li>
                        <li>ISO 27001 certified infrastructure</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">7. Data Retention</h3>
                      <p className="text-slate-600">
                        Your data is retained as long as your account is active. After account deletion, 
                        data is automatically erased within 90 days. Medical reports required for legal compliance 
                        may be retained for 10 years in anonymized form.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">8. Your Rights (GDPR)</h3>
                      <p className="text-slate-600 mb-2">You have the following rights:</p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li><strong>Right to Access (Art. 15):</strong> Request a copy of your data</li>
                        <li><strong>Right to Rectification (Art. 16):</strong> Correct inaccurate data</li>
                        <li><strong>Right to Erasure (Art. 17):</strong> Delete your account and all data</li>
                        <li><strong>Right to Restrict Processing (Art. 18):</strong> Limit how we use your data</li>
                        <li><strong>Right to Data Portability (Art. 20):</strong> Export data in FHIR format</li>
                        <li><strong>Right to Object (Art. 21):</strong> Object to automated decision-making</li>
                        <li><strong>Right to Withdraw Consent:</strong> Anytime, without affecting lawfulness of prior processing</li>
                      </ul>
                      <p className="text-slate-600 mt-2">
                        To exercise these rights, contact: <strong>datenschutz@companioncare.eu</strong>
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">9. Cookies & Tracking</h3>
                      <p className="text-slate-600">
                        We use only essential cookies for app functionality (authentication, session management). 
                        No third-party advertising or tracking cookies are used. Analytics are anonymized and 
                        can be disabled in Settings.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">10. Children's Privacy</h3>
                      <p className="text-slate-600">
                        This app is intended for adults (18+). We do not knowingly collect data from minors.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">11. International Transfers</h3>
                      <p className="text-slate-600">
                        All data is stored within the European Union. No data transfers to third countries occur.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">12. Complaints</h3>
                      <p className="text-slate-600">
                        If you have concerns about our data practices, you have the right to lodge a complaint with:<br />
                        <strong>Berliner Beauftragte fÃ¼r Datenschutz und Informationsfreiheit</strong><br />
                        FriedrichstraÃŸe 219<br />
                        10969 Berlin, Germany<br />
                        Website: www.datenschutz-berlin.de
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">13. Updates to This Policy</h3>
                      <p className="text-slate-600">
                        We may update this policy to reflect legal changes or new features. You will be notified 
                        via email and in-app notification 30 days before material changes take effect.
                      </p>
                      <p className="text-slate-600 mt-2">
                        <strong>Last Updated:</strong> November 23, 2025<br />
                        <strong>Version:</strong> 2.4
                      </p>
                    </section>
                  </div>
                </ScrollArea>
                <Button className="w-full" onClick={(e) => (e.target as HTMLElement).closest('[role="dialog"]')?.querySelector('button[aria-label="Close"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))}>
                  Close
                </Button>
              </DialogContent>
            </Dialog>
            
            <span className="text-slate-400">â€¢</span>
            
            <Dialog>
              <DialogTrigger asChild>
                <button className="flex items-center gap-1 text-blue-600 hover:underline">
                  Terms of Use <ExternalLink className="size-3" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[80vh]">
                <DialogHeader>
                  <DialogTitle>Terms of Use</DialogTitle>
                  <DialogDescription>Enlora Care App User Agreement</DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-[60vh] pr-4">
                  <div className="space-y-4 text-sm">
                    <section>
                      <h3 className="text-slate-900 mb-2">1. Acceptance of Terms</h3>
                      <p className="text-slate-600">
                        By accessing and using the Enlora Care application ("App"), you agree to be bound by these 
                        Terms of Use. If you do not agree, please do not use the App.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">2. Intended Use</h3>
                      <p className="text-slate-600 mt-2">
                        <strong>Contact:</strong> datenschutz@companioncare.eu
                      </p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>Help track prostate cancer treatment symptoms and side effects</li>
                        <li>Provide educational content about prostate health</li>
                        <li>Facilitate communication with your healthcare team</li>
                        <li>Support medication adherence and appointment scheduling</li>
                      </ul>
                      <p className="text-slate-600 mt-2">
                        <strong className="text-red-700">The App is NOT:</strong>
                      </p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>A medical device for diagnosis or treatment</li>
                        <li>A replacement for professional medical advice</li>
                        <li>An emergency response system</li>
                        <li>A prescription or treatment decision tool</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">3. Medical Disclaimer</h3>
                      <p className="text-slate-600">
                        <strong className="text-red-700">âš ï¸ IMPORTANT:</strong> The information and suggestions provided by this App, 
                        including AI-generated content, are for informational purposes only. They do not constitute 
                        medical advice, diagnosis, or treatment. Always seek the advice of your physician or qualified 
                        healthcare provider with any questions regarding a medical condition. Never disregard professional 
                        medical advice or delay seeking it because of something you read in this App.
                      </p>
                      <p className="text-slate-600 mt-2">
                        <strong>In case of emergency, call 112 (EU) or your local emergency number immediately.</strong>
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">4. Eligibility</h3>
                      <p className="text-slate-600">
                        You must be at least 18 years old to use this App. By using the App, you represent that you 
                        meet this age requirement and have the legal capacity to enter into this agreement.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">5. User Responsibilities</h3>
                      <p className="text-slate-600 mb-2">You agree to:</p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>Provide accurate and complete health information</li>
                        <li>Keep your account credentials secure and confidential</li>
                        <li>Use the App only for lawful purposes</li>
                        <li>Not attempt to reverse-engineer or hack the App</li>
                        <li>Not share false or misleading health information</li>
                        <li>Immediately report any security breaches or unauthorized access</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">6. AI-Generated Content</h3>
                      <p className="text-slate-600">
                        This App uses Artificial Intelligence (AI) to provide personalized recommendations. You acknowledge that:
                      </p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>AI outputs may contain errors or inaccuracies</li>
                        <li>AI cannot replace human medical judgment</li>
                        <li>You will verify important information with your healthcare provider</li>
                        <li>You can report incorrect or harmful AI outputs for review</li>
                        <li>The App complies with EU AI Act requirements for high-risk AI systems</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">7. Limitation of Liability</h3>
                      <p className="text-slate-600">
                        To the maximum extent permitted by law, Enlora Care GmbH and its affiliates shall not be 
                        liable for any indirect, incidental, special, consequential, or punitive damages, including 
                        but not limited to loss of health, medical complications, or treatment delays arising from 
                        your use of the App. Your sole remedy for dissatisfaction with the App is to stop using it.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">8. No Warranty</h3>
                      <p className="text-slate-600">
                        The App is provided "AS IS" and "AS AVAILABLE" without warranties of any kind, either express 
                        or implied. We do not guarantee that the App will be error-free, uninterrupted, secure, or 
                        free from viruses or other harmful components.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">9. Intellectual Property</h3>
                      <p className="text-slate-600">
                        All content, features, and functionality of the App are owned by Enlora Care GmbH and are 
                        protected by copyright, trademark, and other intellectual property laws. You may not copy, 
                        modify, distribute, or create derivative works without our written permission.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">10. Account Termination</h3>
                      <p className="text-slate-600">
                        We reserve the right to suspend or terminate your account if you violate these Terms or engage 
                        in fraudulent, abusive, or illegal activity. You may delete your account at any time from Settings.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">11. Changes to Terms</h3>
                      <p className="text-slate-600">
                        We may update these Terms from time to time. Material changes will be communicated via email 
                        or in-app notification 30 days before taking effect. Continued use of the App after changes 
                        constitutes acceptance of the updated Terms.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">12. Governing Law</h3>
                      <p className="text-slate-600">
                        These Terms are governed by the laws of Germany. Any disputes shall be resolved in the courts 
                        of Berlin, Germany.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">13. Contact</h3>
                      <p className="text-slate-600">
                        For questions about these Terms, contact:<br />
                        <strong>Enlora Care GmbH</strong><br />
                        Gesundheitsallee 42, 10115 Berlin, Germany<br />
                        Email: legal@companioncare.eu<br />
                        Phone: +49 30 1234 5678
                      </p>
                    </section>

                    <p className="text-slate-600 pt-4 border-t">
                      <strong>Effective Date:</strong> November 23, 2025<br />
                      <strong>Version:</strong> 2.4
                    </p>
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
            
            <span className="text-slate-400">â€¢</span>
            
            <Dialog>
              <DialogTrigger asChild>
                <button className="flex items-center gap-1 text-blue-600 hover:underline">
                  AI Transparency <ExternalLink className="size-3" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[80vh]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Bot className="size-5 text-purple-600" />
                    AI Transparency Information
                  </DialogTitle>
                  <DialogDescription>EU AI Act Compliance - High-Risk AI System</DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-[60vh] pr-4">
                  <div className="space-y-4 text-sm">
                    <section className="p-3 bg-purple-50 border border-purple-300 rounded-lg">
                      <p className="text-purple-900">
                        <strong>âš ï¸ This app uses Artificial Intelligence (AI)</strong> classified as a 
                        <strong> High-Risk AI System</strong> under EU AI Act Article 6(1) because it impacts health and safety.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">What AI Does in Enlora Care</h3>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>Analyzes symptom patterns to identify trends</li>
                        <li>Generates personalized nutrition and exercise recommendations</li>
                        <li>Predicts potential side effects based on treatment phase</li>
                        <li>Creates visual PRO (Patient-Reported Outcome) analytics</li>
                        <li>Suggests optimal times for medication reminders</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">How AI Makes Decisions</h3>
                      <p className="text-slate-600 mb-2">The AI system processes:</p>
                      <ol className="list-decimal list-inside text-slate-600 space-y-1">
                        <li>Your daily symptom logs (pain, urination, bowel, fatigue)</li>
                        <li>Medication adherence data</li>
                        <li>Nutrition and hydration tracking</li>
                        <li>Treatment schedule and appointment history</li>
                        <li>Patterns from anonymized data of similar patients (GDPR-compliant)</li>
                        <li>Clinical guidelines from prostate cancer care protocols</li>
                      </ol>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">AI Limitations & Risks</h3>
                      <p className="text-slate-600 mb-2"><strong className="text-red-700">Important:</strong> AI has limitations:</p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li><strong>Cannot diagnose:</strong> Only a doctor can diagnose medical conditions</li>
                        <li><strong>May be inaccurate:</strong> Recommendations are probabilistic, not guaranteed</li>
                        <li><strong>Incomplete context:</strong> AI doesn't know your full medical history unless you enter it</li>
                        <li><strong>Bias possible:</strong> Training data may not represent all patient populations equally</li>
                        <li><strong>Technical errors:</strong> Software bugs or data quality issues can affect output</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">Human Oversight (EU AI Act Article 14)</h3>
                      <p className="text-slate-600 mb-2">Every AI output includes:</p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>Clear labeling as "AI-generated content"</li>
                        <li>Option to "Contact Your Clinician" for human review</li>
                        <li>Ability to report incorrect or harmful AI suggestions</li>
                        <li>Access to medical professionals who can override AI recommendations</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">Your Rights Regarding AI</h3>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li><strong>Right to Explanation:</strong> Click "Why am I seeing this?" on any AI suggestion</li>
                        <li><strong>Right to Object (GDPR Art. 21):</strong> Disable AI features and use manual tracking only</li>
                        <li><strong>Right to Human Review:</strong> Request healthcare team to review AI outputs</li>
                        <li><strong>Right to Correct Data:</strong> Update inputs if AI uses incorrect information</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">AI System Specifications</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-2 bg-slate-50 rounded">
                          <p className="text-xs text-slate-500">Model Type</p>
                          <p className="text-slate-900">Clinical NLP</p>
                        </div>
                        <div className="p-2 bg-slate-50 rounded">
                          <p className="text-xs text-slate-500">Version</p>
                          <p className="text-slate-900">v2.4.1</p>
                        </div>
                        <div className="p-2 bg-slate-50 rounded">
                          <p className="text-xs text-slate-500">Last Updated</p>
                          <p className="text-slate-900">Nov 2025</p>
                        </div>
                        <div className="p-2 bg-slate-50 rounded">
                          <p className="text-xs text-slate-500">Risk Class</p>
                          <p className="text-slate-900">High-Risk AI</p>
                        </div>
                      </div>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">Reporting AI Concerns</h3>
                      <p className="text-slate-600">
                        If you believe the AI has made an error or provided harmful suggestions:<br />
                        <strong>Email:</strong> safety@companioncare.eu<br />
                        <strong>Phone:</strong> +49 30 1234 5678<br />
                        Or use the "Report Concern" button in the app.
                      </p>
                    </section>

                    <p className="text-slate-600 pt-4 border-t">
                      <strong>Compliance:</strong> EU AI Act Articles 6, 13, 14, 52 | GDPR Articles 13-22<br />
                      <strong>Documentation Version:</strong> 2.4 | November 2025
                    </p>
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
            
            <span className="text-slate-400">â€¢</span>
            
            <Dialog>
              <DialogTrigger asChild>
                <button className="flex items-center gap-1 text-blue-600 hover:underline">
                  DiGA Information <ExternalLink className="size-3" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[80vh]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <FileText className="size-5 text-green-600" />
                    DiGA Information
                  </DialogTitle>
                  <DialogDescription>Digitale Gesundheitsanwendung (Digital Health Application)</DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-[60vh] pr-4">
                  <div className="space-y-4 text-sm">
                    <section className="p-3 bg-green-50 border border-green-300 rounded-lg">
                      <p className="text-green-900">
                        <strong>Enlora Care</strong> is designed as a <strong>Digitale Gesundheitsanwendung (DiGA)</strong> 
                        in accordance with Â§ 33a SGB V (German Social Code, Book V) for reimbursement by statutory health insurance.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">Purpose & Intended Use (Zweckbestimmung)</h3>
                      <p className="text-slate-600 mt-2">
                        <strong>Medical Safety:</strong> safety@companioncare.eu<br />
                        <strong>Data Protection:</strong> datenschutz@companioncare.eu<br />
                      </p>
                      <p className="text-slate-600 mb-2"><strong>Target Users:</strong></p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>Adults (18+) with diagnosed prostate cancer</li>
                        <li>Patients undergoing radiation therapy</li>
                        <li>Patients in post-treatment monitoring phase</li>
                      </ul>
                      <p className="text-slate-600 mb-2 mt-3"><strong>Main Functions:</strong></p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>Daily symptom tracking (PRO - Patient-Reported Outcomes)</li>
                        <li>Medication adherence monitoring</li>
                        <li>Appointment and transport management</li>
                        <li>Prostate-specific nutrition guidance</li>
                        <li>Pelvic floor exercise coaching</li>
                        <li>Emotional support resources</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">Positive Healthcare Effects (Positive Versorgungseffekte)</h3>
                      <p className="text-slate-600 mb-2">
                        As required by Â§ 139e SGB V, DiGAs must demonstrate positive healthcare effects. Enlora Care aims to provide:
                      </p>
                      <p className="text-slate-600 mb-2"><strong>Medical Benefit:</strong></p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>Early detection of treatment complications through systematic symptom monitoring</li>
                        <li>Improved patient-clinician communication via structured PRO reports</li>
                        <li>Better symptom management and quality of life</li>
                      </ul>
                      <p className="text-slate-600 mb-2 mt-3"><strong>Patient-Relevant Process Improvements:</strong></p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>Increased treatment adherence (medication, appointments, exercises)</li>
                        <li>Reduced emergency visits through proactive symptom management</li>
                        <li>Enhanced patient empowerment and self-management skills</li>
                        <li>Facilitated coordination between multidisciplinary care providers</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">Clinical Evidence Status</h3>
                      <p className="text-slate-600">
                        <strong>Study Type:</strong> Randomized Controlled Trial (RCT)<br />
                        <strong>Sample Size:</strong> 240 prostate cancer patients<br />
                        <strong>Duration:</strong> 6-month follow-up<br />
                        <strong>Primary Endpoint:</strong> Quality of life (EORTC QLQ-PR25 score change)<br />
                        <strong>Secondary Endpoints:</strong> Symptom burden, treatment adherence, healthcare utilization<br />
                        <strong>Status:</strong> Patient recruitment ongoing (expected completion Q2 2026)
                      </p>
                      <p className="text-slate-600 mt-2">
                        Results will be submitted to <strong>BfArM (Bundesinstitut fÃ¼r Arzneimittel und Medizinprodukte)</strong> 
                        for DiGA directory listing upon study completion.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">Regulatory Status</h3>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li><strong>CE Marking:</strong> Application submitted (MDR Class IIa medical device)</li>
                        <li><strong>DiGA Fast-Track:</strong> Provisional listing application with BfArM pending</li>
                        <li><strong>Data Protection:</strong> GDPR-compliant, audited by external DPO</li>
                        <li><strong>IT Security:</strong> ISO 27001 certified infrastructure</li>
                        <li><strong>Accessibility:</strong> WCAG 2.1 Level AA compliance in progress</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">Safety Information (Sicherheitshinweise)</h3>
                      <p className="text-slate-600 mb-2"><strong className="text-red-700">âš ï¸ Important Safety Warnings:</strong></p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>This app is <strong>NOT</strong> a medical device for diagnosis or treatment decisions</li>
                        <li>Do <strong>NOT</strong> use for medical emergencies (call 112 immediately)</li>
                        <li>AI suggestions may be incorrect - always consult your doctor</li>
                        <li>Does not replace regular medical check-ups and examinations</li>
                        <li>Not suitable for patients with severe cognitive impairment</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">Contraindications & Limitations</h3>
                      <p className="text-slate-600 mb-2"><strong>Not intended for:</strong></p>
                      <ul className="list-disc list-inside text-slate-600 space-y-1">
                        <li>Patients under 18 years old</li>
                        <li>Patients without smartphone access or digital literacy</li>
                        <li>Emergency symptom management</li>
                        <li>Diagnosis of cancer recurrence or progression</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">Manufacturer Information</h3>
                      <p className="text-slate-600">
                        <strong>Name:</strong> Enlora Care GmbH<br />
                        <strong>Address:</strong> Gesundheitsallee 42, 10115 Berlin, Germany<br />
                        <strong>Managing Director:</strong> Dr. med. Anna MÃ¼ller<br />
                        <strong>Commercial Register:</strong> HRB 123456 B (Amtsgericht Charlottenburg)<br />
                        <strong>VAT ID:</strong> DE123456789<br />
                        <strong>Contact:</strong> info@companioncare.eu | +49 30 1234 5678
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">How to Get Enlora Care (DiGA Prescription)</h3>
                      <p className="text-slate-600 mb-2">Once listed in the DiGA directory:</p>
                      <ol className="list-decimal list-inside text-slate-600 space-y-1">
                        <li>Ask your doctor for a DiGA prescription (Muster 16)</li>
                        <li>Submit to your health insurance (GKV)</li>
                        <li>Receive activation code from insurer</li>
                        <li>Download Enlora Care and enter code</li>
                        <li>Costs fully covered by statutory health insurance</li>
                      </ol>
                      <p className="text-slate-600 mt-2">
                        <strong>Alternative:</strong> Some insurers allow direct online application via their portal.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-slate-900 mb-2">Support & Adverse Event Reporting</h3>
                      <p className="text-slate-600">
                        <strong>Technical Support:</strong> support@companioncare.eu<br />
                        <strong>Medical Safety:</strong> safety@companioncare.eu<br />
                        <strong>Data Protection:</strong> datenschutz@companioncare.eu<br />
                        <strong>Phone:</strong> +49 30 1234 5678 (Mon-Fri, 9:00-17:00 CET)
                      </p>
                      <p className="text-slate-600 mt-2">
                        Please report any suspected malfunction, software errors, or adverse health events immediately.
                      </p>
                    </section>

                    <p className="text-slate-600 pt-4 border-t">
                      <strong>DiGA Information Version:</strong> 2.4<br />
                      <strong>Last Updated:</strong> November 23, 2025<br />
                      <strong>Regulatory Framework:</strong> Â§ 33a SGB V, Â§ 139e SGB V, DiGAV (DiGA-Verordnung)
                    </p>
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => window.history.back()}
            >
              Decline
            </Button>
            <Button
              className={`flex-1 ${allConsentsGiven ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-300'}`}
              disabled={!allConsentsGiven || isSaving}
              onClick={handleContinue}
            >
              {isSaving ? 'Savingâ€¦' : 'Accept & Continue'}
            </Button>
          </div>

          <p className="text-xs text-center text-slate-500 pt-2">
            By clicking "Accept & Continue", you agree to our data processing practices as described. 
            You can withdraw consent and delete your data anytime in Settings.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
