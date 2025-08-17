
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { generateQuestions } from '../new/actions';
import BlinkingCursor from '@/components/blinking-cursor';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, ArrowLeft, Bot, Briefcase, Building, Settings, Sparkles, Wand2 } from 'lucide-react';

const formSchema = z.object({
  interviewType: z.string({ required_error: 'Please select an interview type.' }),
  roleType: z.string({ required_error: 'Please select a role.' }),
  companyContext: z.string().default('General'),
  coachingMode: z.boolean().default(false),
  difficulty: z.string().default('Intermediate'),
  interviewerPersona: z.string().default('Senior Product Manager'),
});

type FormValues = z.infer<typeof formSchema>;

export default function ConfigureInterviewPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [resumeText, setResumeText] = useState('');

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      interviewType: 'Full Interview',
      roleType: 'General Product Manager',
      companyContext: 'General',
      coachingMode: false,
      difficulty: 'Intermediate',
      interviewerPersona: 'Senior Product Manager',
    },
  });
  
  useEffect(() => {
    let resume = '';
    if (user) {
        const fetchProfileData = async () => {
            try {
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    resume = userData.resumeText || '';
                }
                 if (!resume) {
                    toast({ title: "Resume Missing", description: "You don't have a resume saved. Please set up your profile." });
                    router.push('/profile/setup');
                 } else {
                    setResumeText(resume);
                 }
            } catch (error) {
                console.error("Failed to fetch user profile:", error);
            }
        };
        fetchProfileData();
    } else {
        // Ghost mode
        resume = sessionStorage.getItem('ghostResume') || '';
        if (!resume) {
            toast({ title: "No Resume Found", description: "You need to provide a resume to start a ghost session." });
            router.push('/profile/setup');
        } else {
            setResumeText(resume);
        }
    }
  }, [user, router, toast]);

  const { watch } = form;
  const watchInterviewType = watch('interviewType');

  const getPreview = () => {
    let preview = { questions: '8-12', time: '25-35 minutes', points: ['Mixed question types'] };
    switch (watchInterviewType) {
        case 'RCA':
            preview = { questions: '3-5', time: '15-25 minutes', points: ['Deep-dive on a single problem', 'Focus on structured thinking'] };
            break;
        case 'Product Sense':
            preview = { questions: '2-4', time: '20-30 minutes', points: ['Focus on user empathy and creativity', 'Evaluating a new product idea'] };
            break;
    }
    return preview;
  }

  async function onSubmit(values: FormValues) {
    setIsGenerating(true);
    try {
      const generationInput = {
        resumeText: resumeText,
        roleType: values.roleType,
        companyFocus: values.companyContext,
        skillAreas: values.interviewType,
      };

      const questionsResult = await generateQuestions(generationInput);
      const questions = questionsResult.split('\n').filter(q => q.trim() !== '');

      const interviewConfig = { ...values };

      if (user) {
        const interviewData = {
          userId: user.uid,
          config: interviewConfig,
          resumeText,
          questions,
          status: 'started',
          createdAt: serverTimestamp(),
        };
        const docRef = await addDoc(collection(db, 'interviews'), interviewData);
        toast({ title: "Success!", description: "Your interview is ready. Starting session..." });
        router.push(`/interview/${docRef.id}/live`);
      } else {
        // For ghost mode, we don't save to DB. We just proceed.
        // We'll need to pass this data to the live page, maybe via session storage or query params.
        // For now, let's just log it and redirect. A proper implementation would pass the data.
        console.log("Ghost mode interview started with config:", { config: interviewConfig, questions });
        toast({ title: "Ghost Session Started", description: "Note: Progress will not be saved." });
        // This is a simplified flow. A real implementation would need to handle this state.
        alert("Ghost mode live interview not fully implemented. See console for data.");
        // router.push(`/interview/ghost/live`);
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

  if (loading) return <div>Loading session...</div>;

  return (
    <div className="max-w-4xl mx-auto">
       <Button asChild variant="ghost" className="mb-6 px-0">
        <Link href={user ? "/dashboard" : "/"}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {user ? 'Back to Dashboard' : 'Back to Home'}
        </Link>
      </Button>

      {!user && (
        <Alert className="mb-8 border-primary/50 text-primary">
          <Terminal className="h-4 w-4" />
          <AlertTitle>You are in Ghost Mode</AlertTitle>
          <AlertDescription>
            Your session will not be saved. <Link href="/signup" className="underline">Sign up</Link> to save your progress.
          </AlertDescription>
        </Alert>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2 flex items-center">
            Configure Your Interview Session <BlinkingCursor />
        </h1>
        <p className="text-muted-foreground">Tailor the AI to your specific interview needs.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-8">
                    {/* Interview Type */}
                    <Card className="border-primary/30">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Wand2/>Interview Type</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <FormField control={form.control} name="interviewType" render={({ field }) => (
                                <FormItem>
                                <FormControl>
                                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="gap-4">
                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                            <FormControl><RadioGroupItem value="Full Interview" /></FormControl>
                                            <FormLabel className="font-normal">Full Interview <span className="text-muted-foreground text-xs">- A complete PM interview experience</span></FormLabel>
                                        </FormItem>
                                        <p className="text-sm font-medium text-muted-foreground mt-2">Deep-Dives</p>
                                        <FormItem className="flex items-center space-x-3 space-y-0 pl-4">
                                            <FormControl><RadioGroupItem value="RCA" /></FormControl>
                                            <FormLabel className="font-normal">Focus: Root Cause Analysis</FormLabel>
                                        </FormItem>
                                        <FormItem className="flex items-center space-x-3 space-y-0 pl-4">
                                            <FormControl><RadioGroupItem value="Product Sense" /></FormControl>
                                            <FormLabel className="font-normal">Focus: Product Sense</FormLabel>
                                        </FormItem>
                                    </RadioGroup>
                                </FormControl><FormMessage /></FormItem>
                            )} />
                        </CardContent>
                    </Card>

                    {/* Role & Company */}
                    <Card className="border-primary/30">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Briefcase/>Role & Company</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <FormField control={form.control} name="roleType" render={({ field }) => (
                                <FormItem><FormLabel>&gt; Role Target</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a role" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {['General Product Manager', 'Growth PM', 'Platform PM', 'Technical PM', 'Senior PM', 'Principal PM'].map(role => (
                                            <SelectItem key={role} value={role}>{role}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="companyContext" render={({ field }) => (
                                <FormItem><FormLabel>&gt; Company Context (Optional)</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a context" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                         {['General', 'Big Tech', 'Startup', 'Fintech', 'E-commerce', 'Healthcare Tech'].map(ctx => (
                                            <SelectItem key={ctx} value={ctx}>{ctx}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select><FormMessage /></FormItem>
                            )} />
                        </CardContent>
                    </Card>
                </div>
                
                <div className="space-y-8">
                     {/* Interviewer & Settings */}
                    <Card className="border-primary/30">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Bot/>AI Interviewer</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <FormField control={form.control} name="interviewerPersona" render={({ field }) => (
                                <FormItem><FormLabel>&gt; Interviewer Persona</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a persona" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {['Senior Product Manager', 'Director of Product', 'VP of Product'].map(p => (
                                            <SelectItem key={p} value={p}>{p}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select><FormMessage /></FormItem>
                            )} />
                             <FormField control={form.control} name="difficulty" render={({ field }) => (
                                <FormItem><FormLabel>&gt; Difficulty Level</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select difficulty" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        {['Beginner', 'Intermediate', 'Advanced'].map(d => (
                                            <SelectItem key={d} value={d}>{d}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="coachingMode" render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-primary/20 p-3 shadow-sm">
                                    <div className="space-y-0.5"><FormLabel>Coaching Mode</FormLabel>
                                    <p className="text-xs text-muted-foreground">Get hints when you're stuck.</p></div>
                                    <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                </FormItem>
                            )} />
                        </CardContent>
                    </Card>

                    {/* Preview */}
                     <Card className="border-primary/30 bg-primary/5">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Sparkles/>Preview</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                           <p><strong>Est. Questions:</strong> {getPreview().questions}</p>
                           <p><strong>Est. Time:</strong> {getPreview().time}</p>
                           <p><strong>Focus:</strong></p>
                           <ul className="list-disc list-inside text-muted-foreground">
                                {getPreview().points.map((p,i) => <li key={i}>{p}</li>)}
                           </ul>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="flex justify-end gap-4 mt-8">
                {user && <Button type="button" variant="outline" disabled={isGenerating}>Save as Default</Button>}
                <Button type="submit" size="lg" disabled={isGenerating || !resumeText}>
                    {isGenerating ? 'Generating Your Interview...' : 'Start Interview'}
                </Button>
            </div>
        </form>
      </Form>
    </div>
  );
}
