import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Users, MessageCircle, Video, AlertCircle, Calendar, Heart } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { useState } from 'react';

export function EmotionalSupport() {
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  const handleJoinGroup = (groupName: string) => {
    alert(`You've successfully joined "${groupName}"! You will receive an invitation link via email.`);
  };

  const handleBookSession = () => {
    alert('Counseling session booking request submitted! A counselor will contact you within 24 hours to schedule your first session.');
  };

  const handleCall = (line: string) => {
    alert(`Connecting you to ${line}...\n\nIn a real app, this would dial the hotline directly.`);
  };

  const peerGroups = [
    {
      name: 'Radiation Therapy Support',
      members: 24,
      activity: 'Active',
      nextSession: 'Tomorrow, 6:00 PM',
    },
    {
      name: 'Post-Treatment Recovery',
      members: 18,
      activity: 'Very Active',
      nextSession: 'Nov 30, 7:00 PM',
    },
    {
      name: 'Family & Caregivers',
      members: 31,
      activity: 'Active',
      nextSession: 'Dec 1, 5:00 PM',
    },
  ];

  const expertSessions = [
    {
      expert: 'Dr. Anna Müller',
      specialty: 'Oncology Psychology',
      date: 'Nov 26, 2025',
      time: '3:00 PM',
      available: true,
    },
    {
      expert: 'Sarah Weber',
      specialty: 'Nutrition Specialist',
      date: 'Nov 29, 2025',
      time: '2:00 PM',
      available: true,
    },
    {
      expert: 'Dr. Thomas Klein',
      specialty: 'Urologist',
      date: 'Dec 3, 2025',
      time: '11:00 AM',
      available: false,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 pt-6">
      <div className="p-6 bg-gradient-to-r from-blue-100 via-yellow-100 to-blue-100 rounded-2xl border border-blue-300 shadow-lg">
        <h1 className="text-slate-900">Emotional Support</h1>
        <p className="text-slate-600">Connect with peers and experts</p>
      </div>

      {/* SOS Button */}
      <Alert className="border-blue-400 bg-gradient-to-r from-blue-100 to-blue-50 shadow-md">
        <AlertCircle className="size-4 text-blue-700" />
        <AlertDescription className="flex items-center justify-between">
          <span className="text-blue-900">In crisis? Get immediate support</span>
          <Button variant="default" size="sm" className="bg-blue-700 hover:bg-blue-800" onClick={() => handleCall('SOS Hotline')}>
            <Heart className="size-4 mr-2" />
            SOS Support
          </Button>
        </AlertDescription>
      </Alert>

      {/* Peer Communities */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5" />
            Peer Communities
          </CardTitle>
          <CardDescription>Join support groups with others on similar journeys</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {peerGroups.map((group, index) => (
            <div key={index} className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-slate-900">{group.name}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-sm text-slate-600">{group.members} members</span>
                    <Badge variant="secondary">{group.activity}</Badge>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleJoinGroup(group.name)}>Join</Button>
              </div>
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <Calendar className="size-4" />
                <span>Next session: {group.nextSession}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Ask-an-Expert */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="size-5" />
            Ask-an-Expert Sessions
          </CardTitle>
          <CardDescription>Book 1-on-1 sessions with healthcare professionals</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {expertSessions.map((session, index) => (
            <div key={index} className="p-4 border border-slate-200 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-slate-900">{session.expert}</p>
                  <p className="text-sm text-slate-600">{session.specialty}</p>
                </div>
                {session.available ? (
                  <Badge variant="default" className="bg-yellow-500">Available</Badge>
                ) : (
                  <Badge variant="secondary">Booked</Badge>
                )}
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className="text-sm text-slate-600">{session.date} at {session.time}</span>
                <Button size="sm" disabled={!session.available} onClick={handleBookSession}>
                  {session.available ? 'Book Session' : 'Fully Booked'}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Weekly Moderated Group */}
      <Card className="border-blue-300 bg-gradient-to-r from-blue-100 to-yellow-100 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="size-5 text-blue-700" />
            Weekly Moderated Group
          </CardTitle>
          <CardDescription className="text-blue-900">
            Safe space to share experiences with professional moderation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-white rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-slate-900">Thursday Support Circle</p>
                <p className="text-sm text-slate-600">Moderated by Dr. Fischer (Psychologist)</p>
              </div>
            </div>
            <div className="space-y-2 text-sm text-slate-600 mb-4">
              <p>📅 Every Thursday at 6:00 PM</p>
              <p>⏱️ Duration: 90 minutes</p>
              <p>👥 Max 10 participants</p>
              <p>🔒 Confidential & safe space</p>
            </div>
            <Button className="w-full">Join This Week's Session</Button>
          </div>
        </CardContent>
      </Card>

      {/* Resources */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Resources</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full justify-start">
            <MessageCircle className="size-4 mr-2" />
            Mental Health Articles & Tips
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <Users className="size-4 mr-2" />
            Caregiver Support Resources
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <Heart className="size-4 mr-2" />
            Mindfulness & Meditation Guide
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}