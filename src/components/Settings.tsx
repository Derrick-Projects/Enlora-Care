import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Globe, Users, Database, Shield, Trash2, FileText, Bell, User, Bot, ChevronRight, LogOut } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { useState } from 'react';
import type { Page } from '../App';

interface SettingsProps {
  userName: string;
  userEmail: string;
  onNavigate: (page: Page) => void;
  onLogout?: () => void;
}

export function Settings({ userName, userEmail, onNavigate, onLogout }: SettingsProps) {
  const [language, setLanguage] = useState('en');

  const handleDownloadData = () => {
    alert('Downloading your data...\n\nYour complete health records, symptom logs, and appointment history will be exported as a ZIP file.');
  };

  const handleInviteCaregiver = () => {
    alert('Invite Caregiver:\n\nYou can send an invitation email to your caregiver. They will receive instructions to create an account and link to yours.');
  };

  const handlePrivacySettings = () => {
    alert('Privacy Settings:\n\nYou can control who sees your data, manage consent preferences, and review data access logs.');
  };

  const handleViewPolicy = (type: string) => {
    alert(`Opening ${type}...\n\nIn a production app, this would open the full legal document.`);
  };

  const handleDeleteAccount = () => {
    const confirmed = confirm('âš ï¸ WARNING: Delete Account?\n\nThis will permanently delete:\nâ€¢ All health records\nâ€¢ Symptom history\nâ€¢ Appointments\nâ€¢ Messages\nâ€¢ Account settings\n\nThis action CANNOT be undone!\n\nAre you absolutely sure?');
    if (confirmed) {
      alert('Account deletion initiated. You will receive a confirmation email with a final verification link.');
    }
  };

  const handleLanguageChange = (value: string) => {
    setLanguage(value);
    alert(`Language changed to ${value}. The app will reload with the new language.`);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 pt-6">
      <div className="p-6 bg-gradient-to-r from-blue-100 via-yellow-100 to-blue-100 rounded-2xl border border-blue-300 shadow-lg">
        <h1 className="text-slate-900">Settings</h1>
        <p className="text-slate-600">Manage your account and preferences</p>
      </div>

      {/* User Profile */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <User className="size-5" />
            Account Information
          </CardTitle>
          <CardDescription>Your profile details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg">
            <div className="size-16 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-2xl text-white font-bold">
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-slate-900 mb-1">{userName}</p>
              <p className="text-sm text-slate-600">{userEmail}</p>
            </div>
          </div>
          <Button variant="outline" className="w-full">
            Edit Profile
          </Button>
        </CardContent>
      </Card>

      {/* Language Settings */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <Globe className="size-5" />
            Language
          </CardTitle>
          <CardDescription>Choose your preferred language</CardDescription>
        </CardHeader>
        <CardContent>
          <Select defaultValue="en" onValueChange={handleLanguageChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="de">Deutsch (German)</SelectItem>
              <SelectItem value="fr">FranÃ§ais (French)</SelectItem>
              <SelectItem value="es">EspaÃ±ol (Spanish)</SelectItem>
              <SelectItem value="it">Italiano (Italian)</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <Bell className="size-5" />
            Notifications
          </CardTitle>
          <CardDescription>Manage your notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Appointment Reminders</Label>
              <p className="text-sm text-slate-600">Get notified before appointments</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Medication Reminders</Label>
              <p className="text-sm text-slate-600">Daily medication notifications</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Symptom Tracking Reminders</Label>
              <p className="text-sm text-slate-600">Daily prompts to log symptoms</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Community Messages</Label>
              <p className="text-sm text-slate-600">New messages from support groups</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      {/* Caregiver Mode */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5" />
            Caregiver Mode
          </CardTitle>
          <CardDescription>Allow caregivers to access and manage your account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Enable Caregiver Access</Label>
              <p className="text-sm text-slate-600">Grant view and edit permissions</p>
            </div>
            <Switch />
          </div>
          <Alert>
            <Shield className="size-4" />
            <AlertDescription>
              Caregivers will be able to view your health data, book appointments, and communicate with your healthcare team on your behalf.
            </AlertDescription>
          </Alert>
          <Button variant="outline" className="w-full" onClick={handleInviteCaregiver}>Invite Caregiver</Button>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <Database className="size-5" />
            Data Management
          </CardTitle>
          <CardDescription>Control your personal health data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button 
            variant="outline" 
            className="w-full justify-between" 
            onClick={() => onNavigate('privacy-settings')}
          >
            <div className="flex items-center">
              <Shield className="size-4 mr-2" />
              Privacy & Data Protection
            </div>
            <ChevronRight className="size-4" />
          </Button>
          <Button variant="outline" className="w-full justify-start" onClick={handleDownloadData}>
            <FileText className="size-4 mr-2" />
            Download My Data (FHIR)
          </Button>
          <div className="pt-3 border-t">
            <div className="flex items-center justify-between mb-3">
              <div className="space-y-1">
                <Label>Share Data with Healthcare Team</Label>
                <p className="text-sm text-slate-600">Allow doctors to view your reports</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Contribute to Research (PRO)</Label>
                <p className="text-sm text-slate-600">Anonymized data for studies</p>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* EU Compliance & Legal */}
      <Card className="border-purple-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-purple-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <Shield className="size-5" />
            EU AI Act & DiGA Compliance
          </CardTitle>
          <CardDescription>Transparency, legal, and safety information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button 
            variant="outline" 
            className="w-full justify-between"
            onClick={() => onNavigate('ai-transparency')}
          >
            <div className="flex items-center">
              <Bot className="size-4 mr-2" />
              AI Transparency & Explainability
            </div>
            <ChevronRight className="size-4" />
          </Button>
          <Button 
            variant="outline" 
            className="w-full justify-between"
            onClick={() => onNavigate('legal-safety')}
          >
            <div className="flex items-center">
              <FileText className="size-4 mr-2" />
              Legal & Safety Information (DiGA)
            </div>
            <ChevronRight className="size-4" />
          </Button>
          <Alert className="border-purple-300 bg-purple-50">
            <Bot className="size-4 text-purple-700" />
            <AlertDescription className="text-xs text-purple-900">
              This app complies with EU AI Act (High-Risk AI System) and German DiGA regulations. 
              All AI outputs include transparency notices and human oversight options.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Privacy Policy */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <Shield className="size-5" />
            Privacy & Legal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full justify-start" onClick={() => handleViewPolicy('Privacy Policy')}>
            Privacy Policy
          </Button>
          <Button variant="outline" className="w-full justify-start" onClick={() => handleViewPolicy('Terms of Service')}>
            Terms of Service
          </Button>
          <Button variant="outline" className="w-full justify-start" onClick={() => handleViewPolicy('GDPR Information')}>
            GDPR Information
          </Button>
          <Button variant="outline" className="w-full justify-start" onClick={() => handleViewPolicy('Cookie Settings')}>
            Cookie Settings
          </Button>
        </CardContent>
      </Card>

      {/* Delete Account */}
      <Card className="border-blue-400 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-blue-50">
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Trash2 className="size-5" />
            Delete Account
          </CardTitle>
          <CardDescription>Permanently remove your account and all data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="border-blue-300 bg-gradient-to-r from-blue-100 to-blue-50">
            <Trash2 className="size-4 text-blue-700" />
            <AlertDescription className="text-blue-900">
              This action cannot be undone. All your health data, appointments, and records will be permanently deleted.
            </AlertDescription>
          </Alert>
          <Button variant="default" className="w-full bg-blue-700 hover:bg-blue-800" onClick={handleDeleteAccount}>
            Delete My Account
          </Button>
        </CardContent>
      </Card>

      {/* App Info */}
      <Card>
        <CardContent className="pt-6 text-center space-y-2">
          <p className="text-slate-900">Enlora Care App</p>
          <p className="text-sm text-slate-600">Version 1.0.0</p>
          <p className="text-xs text-slate-500">Â© 2025 Enlora Care GmbH</p>
        </CardContent>
      </Card>

      {/* Logout */}
      <Card>
        <CardContent className="pt-6 text-center space-y-2">
          <Button variant="outline" className="w-full" onClick={onLogout}>
            <LogOut className="size-4 mr-2" />
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
