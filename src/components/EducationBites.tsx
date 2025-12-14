import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { BookOpen, Video, FileText, Clock, CheckCircle, X } from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';

export function EducationBites() {
  const [selectedArticle, setSelectedArticle] = useState<number | null>(null);
  const [completedArticles, setCompletedArticles] = useState<number[]>([0, 1]);
  const [selectedVideo, setSelectedVideo] = useState<number | null>(null);

  const articles = [
    {
      title: 'Understanding Radiation Therapy Side Effects',
      category: 'Treatment',
      readTime: '5 min',
      description: 'Learn about common side effects and how to manage them effectively.',
      content: `Radiation therapy is a powerful tool in fighting prostate cancer, but it can come with side effects. Understanding these effects and how to manage them is crucial for your recovery.

Common Side Effects:
• Fatigue: Most common side effect, typically peaks 2-3 weeks after treatment
• Urinary symptoms: Increased frequency, urgency, or discomfort
• Bowel changes: Diarrhea, urgency, or mild discomfort
• Skin reactions: Redness or sensitivity in the treatment area

Management Strategies:
1. Stay Hydrated: Drink 8-10 glasses of water daily to flush toxins
2. Rest When Needed: Listen to your body and take breaks
3. Gentle Exercise: Light walking can help manage fatigue
4. Proper Nutrition: Eat small, frequent meals to maintain energy
5. Communication: Report all symptoms to your healthcare team

Remember: Most side effects are temporary and will improve after treatment ends. Your care team is here to help you manage these symptoms effectively.`
    },
    {
      title: 'Nutrition Tips During Cancer Treatment',
      category: 'Wellness',
      readTime: '7 min',
      description: 'Essential dietary guidelines to support your recovery and strength.',
      content: `Good nutrition plays a vital role in your recovery during cancer treatment. Here's what you need to know.

Key Nutritional Principles:
• High Protein: Helps repair tissues and maintain strength
• Adequate Calories: Prevents weight loss and maintains energy
• Hydration: Essential for flushing toxins and preventing complications
• Anti-inflammatory Foods: Reduce treatment side effects

Foods to Emphasize:
✓ Lean proteins: Fish, chicken, eggs, beans
✓ Fruits and vegetables: Rich in antioxidants
✓ Whole grains: Brown rice, quinoa, oats
✓ Healthy fats: Olive oil, avocados, nuts
✓ Hydrating foods: Soups, smoothies, fruits

Foods to Limit:
✗ Processed meats
✗ High-fat dairy
✗ Excessive sugar
✗ Alcohol

Practical Tips:
• Eat small, frequent meals (5-6 times daily)
• Keep healthy snacks accessible
• Meal prep when you have energy
• Accept help with grocery shopping and cooking
• Try smoothies if solid foods are difficult

Consult your nutritionist for a personalized meal plan tailored to your specific needs and treatment phase.`
    },
    {
      title: 'Pelvic Floor Exercises: A Complete Guide',
      category: 'Exercise',
      readTime: '10 min',
      description: 'Step-by-step instructions for strengthening your pelvic floor muscles.',
      content: `Pelvic floor exercises are crucial for recovery after prostate surgery. This guide will help you perform them correctly.

What Are Pelvic Floor Muscles?
These muscles support your bladder and bowel, and control urinary function. Strengthening them improves continence and speeds recovery.

Basic Kegel Exercise:
1. Identify the muscles: Stop urination midstream to feel the right muscles
2. Empty your bladder before exercising
3. Tighten pelvic floor muscles for 5 seconds
4. Relax for 5 seconds
5. Repeat 10-15 times
6. Perform 3 times daily

Progression Timeline:
Week 1-2: Hold for 5 seconds, 10 reps, 3x daily
Week 3-4: Hold for 8 seconds, 12 reps, 3x daily
Week 5-6: Hold for 10 seconds, 15 reps, 3x daily
Week 7-8: Maintain routine, add functional exercises

Advanced Exercises:
• Pelvic Tilts: Strengthens core and pelvic floor
• Bridge Exercise: Engages glutes and pelvic muscles
• Wall Squats: Functional strength for daily activities

Common Mistakes to Avoid:
✗ Holding your breath
✗ Tightening abdomen, thighs, or buttocks
✗ Overdoing it (can cause muscle fatigue)
✗ Expecting immediate results

Expected Results:
• Week 2-3: Better muscle awareness
• Week 4-6: Noticeable improvement in control
• Week 8-12: Significant reduction in leakage

Be patient and consistent. Results take time but are worth the effort!`
    },
    {
      title: 'Managing Fatigue After Treatment',
      category: 'Wellness',
      readTime: '6 min',
      description: 'Practical strategies to boost your energy levels and reduce fatigue.',
      content: `Cancer-related fatigue is different from normal tiredness. It doesn't improve with rest alone. Here's how to manage it.

Understanding Cancer Fatigue:
• Not relieved by sleep
• Interferes with daily activities
• Can persist after treatment ends
• Affects physical and mental energy

Energy Conservation Techniques:
1. Prioritize Activities: Focus on what's most important
2. Plan Ahead: Schedule demanding tasks when energy is highest
3. Delegate Tasks: Accept help from family and friends
4. Take Breaks: Rest before becoming exhausted

Activity and Exercise:
• Light walking: 10-15 minutes daily
• Gentle stretching: Improves flexibility and energy
• Paced activities: Balance activity with rest
• Avoid prolonged inactivity: Light movement helps

Sleep Hygiene:
✓ Consistent sleep schedule
✓ Comfortable sleep environment
✓ Limit daytime naps to 20-30 minutes
✓ Avoid screens before bedtime

Nutrition for Energy:
• Eat small, frequent meals
• Stay hydrated throughout the day
• Choose complex carbohydrates
• Include protein with each meal

When to Seek Help:
• Fatigue worsens despite management strategies
• Accompanied by pain or other symptoms
• Interferes significantly with daily life
• Causes emotional distress

Track your energy levels daily to identify patterns and triggers. Share this information with your healthcare team.`
    },
    {
      title: 'Emotional Wellness During Recovery',
      category: 'Mental Health',
      readTime: '8 min',
      description: 'Techniques for managing anxiety and maintaining positive mental health.',
      content: `Your emotional health is just as important as your physical health during cancer treatment and recovery.

Common Emotional Responses:
• Anxiety about treatment and outcomes
• Fear of recurrence
• Depression or sadness
• Anger or frustration
• Feeling overwhelmed
• Changes in self-image

Coping Strategies:

1. Mindfulness and Meditation:
   • 5-10 minutes of deep breathing daily
   • Focus on present moment
   • Reduces anxiety and stress

2. Stay Connected:
   • Talk to family and friends
   • Join support groups
   • Share your feelings openly
   • Don't isolate yourself

3. Physical Activity:
   • Releases endorphins (natural mood boosters)
   • Improves sleep quality
   • Reduces stress and anxiety

4. Creative Outlets:
   • Journaling your thoughts
   • Art or music therapy
   • Hobbies you enjoy

5. Professional Support:
   • Counseling or therapy
   • Support groups
   • Psychiatry if needed

Recognizing When to Seek Help:
⚠️ Persistent sadness lasting 2+ weeks
⚠️ Loss of interest in activities
⚠️ Difficulty sleeping or eating
⚠️ Thoughts of self-harm
⚠️ Inability to function daily

Resources Available:
• Hospital counseling services
• Cancer support organizations
• Online support communities
• Crisis helplines (24/7)

Remember: Asking for help is a sign of strength, not weakness. Your care team is here to support your emotional well-being as much as your physical health.`
    },
    {
      title: 'When to Call Your Doctor',
      category: 'Treatment',
      readTime: '4 min',
      description: 'Warning signs and symptoms that require immediate medical attention.',
      content: `Knowing when to contact your healthcare provider can prevent complications and ensure timely treatment.

CALL IMMEDIATELY (Emergency Symptoms):
🚨 Fever over 38.3°C (101°F)
🚨 Uncontrolled bleeding
🚨 Severe pain not relieved by medication
🚨 Difficulty breathing or chest pain
🚨 Severe allergic reaction (rash, swelling, difficulty breathing)
🚨 Inability to urinate for 8+ hours
🚨 Blood in urine (large amounts)
🚨 Confusion or disorientation

CALL WITHIN 24 HOURS:
⚠️ Persistent nausea or vomiting
⚠️ Diarrhea lasting more than 24 hours
⚠️ New or worsening pain
⚠️ Increased urinary frequency or urgency
⚠️ Signs of infection at surgery site
⚠️ Unexplained weight loss
⚠️ Persistent fatigue affecting daily life

DISCUSS AT NEXT APPOINTMENT:
📋 Mild side effects from medication
📋 Questions about diet or exercise
📋 Concerns about emotional well-being
📋 Interest in support groups

Keep This Information Handy:
• Your doctor's office number
• After-hours/emergency contact
• Hospital emergency department number
• List of current medications
• Recent symptoms or changes

What to Report:
✓ When symptoms started
✓ Severity (scale 1-10)
✓ What makes it better/worse
✓ Any new medications or treatments tried
✓ Your temperature if you have a fever

Trust Your Instincts:
If something feels seriously wrong, don't hesitate to seek medical attention. Your care team would rather you call with a concern than wait and risk complications.

Keep a symptom diary to track patterns and have accurate information when speaking with your healthcare team.`
    }
  ];

  const videos = [
    {
      title: 'How Radiation Therapy Works',
      duration: '12:34',
      views: '2.3K',
      description: 'Understanding the science behind radiation therapy and what to expect during treatment.',
      videoUrl: 'https://www.youtube.com/embed/FJW6nXk7zP4' // Example: Radiation therapy educational video
    },
    {
      title: 'Daily Pelvic Floor Exercises',
      duration: '8:15',
      views: '5.1K',
      description: 'Follow along with expert-guided pelvic floor exercises for optimal recovery.',
      videoUrl: 'https://www.youtube.com/embed/1VXvMXQvdZE' // Example: Pelvic floor exercises
    },
    {
      title: 'Patient Success Story: John\'s Journey',
      duration: '15:20',
      views: '1.8K',
      description: 'Hear from John about his treatment journey and recovery experience.',
      videoUrl: 'https://www.youtube.com/embed/oyMp9zhgKxg' // Example: Patient testimonial
    },
    {
      title: 'Nutrition During Cancer Treatment',
      duration: '10:45',
      views: '3.2K',
      description: 'Expert nutritionist shares essential dietary guidelines for cancer patients.',
      videoUrl: 'https://www.youtube.com/embed/5zxH5wjY9DY' // Example: Nutrition guide
    }
  ];

  const markAsComplete = (index: number) => {
    if (!completedArticles.includes(index)) {
      setCompletedArticles([...completedArticles, index]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Featured Education */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="size-5" />
            Education Bites
          </CardTitle>
          <CardDescription>Quick, helpful articles tailored for your journey</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          {articles.map((article, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border transition-all hover:shadow-md cursor-pointer ${
                completedArticles.includes(index)
                  ? 'bg-gradient-to-r from-yellow-50 to-white border-yellow-300'
                  : 'bg-gradient-to-r from-blue-50 to-white border-blue-300'
              }`}
              onClick={() => setSelectedArticle(index)}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="size-4 text-blue-600" />
                    <p className="text-slate-900">{article.title}</p>
                    {completedArticles.includes(index) && (
                      <CheckCircle className="size-4 text-yellow-600" />
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mb-2">{article.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {article.category}
                  </Badge>
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="size-3" />
                    {article.readTime}
                  </span>
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedArticle(index);
                  }}
                >
                  {completedArticles.includes(index) ? 'Read Again' : 'Read Now'}
                </Button>
              </div>
            </div>
          ))}

          {/* Article Dialog */}
          <Dialog open={selectedArticle !== null} onOpenChange={() => setSelectedArticle(null)}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              {selectedArticle !== null && (
                <>
                  <DialogHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <DialogTitle className="text-xl mb-2">
                          {articles[selectedArticle].title}
                        </DialogTitle>
                        <DialogDescription className="flex items-center gap-3">
                          <Badge variant="outline">{articles[selectedArticle].category}</Badge>
                          <span className="flex items-center gap-1 text-xs">
                            <Clock className="size-3" />
                            {articles[selectedArticle].readTime}
                          </span>
                        </DialogDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedArticle(null)}
                      >
                        <X className="size-4" />
                      </Button>
                    </div>
                  </DialogHeader>
                  <div className="mt-4">
                    <div className="prose prose-sm max-w-none">
                      {articles[selectedArticle].content.split('\n').map((paragraph, idx) => (
                        <p key={idx} className="mb-3 text-slate-700 whitespace-pre-line">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                    <div className="mt-6 pt-6 border-t flex gap-3">
                      <Button 
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                        onClick={() => {
                          markAsComplete(selectedArticle);
                          setSelectedArticle(null);
                        }}
                      >
                        {completedArticles.includes(selectedArticle) ? 'Mark as Read Again' : 'Mark as Complete'}
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1"
                        onClick={() => setSelectedArticle(null)}
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Video Library */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <Video className="size-5" />
            Video Library
          </CardTitle>
          <CardDescription>Expert videos and patient stories</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          {videos.map((video, index) => (
            <div
              key={index}
              className="p-4 rounded-lg border border-blue-300 bg-gradient-to-r from-blue-50 to-white hover:shadow-md transition-all cursor-pointer"
              onClick={() => setSelectedVideo(index)}
            >
              <div className="flex items-center gap-4">
                <div className="w-24 h-16 bg-blue-200 rounded flex items-center justify-center">
                  <Video className="size-8 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-slate-900 mb-1">{video.title}</p>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>{video.duration}</span>
                    <span>•</span>
                    <span>{video.views} views</span>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedVideo(index);
                  }}
                >
                  Watch
                </Button>
              </div>
            </div>
          ))}

          {/* Video Dialog */}
          <Dialog open={selectedVideo !== null} onOpenChange={() => setSelectedVideo(null)}>
            <DialogContent className="max-w-4xl">
              {selectedVideo !== null && (
                <>
                  <DialogHeader>
                    <DialogTitle>{videos[selectedVideo].title}</DialogTitle>
                    <DialogDescription>{videos[selectedVideo].description}</DialogDescription>
                  </DialogHeader>
                  <div className="mt-4">
                    <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                      <iframe
                        width="100%"
                        height="100%"
                        src={videos[selectedVideo].videoUrl}
                        title={videos[selectedVideo].title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                      />
                    </div>
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-3 text-sm text-slate-600">
                        <Clock className="size-4" />
                        <span>Duration: {videos[selectedVideo].duration}</span>
                        <span>•</span>
                        <span>{videos[selectedVideo].views} views</span>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-3">
                      <Button 
                        variant="outline" 
                        className="flex-1"
                        onClick={() => setSelectedVideo(null)}
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Weekly Tips */}
      <Card className="border-blue-300 bg-gradient-to-r from-blue-100 to-yellow-100 shadow-lg">
        <CardHeader>
          <CardTitle>This Week's Focus</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-white rounded-lg">
            <h3 className="text-slate-900 mb-2">Hydration is Key</h3>
            <p className="text-sm text-slate-600 mb-3">
              During radiation therapy, staying hydrated helps flush out toxins and reduces side effects. 
              Aim for 8-10 glasses of water daily.
            </p>
            <Button variant="outline" className="w-full">
              Learn More About Hydration
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}