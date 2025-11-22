import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { profileAPI } from '@/services/api';
import { Loader2, Briefcase, Car, Utensils, Smartphone, Package } from 'lucide-react';

const schema = z.object({
  occupation: z.string().min(1, 'Please select your occupation'),
  incomeVariability: z.string().min(1, 'Please select income variability'),
  platforms: z.array(z.string()).min(1, 'Please select at least one platform'),
});

const occupations = [
  { id: 'delivery', label: 'Delivery Partner', icon: Package },
  { id: 'cab_driver', label: 'Cab Driver', icon: Car },
  { id: 'freelancer', label: 'Freelancer', icon: Briefcase },
  { id: 'shop_worker', label: 'Shop Worker', icon: Utensils },
  { id: 'salaried', label: 'Salaried', icon: Briefcase },
  { id: 'other', label: 'Other', icon: Smartphone },
];

const platforms = [
  'Swiggy', 'Zomato', 'Uber', 'Ola', 'Rapido', 'Amazon Flex', 
  'Flipkart', 'BigBasket', 'Dunzo', 'Urban Company', 'Freelancer.com', 'Upwork'
];

const incomeVariabilityOptions = [
  { id: 'very_high', label: 'Very High (Changes daily)', description: 'Income varies significantly day to day' },
  { id: 'high', label: 'High (Weekly changes)', description: 'Income changes week to week' },
  { id: 'medium', label: 'Medium (Monthly changes)', description: 'Some monthly variation' },
  { id: 'low', label: 'Low (Mostly stable)', description: 'Fairly consistent income' },
];

export default function WorkProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      occupation: '',
      incomeVariability: '',
      platforms: [],
    },
  });

  const selectedPlatforms = form.watch('platforms');

  const togglePlatform = (platform: string) => {
    const current = selectedPlatforms;
    const updated = current.includes(platform)
      ? current.filter(p => p !== platform)
      : [...current, platform];
    form.setValue('platforms', updated);
  };

  const handleSubmit = async (data: z.infer<typeof schema>) => {
    setLoading(true);
    try {
      await profileAPI.updateWork(data);
      toast.success('Work profile updated successfully!');
      navigate('/onboarding/goals');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update work profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">How do you earn?</CardTitle>
          <CardDescription>
            Tell us about your work so we can provide personalized financial advice
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              {/* Occupation Selection */}
              <FormField
                control={form.control}
                name="occupation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">What's your main occupation?</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-2 gap-3">
                        {occupations.map((occupation) => {
                          const Icon = occupation.icon;
                          return (
                            <Button
                              key={occupation.id}
                              type="button"
                              variant={field.value === occupation.id ? "default" : "outline"}
                              className="h-auto p-4 flex flex-col items-center space-y-2"
                              onClick={() => field.onChange(occupation.id)}
                            >
                              <Icon className="w-6 h-6" />
                              <span className="text-sm">{occupation.label}</span>
                            </Button>
                          );
                        })}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Platforms Selection */}
              <FormField
                control={form.control}
                name="platforms"
                render={() => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Which platforms do you work with?</FormLabel>
                    <FormControl>
                      <div className="flex flex-wrap gap-2">
                        {platforms.map((platform) => (
                          <Badge
                            key={platform}
                            variant={selectedPlatforms.includes(platform) ? "default" : "outline"}
                            className="cursor-pointer px-3 py-2 text-sm"
                            onClick={() => togglePlatform(platform)}
                          >
                            {platform}
                          </Badge>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Income Variability */}
              <FormField
                control={form.control}
                name="incomeVariability"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">How much does your income vary?</FormLabel>
                    <FormControl>
                      <div className="space-y-3">
                        {incomeVariabilityOptions.map((option) => (
                          <Button
                            key={option.id}
                            type="button"
                            variant={field.value === option.id ? "default" : "outline"}
                            className="w-full h-auto p-4 flex flex-col items-start text-left"
                            onClick={() => field.onChange(option.id)}
                          >
                            <div className="font-medium">{option.label}</div>
                            <div className="text-sm text-muted-foreground">{option.description}</div>
                          </Button>
                        ))}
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
                Next: Set Goals & Worries
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}