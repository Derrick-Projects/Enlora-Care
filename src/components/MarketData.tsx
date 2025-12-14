import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export function MarketData() {
  const chartData = [
    {
      name: 'Annual Prostate Cancer Cases',
      value: 67000,
      color: '#1d4ed8',
    },
    {
      name: 'Total Living With Prostate Cancer',
      value: 600000,
      color: '#eab308',
    },
    {
      name: 'Elderly Men Living Alone (65+)',
      value: 3400000,
      color: '#2563eb',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 pt-6">
      <div className="p-6 bg-gradient-to-r from-blue-100 via-yellow-100 to-blue-100 rounded-2xl border border-blue-300 shadow-lg">
        <h1 className="text-slate-900">Market Opportunity</h1>
        <p className="text-slate-600">Prostate Cancer & Digital Care in Germany</p>
      </div>

      {/* Bar Chart */}
      <Card className="border-blue-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-100 to-yellow-100">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="size-5" />
            Market Opportunity (Germany)
          </CardTitle>
          <CardDescription>Understanding the scale of opportunity for digital prostate cancer care</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45} 
                textAnchor="end" 
                height={100}
                interval={0}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                tickFormatter={(value) => {
                  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                  return value;
                }}
              />
              <Tooltip 
                formatter={(value: number) => value.toLocaleString()}
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0' }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-blue-300 bg-gradient-to-br from-blue-100 to-blue-50 shadow-lg">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-blue-900 mb-2">Annual Cases</p>
              <p className="text-blue-700">67,000</p>
              <p className="text-sm text-blue-700 mt-2">New prostate cancer diagnoses per year in Germany</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-yellow-300 bg-gradient-to-br from-yellow-100 to-yellow-50 shadow-lg">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-yellow-900 mb-2">Total Living With Cancer</p>
              <p className="text-yellow-700">600,000</p>
              <p className="text-sm text-yellow-700 mt-2">Men currently living with prostate cancer</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-400 bg-gradient-to-br from-blue-200 to-blue-100 shadow-lg">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-blue-900 mb-2">Elderly Men Alone</p>
              <p className="text-blue-700">3.4M</p>
              <p className="text-sm text-blue-700 mt-2">Men 65+ living alone, needing support</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Market Insights */}
      <Card className="border-yellow-300 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-yellow-100 to-blue-100">
          <CardTitle>Key Insights</CardTitle>
          <CardDescription>Why digital care solutions are critical</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 border-l-4 border-blue-600 bg-gradient-to-r from-blue-100 to-blue-50 rounded-r-lg">
            <p className="text-slate-900 mb-2">Growing Patient Population</p>
            <p className="text-sm text-slate-600">
              With 67,000 new cases annually and 600,000 living with the disease, there's a significant and growing need for continuous care management.
            </p>
          </div>

          <div className="p-4 border-l-4 border-yellow-500 bg-gradient-to-r from-yellow-100 to-yellow-50 rounded-r-lg">
            <p className="text-slate-900 mb-2">Aging Population Challenge</p>
            <p className="text-sm text-slate-600">
              3.4 million elderly men living alone face barriers to traditional healthcare access, making digital solutions essential.
            </p>
          </div>

          <div className="p-4 border-l-4 border-blue-700 bg-gradient-to-r from-blue-100 to-blue-50 rounded-r-lg">
            <p className="text-slate-900 mb-2">Treatment Support Needs</p>
            <p className="text-sm text-slate-600">
              Radiation and other treatments require frequent monitoring, transportation, and emotional support - areas where digital tools excel.
            </p>
          </div>

          <div className="p-4 border-l-4 border-yellow-600 bg-gradient-to-r from-yellow-100 to-blue-50 rounded-r-lg">
            <p className="text-slate-900 mb-2">PRO Data Value</p>
            <p className="text-sm text-slate-600">
              Patient-reported outcomes improve care quality and contribute to research, benefiting both individuals and the broader medical community.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}