'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Ghost } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface GhostInterviewData {
  config: {
    roleType: string;
    companyFocus: string;
    skillAreas: string;
  };
  questions: string;
}

export default function GhostInterviewPage() {
  const router = useRouter();
  const [interview, setInterview] = useState<GhostInterviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedData = sessionStorage.getItem('ghostInterview');
    if (storedData) {
      setInterview(JSON.parse(storedData));
    }
    setLoading(false);
  }, []);

  const renderQuestions = () => {
    if (!interview?.questions) return null;
    return interview.questions.split('\n').map((q, i) => (
      q.trim() && <li key={i} className="mb-4 text-lg">{q}</li>
    ));
  };
  
  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Card className="border-primary/50">
          <CardHeader>
            <Skeleton className="h-8 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-5/6" />
            <Skeleton className="h-6 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }
  
  if (!interview) {
    return (
         <div className="text-center py-20">
            <p className="text-2xl text-destructive">No interview data found.</p>
            <Button asChild variant="link" className="mt-4 text-primary">
            <Link href="/interview/new">Start a new Ghost session</Link>
            </Button>
      </div>
    )
  }

  return (
    <div>
      <Button asChild variant="ghost" className="mb-6" onClick={() => router.back()}>
        <Link href="#">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Setup
        </Link>
      </Button>

        <Alert className="mb-8 border-primary/50 text-primary bg-primary/5">
            <Ghost className="h-4 w-4" />
            <AlertTitle>This is a Ghost Session</AlertTitle>
            <AlertDescription>
            Your results will not be saved. <Link href="/signup" className="font-bold underline">Create an account</Link> to track your interview history and progress.
            </AlertDescription>
        </Alert>

      <Card className="border-primary/50 shadow-[0_0_20px_theme(colors.primary/0.3)]">
        <CardHeader>
          <CardTitle className="text-3xl text-primary">{interview.config.roleType}</CardTitle>
          <CardDescription>
            Company: {interview.config.companyFocus} | Skills: {interview.config.skillAreas}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <h2 className="text-2xl font-semibold text-primary mb-6 mt-2">Your Questions:</h2>
          <ul className="list-decimal list-inside space-y-4 pl-2">
            {renderQuestions()}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
