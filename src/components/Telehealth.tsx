import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Video, MessageSquare, FileText, Phone, Clock, CheckCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useState } from 'react';

export function Telehealth() {
  const [selectedDoctor, setSelectedDoctor] = useState<number | null>(null);

  const handleStartCall = (doctorName: string) => {
    alert(`Starting video call with ${doctorName}...\\n\\nIn a production app, this would launch the video consultation interface.`);
  };

  const handleScheduleCall = () => {
    (async () => {
      try {
        // For demo, schedule 48 hours from now
        const scheduled = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
        const res = await (await import('../services/api')).createTelehealth({ provider: 'Default Provider', scheduled_at: scheduled, status: 'scheduled' });
        if (res && res.ok) {
          alert('Video consultation scheduled! You will receive a calendar invitation and reminder 1 hour before the call.');
        } else {
          alert('Could not schedule telehealth session: ' + (res?.error ?? 'Unknown'));
        }
      } catch (err: any) {
        alert('Error scheduling telehealth: ' + (err?.message ?? String(err)));
      }
    })();
  };

  const handleSendMessage = () => {
    alert('Message sent to your care team! You can expect a response within 4-6 hours during business hours.');
  };

  const handleUploadDocument = () => {
    alert('Document upload feature - You can upload test results, reports, or images to share with your doctor.');
  };

  const healthcareTeam = [
    {
      name: 'Dr. Michael Schmidt',
      role: 'Radiation Oncologist',
      status: 'available',
      avatar: 'MS',
    },
    {
      name: 'Nurse Anna Weber',
      role: 'Oncology Nurse',
      status: 'available',
      avatar: 'AW',
    },
    {
      name: 'Dr. Thomas Klein',
      role: 'Urologist',
      status: 'busy',
      avatar: 'TK',
    },
  ];

  const recentChats = [
    {
      person: 'Nurse Weber',
      message: 'How are you feeling after yesterday\'s session?',
      time: '2 hours ago',
      unread: true,
    },
    {
      person: 'Dr. Schmidt',
      message: 'Lab results look good. Let\'s discuss in our next appointment.',
      time: 'Yesterday',
      unread: false,
    },
  ];

  const sharedFiles = [
    { name: 'Blood Test Results - Nov 20', date: 'Nov 20, 2025', type: 'PDF' },
    { name: 'Radiation Treatment Plan', date: 'Nov 15, 2025', type: 'PDF' },
    { name: 'Prescription - Medication', date: 'Nov 10, 2025', type: 'PDF' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 pt-6">
      <div className="p-6 bg-gradient-to-r from-blue-100 via-yellow-100 to-blue-100 rounded-2xl border border-blue-300 shadow-lg">
        <h1 className="text-slate-900">Telehealth</h1>
        <p className="text-slate-600">Connect with your healthcare team</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="cursor-pointer hover:shadow-xl transition-shadow border-blue-300 bg-gradient-to-br from-blue-100 to-blue-50">
          <CardContent className="pt-6 text-center">
            <Video className="size-8 mx-auto mb-3 text-blue-700" />
            <p className="text-slate-900 mb-1">Start Video Call</p>
            <p className="text-xs text-slate-600">With your healthcare team</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-xl transition-shadow border-yellow-300 bg-gradient-to-br from-yellow-100 to-yellow-50">
          <CardContent className="pt-6 text-center">
            <Phone className="size-8 mx-auto mb-3 text-yellow-600" />
            <p className="text-slate-900 mb-1">Call Nurse</p>
            <p className="text-xs text-slate-600">24/7 support available</p>
          </CardContent>
        </Card>
      </div>

      {/* Healthcare Team */}
      <Card className="border-purple-200 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
          <CardTitle>Your Healthcare Team</CardTitle>
          <CardDescription>Connect with your care providers</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {healthcareTeam.map((member, index) => (
            <div key={index} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>{member.avatar}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-slate-900">{member.name}</p>
                  <p className="text-sm text-slate-600">{member.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={member.status === 'available' ? 'default' : 'secondary'}>
                  {member.status === 'available' ? 'Available' : 'Busy'}
                </Badge>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => handleStartCall(member.name)}>
                    <Video className="size-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleSendMessage}>
                    <MessageSquare className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recent Chats */}
      <Card className="border-blue-200 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="size-5" />
            Recent Chats
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentChats.map((chat, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border cursor-pointer hover:border-blue-300 transition-colors ${
                chat.unread ? 'bg-blue-50 border-blue-200' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <p className="text-slate-900">{chat.person}</p>
                <span className="text-xs text-slate-500">{chat.time}</span>
              </div>
              <p className="text-sm text-slate-600">{chat.message}</p>
              {chat.unread && (
                <div className="mt-2">
                  <Badge variant="default" className="bg-blue-600">New</Badge>
                </div>
              )}
            </div>
          ))}
          <Button variant="outline" className="w-full">View All Messages</Button>
        </CardContent>
      </Card>

      {/* Upcoming Video Appointments */}
      <Card className="border-yellow-300 bg-gradient-to-r from-yellow-100 to-blue-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="size-5 text-yellow-700" />
            Upcoming Video Consultation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-white rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-900">Follow-up Consultation</p>
                <p className="text-sm text-slate-600">with Dr. Michael Schmidt</p>
              </div>
              <Badge variant="default" className="bg-blue-600">Scheduled</Badge>
            </div>
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <Clock className="size-4" />
                <span>December 2, 2025 at 2:00 PM</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4" />
                <span>Video link will be sent 15 minutes before</span>
              </div>
            </div>
            <Button className="w-full" onClick={handleScheduleCall}>Add to Calendar</Button>
          </div>
        </CardContent>
      </Card>

      {/* File Sharing */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-5" />
            Medical Files & Reports
          </CardTitle>
          <CardDescription>Lab results, prescriptions, and treatment plans</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {sharedFiles.map((file, index) => (
            <div key={index} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded">
                  <FileText className="size-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-slate-900">{file.name}</p>
                  <p className="text-sm text-slate-600">{file.date}</p>
                </div>
              </div>
              <Button size="sm" variant="outline">View</Button>
            </div>
          ))}
          <Button variant="outline" className="w-full" onClick={handleUploadDocument}>
            <FileText className="size-4 mr-2" />
            Upload Document
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}