import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { profileAPI } from '@/services/api';
import { Loader2, Home, CreditCard, ShoppingCart, GraduationCap, Shield, Target } from 'lucide-react';

const schema = z.object({
  biggestWorry: z.string().min(1, 'Please select your biggest worry'),
  worryAmount: z.string().optional(),
  worryDueDate: z.string().optional(),
  goals: z.array(z.object({
    type: z.string(),
    label: z.string(),
    selected: z.boolean(),
  })),
});

const worries = [
  { id: 'rent', label: 'Rent Payment', icon: Home, needsAmount: true, needsDate: true },
  { id: 'emi', label: 'EMI/Loan Payment', icon: CreditCard, needsAmount: true, needsDate: true },
  { id: 'daily_expenses', label: 'Daily Expenses', icon: ShoppingCart, needsAmount: false, needsDate: false },
  { id: 'school_fees', label: 'School Fees', icon: GraduationCap, needsAmount: true, needsDate: true },
  { id: 'medical', label: 'Medical Emergency', icon: Shield, needsAmount: false, needsDate: false },
  { id: 'other', label: 'Other', icon: Target, needsAmount: false, needsDate: false },
];

const goalOptions = [
  { type: 'rent_security', label: "Don't miss rent", description: 'Always have rent money ready' },
  { type: 'emergency_fund', label: 'Create small emergency fund', description: 'Save for unexpected expenses' },
  { type: 'stable_income', label: 'Stabilize income', description: 'Reduce day-to-day income swings' },
  { type: 'debt_free', label: 'Become debt-free', description: 'Pay off loans and EMIs' },
  { type: 'save_for_family', label: 'Save for family', description: 'Build savings for family needs' },
  { type: 'grow_business', label: 'Grow my work', description: 'Invest in better equipment or skills' },
];

export default function GoalsWorries() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      biggestWorry: '',
      worryAmount: '',
      worryDueDate: '',
      goals: goalOptions.map(goal => ({
        type: goal.type,
        label: goal.label,
        selected: false,
      })),
    },
  });

  const selectedWorry = form.watch('biggestWorry');
  const currentWorry = worries.find(w => w.id === selectedWorry);

  const handleGoalToggle = (index: number) => {
    const goals = form.getValues('goals');
    goals[index].selected = !goals[index].selected;
    form.setValue('goals', goals);
  };

  const handleSubmit = async (data: z.infer<typeof schema>) => {
    setLoading(true);
    try {
      const selectedGoals = data.goals.filter(goal => goal.selected);
      
      await profileAPI.updateGoals({
        biggestWorry: data.biggestWorry,
        worryAmount: data.worryAmount,
        worryDueDate: data.worryDueDate,
        goals: selectedGoals,
      });

      toast.success('Profile setup completed!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update goals and worries');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Your worries & goals</CardTitle>
          <CardDescription>
            Help us understand your financial priorities so we can guide you better
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              {/* Biggest Worry */}
              <FormField
                control={form.control}
                name="biggestWorry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">What's your biggest financial worry this month?</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {worries.map((worry) => {
                          const Icon = worry.icon;
                          return (
                            <Button
                              key={worry.id}
                              type="button"
                              variant={field.value === worry.id ? "default" : "outline"}
                              className="h-auto p-4 flex items-center space-x-3 text-left"
                              onClick={() => field.onChange(worry.id)}
                            >
                              <Icon className="w-5 h-5" />
                              <span>{worry.label}</span>
                            </Button>
                          );
                        })}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Worry Details */}
              {currentWorry?.needsAmount && (
                <FormField
                  control={form.control}
                  name="worryAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>How much is the {currentWorry.label.toLowerCase()}?</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Enter amount in ₹"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {currentWorry?.needsDate && (
                <FormField
                  control={form.control}
                  name="worryDueDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>What day of the month is it due?</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          max="31"
                          placeholder="Day (1-31)"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Goals Selection */}
              <FormField
                control={form.control}
                name="goals"
                render={() => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">What are your financial goals? (Select all that apply)</FormLabel>
                    <FormControl>
                      <div className="space-y-3">
                        {goalOptions.map((goal, index) => {
                          const isSelected = form.watch(`goals.${index}.selected`);
                          return (
                            <div
                              key={goal.type}
                              className={`flex items-start space-x-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                                isSelected 
                                  ? 'border-primary bg-primary/5' 
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                              onClick={() => handleGoalToggle(index)}
                            >
                              <Checkbox
                                checked={isSelected}
                                onChange={() => handleGoalToggle(index)}
                              />
                              <div className="flex-1">
                                <div className="font-medium">{goal.label}</div>
                                <div className="text-sm text-muted-foreground">{goal.description}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Finish Setup & Go to Dashboard
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}