'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generateQuestions } from './actions';
import BlinkingCursor from '@/components/blinking-cursor';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import Link from 'next/link';

const formSchema = z.object({
  resumeText: z.string().min(100, { message: 'Resume text must be at least 100 characters.' }),
  roleType: z.string().min(2, { message: 'Role type is required.' }),
  companyFocus: z.string().min(2, { message: 'Company focus is required.' }),
  skillAreas: z.string().min(2, { message: 'Skill areas are required.' }),
});

export default function NewInterviewPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(true);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      resumeText: '',
      roleType: '',
      companyFocus: '',
      skillAreas: '',
    },
  });

  useEffect(() => {
    const fetchProfileData = async () => {
        if(loading) return;
        setIsProfileLoading(true);

        let resume = '';
        if (user) {
            try {
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    resume = userData.resumeText || '';
                }
            } catch (error) {
                console.error("Failed to fetch user profile:", error);
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: "Could not load your profile data."
                });
            }
        } else {
            // Ghost mode
            resume = sessionStorage.getItem('ghostResume') || '';
        }

        if (resume) {
            form.setValue('resumeText', resume);
        } else if (!user) {
             toast({
                title: "No Resume Found",
                description: "You're in Ghost Mode without a resume. Please go back to provide one.",
            });
             router.push('/profile/setup');
        }
        setIsProfileLoading(false);
    };
    fetchProfileData();
  }, [user, loading, form, router, toast]);
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsGenerating(true);
    try {
      const questions = await generateQuestions(values);

      if (user) {
        // Logged-in user: save to Firestore and redirect
        const interviewData = {
          userId: user.uid,
          config: {
            roleType: values.roleType,
            companyFocus: values.companyFocus,
            skillAreas: values.skillAreas,
          },
          resumeText: values.resumeText,
          questions,
          createdAt: serverTimestamp(),
        };
        const docRef = await addDoc(collection(db, 'interviews'), interviewData);
        toast({
          title: "Success!",
          description: "Your interview questions have been generated and saved.",
        });
        router.push(`/interview/${docRef.id}`);
      } else {
        // Ghost user: store in session storage and redirect
        const ghostInterview = {
            config: {
                roleType: values.roleType,
                companyFocus: values.companyFocus,
                skillAreas: values.skillAreas,
            },
            questions,
        };
        sessionStorage.setItem('ghostInterview', JSON.stringify(ghostInterview));
        router.push('/interview/ghost');
      }

    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: 'There was an error generating your interview. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  }

  if (loading || isProfileLoading) {
    return <div>Loading session and profile...</div>;
  }

  return (
    <>
    {!user && (
      <Alert className="mb-8 border-primary/50 text-primary">
        <Terminal className="h-4 w-4" />
        <AlertTitle>You are in Ghost Mode</AlertTitle>
        <AlertDescription>
          Your session will not be saved. <Link href="/signup" className="underline">Sign up</Link> to save your progress.
        </AlertDescription>
      </Alert>
    )}
    <Card className="border-primary/50 shadow-[0_0_20px_theme(colors.primary/0.3)]">
      <CardHeader>
        <CardTitle className="text-2xl flex items-center">
          New Interview Session
          <BlinkingCursor />
        </CardTitle>
        <CardDescription>Configure your mock interview parameters. The AI will tailor questions based on your profile.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="resumeText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>&gt; Your resume text (from profile)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Your resume text will be loaded here..."
                      className="min-h-[200px]"
                      {...field}
                      disabled
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="roleType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>&gt; Role Type</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Senior Product Manager" {...field} disabled={isGenerating} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="companyFocus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>&gt; Company Focus</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., B2B SaaS, AI/ML" {...field} disabled={isGenerating} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="skillAreas"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>&gt; Skill Areas to Test</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Product Strategy, Execution" {...field} disabled={isGenerating} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" size="lg" disabled={isGenerating || isProfileLoading}>
              {isGenerating ? 'Generating Questions...' : 'Start Interview'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
    </>
  );
}
