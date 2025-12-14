import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Utensils, CheckCircle2, AlertTriangle, XCircle, ShoppingCart, Pill, BookOpen, Droplets } from 'lucide-react';
import { Checkbox } from './ui/checkbox';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function Nutrition() {
  const [selectedMeal, setSelectedMeal] = useState<number | null>(null);
  const [showHydrationDialog, setShowHydrationDialog] = useState(false);

  const handleSavePreferences = () => {
    alert('Dietary preferences saved successfully! Your meal recommendations will be updated.');
  };

  const handleViewFullPlan = () => {
    alert('Opening your complete 7-day meal plan with shopping lists and recipes!');
  };

  const recommendedMeals = [
    { name: 'Grilled Salmon with Vegetables', calories: 450, protein: '35g', benefits: 'High in omega-3, anti-inflammatory' },
    { name: 'Quinoa Bowl with Chickpeas', calories: 380, protein: '18g', benefits: 'High fiber, easy digestion' },
    { name: 'Chicken & Brown Rice', calories: 420, protein: '32g', benefits: 'Lean protein, sustained energy' },
    { name: 'Vegetable Soup with Lentils', calories: 280, protein: '15g', benefits: 'Hydrating, nutrient-rich' },
  ];

  const foodCategories = {
    encouraged: [
      'Tomatoes (lycopene)',
      'Fatty fish (salmon, mackerel)',
      'Green tea',
      'Cruciferous vegetables',
      'Berries',
      'Nuts (walnuts, almonds)',
      'Whole grains',
    ],
    limit: [
      'Red meat',
      'Dairy products',
      'Alcohol',
      'High-fat foods',
      'Processed foods',
      'Sugary drinks',
    ],
    avoid: [
      'Excessive calcium supplements',
      'Highly processed meats',
      'Trans fats',
      'Excessive salt',
    ],
  };

  const supplements = [
    { name: 'Vitamin D', status: 'recommended', note: 'Support bone health during treatment' },
    { name: 'Omega-3', status: 'beneficial', note: 'Anti-inflammatory properties' },
    { name: 'High-dose Vitamin E', status: 'caution', note: 'May interfere with treatment' },
    { name: 'Excessive Selenium', status: 'avoid', note: 'May be harmful in high doses' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 pt-6">
      <div className="p-6 bg-gradient-to-r from-yellow-100 via-blue-100 to-yellow-100 rounded-2xl border border-yellow-300 shadow-lg">
        <h1 className="text-slate-900">Nutrition Guide</h1>
        <p className="text-slate-600">Prostate-specific dietary recommendations</p>
      </div>

      {/* Recommended Meals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Utensils className="size-5" />
            Recommended Meals
          </CardTitle>
          <CardDescription>Nutritionist-approved meals for your treatment phase</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {recommendedMeals.map((meal, index) => (
            <Dialog key={index}>
              <DialogTrigger asChild>
                <div className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-slate-900">{meal.name}</p>
                    <BookOpen className="size-4 text-blue-600" />
                  </div>
                  <div className="flex gap-4 text-sm text-slate-600">
                    <span>{meal.calories} cal</span>
                    <span>{meal.protein} protein</span>
                  </div>
                  <p className="text-sm text-blue-700 mt-2">{meal.benefits}</p>
                </div>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{meal.name}</DialogTitle>
                  <DialogDescription>Recipe details and nutritional information</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-slate-900 mb-2">Ingredients</h3>
                    <ul className="space-y-1 text-slate-600 text-sm">
                      <li>• 200g salmon fillet</li>
                      <li>• 150g mixed vegetables</li>
                      <li>• 1 tbsp olive oil</li>
                      <li>• Herbs and spices</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-slate-900 mb-2">Instructions</h3>
                    <ol className="space-y-1 text-slate-600 text-sm list-decimal list-inside">
                      <li>Preheat oven to 180°C</li>
                      <li>Season salmon with herbs</li>
                      <li>Roast vegetables with olive oil</li>
                      <li>Grill salmon for 12-15 minutes</li>
                    </ol>
                  </div>
                  <Button className="w-full">Add Ingredients to Shopping List</Button>
                </div>
              </DialogContent>
            </Dialog>
          ))}
        </CardContent>
      </Card>

      {/* Food Categories */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle>Prostate-Specific Food Guide</CardTitle>
          <CardDescription>What to eat and what to avoid</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="encouraged">
            <TabsList className="grid grid-cols-3 w-full">
              <TabsTrigger value="encouraged">Encouraged</TabsTrigger>
              <TabsTrigger value="limit">Limit</TabsTrigger>
              <TabsTrigger value="avoid">Avoid</TabsTrigger>
            </TabsList>
            <TabsContent value="encouraged" className="space-y-3 mt-4">
              {foodCategories.encouraged.map((food, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gradient-to-r from-yellow-100 to-yellow-50 rounded-lg border border-yellow-300">
                  <CheckCircle2 className="size-5 text-yellow-700 shrink-0" />
                  <span className="text-slate-900">{food}</span>
                </div>
              ))}
            </TabsContent>
            <TabsContent value="limit" className="space-y-3 mt-4">
              {foodCategories.limit.map((food, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-100 to-blue-50 rounded-lg border border-blue-300">
                  <AlertTriangle className="size-5 text-blue-700 shrink-0" />
                  <span className="text-slate-900">{food}</span>
                </div>
              ))}
            </TabsContent>
            <TabsContent value="avoid" className="space-y-3 mt-4">
              {foodCategories.avoid.map((food, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-200 to-blue-100 rounded-lg border border-blue-400">
                  <XCircle className="size-5 text-blue-800 shrink-0" />
                  <span className="text-slate-900">{food}</span>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Supplement Checker */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <Pill className="size-5" />
            Supplement Checker
          </CardTitle>
          <CardDescription>Check if supplements are safe during treatment</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {supplements.map((supplement, index) => (
            <div key={index} className="p-3 border border-slate-200 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <p className="text-slate-900">{supplement.name}</p>
                <Badge
                  variant={
                    supplement.status === 'recommended'
                      ? 'default'
                      : supplement.status === 'beneficial'
                      ? 'secondary'
                      : supplement.status === 'caution'
                      ? 'outline'
                      : 'outline'
                  }
                  className={
                    supplement.status === 'recommended'
                      ? 'bg-yellow-500'
                      : supplement.status === 'beneficial'
                      ? 'bg-blue-600'
                      : supplement.status === 'caution'
                      ? 'border-blue-700 text-blue-700'
                      : 'border-slate-600 text-slate-600'
                  }
                >
                  {supplement.status}
                </Badge>
              </div>
              <p className="text-sm text-slate-600">{supplement.note}</p>
            </div>
          ))}
          <Button variant="outline" className="w-full">Check Another Supplement</Button>
        </CardContent>
      </Card>

      {/* Shopping List */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="size-5" />
            Grocery List
          </CardTitle>
          <CardDescription>Items for this week's meal plan</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {['Salmon (2 fillets)', 'Mixed vegetables', 'Quinoa (500g)', 'Chickpeas (2 cans)', 'Brown rice', 'Tomatoes', 'Green tea', 'Berries'].map((item, index) => (
            <div key={index} className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg">
              <Checkbox />
              <span className="text-slate-900">{item}</span>
            </div>
          ))}
          <Button variant="outline" className="w-full">Export Shopping List</Button>
        </CardContent>
      </Card>

      {/* Hydration Dialog */}
      <Dialog open={showHydrationDialog} onOpenChange={setShowHydrationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Stay Hydrated</DialogTitle>
            <DialogDescription>Essential hydration information for prostate health</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <h3 className="text-slate-900 mb-2">Why Hydration is Important</h3>
              <p className="text-sm text-slate-600">Staying hydrated is crucial for maintaining overall health and supporting your treatment. It helps in flushing out toxins, maintaining kidney function, and keeping your body's systems running smoothly.</p>
            </div>
            <div>
              <h3 className="text-slate-900 mb-2">How Much Water to Drink</h3>
              <p className="text-sm text-slate-600">The general recommendation is to drink about 2.7 liters (11.5 cups) of water per day for women and 3.7 liters (15.5 cups) for men. However, this can vary based on your activity level, climate, and health conditions.</p>
            </div>
            <div>
              <h3 className="text-slate-900 mb-2">Tips for Staying Hydrated</h3>
              <ul className="space-y-1 text-slate-600 text-sm">
                <li>• Carry a water bottle with you throughout the day.</li>
                <li>• Add fruits or herbs to your water for flavor.</li>
                <li>• Drink water before, during, and after exercise.</li>
                <li>• Avoid sugary drinks and excessive caffeine.</li>
              </ul>
            </div>
          </div>
          <Button className="w-full" onClick={() => setShowHydrationDialog(false)}>Close</Button>
        </DialogContent>
      </Dialog>

      {/* Hydration Button */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <Droplets className="size-5" />
            Hydration Tips
          </CardTitle>
          <CardDescription>Stay hydrated for optimal health</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full" onClick={() => setShowHydrationDialog(true)}>Learn More</Button>
        </CardContent>
      </Card>
    </div>
  );
}