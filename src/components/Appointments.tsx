import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Calendar } from './ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Calendar as CalendarIcon, Plus, Car, Building2, AlertCircle, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from './ui/alert';

export function Appointments() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [aptType, setAptType] = useState('');
  const [aptDatetime, setAptDatetime] = useState('');
  const [draftDatetime, setDraftDatetime] = useState('');
  const [aptHospital, setAptHospital] = useState('');
  const [showTooTired, setShowTooTired] = useState(false);
  const [appointments, setAppointments] = useState([
    { id: 1, date: 'Nov 28, 2025', time: '10:30 AM', type: 'Radiation Therapy', doctor: 'Dr. Schmidt', transport: false },
    { id: 2, date: 'Dec 2, 2025', time: '2:00 PM', type: 'Follow-up Consultation', doctor: 'Dr. Weber', transport: true },
    { id: 3, date: 'Dec 5, 2025', time: '9:00 AM', type: 'Blood Test', doctor: 'Lab Services', transport: false },
  ]);
  const [okSelected, setOkSelected] = useState(false);
  const [hospitalDetailsOpen, setHospitalDetailsOpen] = useState(false);
  const [selectedHospitalDetails, setSelectedHospitalDetails] = useState<any>(null);
  const [addHospitalOpen, setAddHospitalOpen] = useState(false);
  const [newHospitalName, setNewHospitalName] = useState('');
  const [newHospitalAddress, setNewHospitalAddress] = useState('');
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  const handleAddAppointment = async () => {
    if (!aptType || !aptDatetime || !aptHospital) {
      toast.error('Please fill in appointment type, date/time and hospital.');
      return;
    }
    try {
      const payload = {
        title: aptType,
        scheduled_at: aptDatetime,
        notes: `Hospital: ${aptHospital}`,
      };
      const res = await (await import('../services/api')).saveAppointment(payload);
      if (res && res.ok) {
        // add to local list for immediate UI feedback
        let newId: any = res.id ?? Math.floor(Math.random() * 1000000);
        // avoid duplicate ids in the client list
        const exists = appointments.some((a) => String(a.id) === String(newId));
        if (exists) {
          newId = `${newId}-${Date.now()}`;
        }
        const newApt = {
          id: newId,
          date: new Date(aptDatetime).toLocaleDateString(),
          time: new Date(aptDatetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: aptType,
          doctor: 'TBD',
          transport: false,
          scheduled_at: aptDatetime,
        };
        setAppointments((prev) => [newApt, ...prev]);
        toast.success('Appointment added successfully! You will receive a confirmation email shortly.');
      } else {
        toast.error('Could not add appointment: ' + (res?.error ?? 'Unknown error'));
      }
    } catch (err: any) {
      toast.error('Error adding appointment: ' + (err?.message ?? String(err)));
    } finally {
      // close the add-appointment dialog after attempting to add (unless validation prevented submission)
      setAddDialogOpen(false);
    }
  };

  const handleBookTransport = (id: any) => {
    // Mark transport requested for this appointment locally and show a non-blocking toast.
    setAppointments((prev) => prev.map((a) => (String(a.id) === String(id) ? { ...a, transport: true } : a)));
    toast.success('Transport booking confirmed! A driver will be assigned 24 hours before your appointment.');
  };

  const handleRequestReschedule = () => {
    toast.success('Reschedule request submitted! Your care coordinator will contact you within 24 hours.');
    setShowTooTired(false);
  };

  const handleViewHospitalDetails = (name: string) => {
    // In a real app we'd fetch details; for now show static info per hospital name
    const details = {
      name: 'Charité - Berlin',
      address: 'Charitéplatz 1, 10117 Berlin',
      phone: '+49 30 450 50',
      website: 'www.charite.de',
      departments: ['Oncology', 'Radiology', 'Urology'],
    };
    setSelectedHospitalDetails(details);
    setHospitalDetailsOpen(true);
  };

  const handleAddHospital = () => {
    setAddHospitalOpen(true);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 pt-6">
      <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-100 via-yellow-100 to-blue-100 rounded-2xl border border-blue-300 shadow-lg">
        <div>
          <h1 className="text-slate-900">Appointments</h1>
          <p className="text-slate-600">Manage your hospital visits and transport</p>
        </div>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4 mr-2" />
              Add
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Appointment</DialogTitle>
              <DialogDescription>Schedule a new hospital appointment</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Appointment Type</Label>
                <Select value={aptType} onValueChange={setAptType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="radiation">Radiation Therapy</SelectItem>
                    <SelectItem value="consultation">Consultation</SelectItem>
                    <SelectItem value="test">Blood Test / Lab Work</SelectItem>
                    <SelectItem value="imaging">Imaging / Scan</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date & Time</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="datetime-local"
                    value={draftDatetime}
                    onChange={(e) => setDraftDatetime(e.target.value)}
                  />
                  <Button
                    variant={okSelected ? undefined : 'outline'}
                    onClick={() => {
                      if (!draftDatetime) {
                        toast.error('Please choose a date and time first.');
                        return;
                      }
                      setAptDatetime(draftDatetime);
                      setOkSelected(true);
                      toast.success('Date/time selected: ' + new Date(draftDatetime).toLocaleString());
                      // brief visual feedback on button
                      setTimeout(() => setOkSelected(false), 1400);
                    }}
                  >
                    {okSelected ? (
                      <span className="flex items-center gap-2">
                        <Check className="size-4 text-white" />
                        Selected
                      </span>
                    ) : (
                      'OK'
                    )}
                  </Button>
                </div>
                {aptDatetime && (
                  <p className="text-sm text-slate-600">Selected: {new Date(aptDatetime).toLocaleString()}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Hospital / Clinic</Label>
                <Select value={aptHospital} onValueChange={setAptHospital}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="charite">Charité - Berlin</SelectItem>
                    <SelectItem value="ukm">University Hospital Munich</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={handleAddAppointment}>Add Appointment</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Calendar View */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="size-5" />
            Calendar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border"
          />
        </CardContent>
      </Card>

      {/* Upcoming Appointments */}
      <div className="space-y-3">
        <h2 className="text-slate-900">Upcoming Appointments</h2>
        {appointments.map((apt) => (
          <Card key={`${apt.id}-${apt.date}-${apt.time}`} className="border-yellow-300 shadow-md hover:shadow-lg transition-shadow bg-gradient-to-r from-yellow-50 to-blue-50">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="size-4 text-blue-600" />
                    <span className="text-slate-900">{apt.date} at {apt.time}</span>
                  </div>
                  <p className="text-slate-900">{apt.type}</p>
                  <p className="text-slate-600 text-sm">{apt.doctor}</p>
                  {apt.transport && (
                    <div className="flex items-center gap-2 text-blue-700 text-sm">
                      <Car className="size-4" />
                      <span>Transport booked</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  {!apt.transport && (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Car className="size-4 mr-2" />
                          Book Transport
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Book Transport</DialogTitle>
                          <DialogDescription>Arrange transportation to your appointment</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label>Transport Type</Label>
                            <Select>
                              <SelectTrigger>
                                <SelectValue placeholder="Select transport" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="taxi">Regular Taxi</SelectItem>
                                <SelectItem value="medical">Medical Transport</SelectItem>
                                <SelectItem value="ambulance">Non-Emergency Ambulance</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Pickup Address</Label>
                            <Input placeholder="Enter your address" />
                          </div>
                          <div className="space-y-2">
                            <Label>Pickup Time</Label>
                            <Input type="time" defaultValue="09:30" />
                          </div>
                          <Button className="w-full" onClick={() => handleBookTransport(apt.id)}>Confirm Booking</Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowTooTired(true)}
                  >
                    Too Tired
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Too Tired Dialog */}
      {showTooTired && (
        <Dialog open={showTooTired} onOpenChange={setShowTooTired}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Alternative Date Suggestion</DialogTitle>
              <DialogDescription>
                We understand you're feeling tired. Let's find a better time for your appointment.
              </DialogDescription>
            </DialogHeader>
            <Alert>
              <AlertCircle className="size-4" />
              <AlertDescription>
                We'll notify your healthcare team about your fatigue levels.
              </AlertDescription>
            </Alert>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Preferred Alternative Date</Label>
                <Input type="date" />
              </div>
              <div className="space-y-2">
                <Label>Reason (optional)</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fatigue">Severe Fatigue</SelectItem>
                    <SelectItem value="symptoms">Other Symptoms</SelectItem>
                    <SelectItem value="personal">Personal Reasons</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setShowTooTired(false)} className="flex-1">
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleRequestReschedule}>Request Reschedule</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Hospital Links */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <Building2 className="size-5" />
            My Hospitals
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 border border-slate-200 rounded-lg flex items-center justify-between">
            <div>
              <p className="text-slate-900">Charité - Berlin</p>
              <p className="text-slate-600 text-sm">Primary care facility</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => handleViewHospitalDetails('charite')}>View Details</Button>
          </div>
          <Button variant="outline" className="w-full" onClick={handleAddHospital}>
            <Plus className="size-4 mr-2" />
            Add Hospital
          </Button>
        </CardContent>
      </Card>

      {/* Hospital Details Dialog (controlled) */}
      <Dialog open={hospitalDetailsOpen} onOpenChange={setHospitalDetailsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedHospitalDetails?.name ?? 'Hospital Details'}</DialogTitle>
            <DialogDescription>Information about the selected clinic</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {selectedHospitalDetails && (
              <div>
                <p className="text-sm text-slate-700"><strong>Address:</strong> {selectedHospitalDetails.address}</p>
                <p className="text-sm text-slate-700"><strong>Phone:</strong> {selectedHospitalDetails.phone}</p>
                <p className="text-sm text-slate-700"><strong>Website:</strong> {selectedHospitalDetails.website}</p>
                <p className="text-sm text-slate-700 mt-2"><strong>Departments:</strong></p>
                <ul className="list-disc list-inside text-sm text-slate-600">
                  {selectedHospitalDetails.departments.map((d: string) => <li key={d}>{d}</li>)}
                </ul>
              </div>
            )}
          </div>
          <div className="mt-4">
            <Button className="w-full" onClick={() => setHospitalDetailsOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Hospital Dialog */}
      <Dialog open={addHospitalOpen} onOpenChange={setAddHospitalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Hospital</DialogTitle>
            <DialogDescription>Add a preferred hospital to your profile</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Hospital Name</Label>
              <Input value={newHospitalName} onChange={(e) => setNewHospitalName(e.target.value)} />
            </div>
            <div>
              <Label>Address</Label>
              <Input value={newHospitalAddress} onChange={(e) => setNewHospitalAddress(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setAddHospitalOpen(false)} className="flex-1">Cancel</Button>
              <Button className="flex-1" onClick={async () => {
                // For now, just show a toast and close. In a real app we'd persist to backend.
                if (!newHospitalName) {
                  toast.error('Please enter a hospital name');
                  return;
                }
                toast.success('Hospital added to your profile');
                setNewHospitalName('');
                setNewHospitalAddress('');
                setAddHospitalOpen(false);
              }}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}