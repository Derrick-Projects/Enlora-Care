import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Activity, Video, CheckCircle, Clock } from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';

export function PelvicSurgeryCoach() {
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<number | null>(null);
  const [completedExercises, setCompletedExercises] = useState<string[]>(['1']);

  const exercises = [
    {
      id: '1',
      name: 'Kegel Exercises',
      duration: '5 minutes',
      frequency: '3 times daily',
      level: 'Beginner',
      description: 'Strengthen pelvic floor muscles to improve bladder control',
      steps: [
        'Empty your bladder before starting',
        'Tighten your pelvic floor muscles for 5 seconds',
        'Relax for 5 seconds',
        'Repeat 10-15 times',
        'Do this 3 times per day'
      ],
      benefits: ['Improved bladder control', 'Reduced urinary leakage', 'Faster recovery']
    },
    {
      id: '2',
      name: 'Pelvic Tilts',
      duration: '10 minutes',
      frequency: 'Daily',
      level: 'Beginner',
      description: 'Gentle exercise to strengthen core and pelvic muscles',
      steps: [
        'Lie on your back with knees bent',
        'Tighten your abdominal muscles',
        'Tilt your pelvis upward slightly',
        'Hold for 5 seconds',
        'Repeat 10 times'
      ],
      benefits: ['Core strength', 'Improved posture', 'Reduced back pain']
    },
    {
      id: '3',
      name: 'Bridge Exercise',
      duration: '8 minutes',
      frequency: 'Daily',
      level: 'Intermediate',
      description: 'Strengthen glutes and pelvic floor simultaneously',
      steps: [
        'Lie on back with knees bent, feet flat',
        'Tighten pelvic floor muscles',
        'Lift hips off the ground',
        'Hold for 10 seconds',
        'Lower and repeat 8-10 times'
      ],
      benefits: ['Pelvic floor strength', 'Better continence', 'Hip stability']
    }
  ];

  const progressMilestones = [
    { week: 'Week 1-2', goal: 'Master basic Kegel exercises', status: 'complete' },
    { week: 'Week 3-4', goal: 'Add pelvic tilts to routine', status: 'current' },
    { week: 'Week 5-6', goal: 'Begin bridge exercises', status: 'upcoming' },
    { week: 'Week 7-8', goal: 'Increase repetitions and duration', status: 'upcoming' },
  ];

  return (
    <div className="space-y-6">
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-5" />
            Pelvic Surgery Coach
          </CardTitle>
          <CardDescription>Personalized exercises for post-surgery recovery</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          {/* Today's Routine */}
          <div className="p-4 bg-gradient-to-r from-yellow-100 to-blue-100 rounded-lg border border-yellow-300">
            <h3 className="text-slate-900 mb-2">Today's Routine</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Kegel Exercises (Morning)</span>
                <CheckCircle className="size-4 text-yellow-600" />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Pelvic Tilts (Afternoon)</span>
                <Clock className="size-4 text-blue-600" />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Kegel Exercises (Evening)</span>
                <Clock className="size-4 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Progress Milestones */}
          <div>
            <h3 className="text-slate-900 mb-3">Recovery Progress</h3>
            <div className="space-y-2">
              {progressMilestones.map((milestone, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border ${
                    milestone.status === 'complete'
                      ? 'bg-yellow-50 border-yellow-300'
                      : milestone.status === 'current'
                      ? 'bg-blue-100 border-blue-300'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm">{milestone.week}</p>
                      <p className="text-xs text-slate-600">{milestone.goal}</p>
                    </div>
                    {milestone.status === 'complete' && (
                      <Badge className="bg-yellow-500">Complete</Badge>
                    )}
                    {milestone.status === 'current' && (
                      <Badge className="bg-blue-600">In Progress</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Exercise Library */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle>Exercise Library</CardTitle>
          <CardDescription>Detailed instructions for each exercise</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Accordion type="single" collapsible className="w-full">
            {exercises.map((exercise) => (
              <AccordionItem key={exercise.id} value={exercise.id}>
                <AccordionTrigger>
                  <div className="flex items-center gap-3 text-left">
                    <Activity className="size-4" />
                    <div>
                      <p className="text-slate-900">{exercise.name}</p>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {exercise.level}
                        </Badge>
                        <span className="text-xs text-slate-500">{exercise.duration}</span>
                      </div>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4 pt-2">
                    <p className="text-sm text-slate-600">{exercise.description}</p>
                    
                    <div>
                      <p className="text-sm mb-2">Steps:</p>
                      <ol className="space-y-1 text-sm text-slate-600 list-decimal list-inside">
                        {exercise.steps.map((step, index) => (
                          <li key={index}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div>
                      <p className="text-sm mb-2">Benefits:</p>
                      <ul className="space-y-1 text-sm text-slate-600">
                        {exercise.benefits.map((benefit, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <CheckCircle className="size-3 text-yellow-600" />
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Button variant="outline" className="w-full" onClick={() => setSelectedExercise(exercise.id)}>
                      <Video className="size-4 mr-2" />
                      Watch Video Tutorial
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Video Tutorial Dialog */}
          <Dialog open={selectedExercise !== null} onOpenChange={() => setSelectedExercise(null)}>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Exercise Video Tutorial</DialogTitle>
                <DialogDescription>Follow along with the guided exercise demonstration</DialogDescription>
              </DialogHeader>
              <div className="mt-4">
                <div className="aspect-video bg-slate-900 rounded-lg flex items-center justify-center">
                  <div className="text-center text-white">
                    <Video className="size-16 mx-auto mb-4 opacity-50" />
                    <p className="text-sm opacity-75">Video Player Placeholder</p>
                    <p className="text-xs opacity-50 mt-1">Exercise demonstration video would play here</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    onClick={() => {
                      if (selectedExercise) {
                        setCompletedExercises([...completedExercises, selectedExercise]);
                        alert('Exercise marked as completed! Keep up the great work with your recovery routine.');
                      }
                    }}
                  >
                    Mark Exercise as Complete
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}