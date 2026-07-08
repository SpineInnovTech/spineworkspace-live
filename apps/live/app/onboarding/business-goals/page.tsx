'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@radix-ui/react-checkbox';
import { ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

const goals = [
  'Improve team productivity',
  'Better data visibility',
  'Automate repetitive tasks',
  'Centralize customer data',
  'Real-time reporting',
  'Reduce manual work',
  'Improve decision-making',
  'Streamline workflows',
];

export default function BusinessGoalsPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(['Improve team productivity']);
  const [loading, setLoading] = useState(false);

  const toggleGoal = (goal: string) => {
    setSelected((prev) =>
      prev.includes(goal)
        ? prev.filter((g) => g !== goal)
        : [...prev, goal]
    );
  };

  const handleNext = () => {
    setLoading(true);
    setTimeout(() => {
      router.push('/onboarding/integration');
    }, 500);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">What are your business goals?</h2>
        <p className="text-slate-600 mt-2">Select all that apply (select at least one)</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {goals.map((goal) => (
          <Card
            key={goal}
            className="p-4 cursor-pointer border-2 transition-all hover:border-blue-400"
            onClick={() => toggleGoal(goal)}
          >
            <div className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                selected.includes(goal)
                  ? 'bg-blue-600 border-blue-600'
                  : 'border-slate-300'
              }`}>
                {selected.includes(goal) && (
                  <span className="text-white text-xs">✓</span>
                )}
              </div>
              <span className="font-medium text-slate-900">{goal}</span>
            </div>
          </Card>
        ))}
      </div>

      <Button
        size="lg"
        className="w-full"
        onClick={handleNext}
        disabled={loading || selected.length === 0}
      >
        {loading ? 'Continuing...' : 'Next: Connect Systems'} <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}
