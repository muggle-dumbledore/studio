
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { UploadCloud, FileText, Trash2, PlusCircle, Ghost, Terminal } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const workExperienceSchema = z.object({
  company: z.string().min(1, 'Company is required'),
  role: z.string().min(1, 'Role is required'),
  duration: z.string().min(1, 'Duration is required'),
  description: z.string().min(1, 'Description is required'),
});

const educationSchema = z.object({
  institution: z.string().min(1, 'Institution is required'),
  degree: z.string().min(1, 'Degree is required'),
  year: z.string().min(1, 'Year is required'),
});

const profileSchema = z.object({
  fullName: z.string().min(2, 'Full name is required.'),
  email: z.string().email().optional(),
  resumeText: z.string().min(1, 'Pasting resume text or parsing a file is required.'),
  workExperience: z.array(workExperienceSchema),
  skills: z.array(z.string()),
  education: z.array(educationSchema),
  industries: z.array(z.string()),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const MOCK_PARSED_DATA = {
    fullName: 'Jane Doe',
    workExperience: [
        { company: 'Tech Solutions Inc.', role: 'Senior Product Manager', duration: '2020 - Present', description: 'Led the development of a new SaaS product, increasing user engagement by 25%.' },
        { company: 'Innovate Corp.', role: 'Product Manager', duration: '2018 - 2020', description: 'Managed the product lifecycle for a mobile application, from ideation to launch.' }
    ],
    skills: ['Product Strategy', 'Agile Methodologies', 'User Research', 'Roadmap Planning', 'Data Analysis'],
    education: [
        { institution: 'State University', degree: 'B.S. in Computer Science', year: '2018' }
    ],
    industries: ['B2B SaaS', 'AI/ML', 'Fintech']
};


export default function ProfileSetupPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parsingStep, setParsingStep] = useState('');
  
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: '',
      email: '',
      resumeText: '',
      workExperience: [],
      skills: [],
      education: [],
      industries: [],
    },
  });

  const { fields: workFields, append: appendWork, remove: removeWork } = useFieldArray({ control: form.control, name: "workExperience" });
  const { fields: eduFields, append: appendEdu, remove: removeEdu } = useFieldArray({ control: form.control, name: "education" });

  useEffect(() => {
    if (user) {
      form.setValue('email', user.email || '');
    }
  }, [user, form]);
  
  const handleProceedAsGuest = () => {
    // In a real scenario, you might store this in session storage
    // and then navigate to the new interview page.
    const resumeText = form.getValues('resumeText');
    if (!resumeText) {
        toast({
            variant: 'destructive',
            title: 'Resume is required',
            description: 'Please paste your resume text to proceed in Ghost Mode.'
        });
        return;
    }
    // For now, just navigating with the concept.
    // We'll pass the data later.
    sessionStorage.setItem('ghostResume', resumeText);
    router.push('/interview/new');
  }

  const handleParseResume = async () => {
    setIsParsing(true);
    setParsingStep('Parsing your resume...');
    await new Promise(res => setTimeout(res, 1500));
    setParsingStep('Extracting experience...');
    await new Promise(res => setTimeout(res, 1500));
    
    // Simulate parsing
    form.reset({
        ...form.getValues(),
        ...MOCK_PARSED_DATA,
        email: user?.email || '',
    });
    
    setParsingStep('Parsing complete!');
    await new Promise(res => setTimeout(res, 1000));
    setIsParsing(false);
    setParsingStep('');
  };
  
  const handleAddTag = (field: 'skills' | 'industries', e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        const value = e.currentTarget.value.trim();
        if (value) {
            const currentTags = form.getValues(field);
            if (!currentTags.includes(value)) {
                form.setValue(field, [...currentTags, value]);
            }
            e.currentTarget.value = '';
        }
    }
  };

  const handleRemoveTag = (field: 'skills' | 'industries', tagToRemove: string) => {
    const currentTags = form.getValues(field);
    form.setValue(field, currentTags.filter(tag => tag !== tagToRemove));
  };


  async function onSubmit(values: ProfileFormValues) {
    if (!user) {
        handleProceedAsGuest();
        return;
    }
    setIsSaving(true);
    try {
        await setDoc(doc(db, 'users', user.uid), {
            ...values,
            profileComplete: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        toast({ title: "Profile Saved!", description: "Your profile has been successfully updated." });
        router.push('/dashboard');
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Save Failed', description: 'There was an error saving your profile.' });
    } finally {
      setIsSaving(false);
    }
  }

  if (loading) {
    return <div>Initializing session...</div>;
  }
  
  return (
    <div className="max-w-4xl mx-auto">
         {!user && (
            <Alert className="mb-8 border-primary/50 text-primary bg-primary/5">
                <Terminal className="h-4 w-4" />
                <AlertTitle>You are in Ghost Mode</AlertTitle>
                <AlertDescription>
                Your profile will not be saved. <Link href="/signup" className="font-bold underline">Create an account</Link> to track your progress.
                </AlertDescription>
            </Alert>
        )}
        <div className="mb-8">
            <h1 className="text-3xl font-bold text-primary mb-2">Set Up Your Profile</h1>
            <p className="text-muted-foreground">Complete your profile to get personalized interview questions.</p>
            {user && <Progress value={50} className="w-full mt-4" />}
            {user && <p className="text-sm text-muted-foreground mt-1">Step 1 of 1: Professional Background</p>}
        </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card className="border-primary/30 mb-8">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><FileText /> Resume Input</CardTitle>
                    <CardDescription>Upload your resume or paste the text to get started. This is used to generate personalized questions.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-all">
                        <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
                        <p className="mt-4 text-muted-foreground">Drag & drop your resume here, or click to select a file.</p>
                        <p className="text-xs text-muted-foreground mt-1">Supported: PDF, DOC, DOCX</p>
                        <Input type="file" className="hidden" />
                    </div>
                    <div className="flex items-center gap-4">
                        <Separator className="flex-1" />
                        <span className="text-muted-foreground">OR</span>
                        <Separator className="flex-1" />
                    </div>
                    <FormField
                        control={form.control}
                        name="resumeText"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>&gt; Paste your resume text</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Paste your resume text here..." className="min-h-[200px]" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="button" onClick={handleParseResume} disabled={isParsing || !form.watch('resumeText')} className="w-full">
                        {isParsing ? parsingStep : 'Parse Resume & Auto-fill Profile'}
                    </Button>
                </CardContent>
            </Card>

            <h2 className="text-2xl font-bold text-primary mt-12">Review Your Profile</h2>
            <Card className="border-primary/30">
                <CardContent className="space-y-6 pt-6">
                    <FormField control={form.control} name="fullName" render={({ field }) => (
                        <FormItem>
                            <FormLabel>&gt; Full Name</FormLabel>
                            <FormControl><Input {...field} /></FormControl><FormMessage />
                        </FormItem>
                    )} />
                     {user && <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem>
                            <FormLabel>&gt; Email</FormLabel>
                            <FormControl><Input {...field} readOnly disabled /></FormControl><FormMessage />
                        </FormItem>
                    )} />}
                </CardContent>
            </Card>

            <Card className="border-primary/30">
                <CardHeader>
                    <CardTitle>Work Experience</CardTitle>
                    <CardDescription>Review your professional history.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {workFields.map((field, index) => (
                        <div key={field.id} className="p-4 border border-primary/20 rounded-lg space-y-2 relative">
                            <FormField control={form.control} name={`workExperience.${index}.role`} render={({ field }) => (
                                <FormItem><FormLabel>&gt; Role</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name={`workExperience.${index}.company`} render={({ field }) => (
                                <FormItem><FormLabel>&gt; Company</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name={`workExperience.${index}.duration`} render={({ field }) => (
                                <FormItem><FormLabel>&gt; Duration</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                             <FormField control={form.control} name={`workExperience.${index}.description`} render={({ field }) => (
                                <FormItem><FormLabel>&gt; Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2" onClick={() => removeWork(index)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => appendWork({ company: '', role: '', duration: '', description: '' })}><PlusCircle className="mr-2"/>Add Manual Entry</Button>
                </CardContent>
            </Card>
            
            <Card className="border-primary/30">
                 <CardHeader>
                    <CardTitle>Skills & Technologies</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {form.watch('skills').map(skill => (
                            <Badge key={skill} variant="secondary" className="text-base py-1 px-3">
                                {skill}
                                <button type="button" onClick={() => handleRemoveTag('skills', skill)} className="ml-2 text-primary hover:text-red-500"><Trash2 className="h-3 w-3"/></button>
                            </Badge>
                        ))}
                    </div>
                    <Input placeholder="Type a skill and press Enter..." onKeyDown={(e) => handleAddTag('skills', e)} />
                </CardContent>
            </Card>

            <Card className="border-primary/30">
                <CardHeader>
                    <CardTitle>Education</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {eduFields.map((field, index) => (
                         <div key={field.id} className="p-4 border border-primary/20 rounded-lg space-y-2 relative">
                            <FormField control={form.control} name={`education.${index}.institution`} render={({ field }) => (
                                <FormItem><FormLabel>&gt; Institution</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name={`education.${index}.degree`} render={({ field }) => (
                                <FormItem><FormLabel>&gt; Degree</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name={`education.${index}.year`} render={({ field }) => (
                                <FormItem><FormLabel>&gt; Year</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2" onClick={() => removeEdu(index)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => appendEdu({ institution: '', degree: '', year: '' })}><PlusCircle className="mr-2"/>Add Manual Entry</Button>
                </CardContent>
            </Card>

            <Card className="border-primary/30">
                 <CardHeader>
                    <CardTitle>Industries</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {form.watch('industries').map(industry => (
                            <Badge key={industry} variant="secondary" className="text-base py-1 px-3">
                                {industry}
                                <button type="button" onClick={() => handleRemoveTag('industries', industry)} className="ml-2 text-primary hover:text-red-500"><Trash2 className="h-3 w-3"/></button>
                            </Badge>
                        ))}
                    </div>
                    <Input placeholder="Type an industry and press Enter..." onKeyDown={(e) => handleAddTag('industries', e)} />
                </CardContent>
            </Card>

          <div className="flex justify-end gap-4">
             {user && <Button type="button" variant="outline" onClick={() => router.push('/dashboard')}>Skip for Now</Button>}
             {user ? (
                <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Profile & Continue'}
                </Button>
             ) : (
                <Button type="submit">
                    Proceed to Interview Setup
                </Button>
             )}
          </div>
        </form>
      </Form>
    </div>
  );
}

    