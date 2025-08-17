'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface InterviewData {
  config: {
    roleType: string;
    companyFocus: string;
    skillAreas: string;
  };
  questions: string;
  createdAt: Timestamp;
  userId: string;
}

export default function InterviewPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchInterview = async () => {
      try {
        const docRef = doc(db, 'interviews', id as string);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data() as InterviewData;
          if (data.userId !== user.uid) {
            setError('Access denied. You do not have permission to view this interview.');
          } else {
            setInterview(data);
          }
        } else {
          setError('Interview not found.');
        }
      } catch (e) {
        console.error("Error fetching document:", e);
        setError('Failed to load interview data.');
      } finally {
        setLoading(false);
      }
    };

    if (user && id) {
      fetchInterview();
    }
  }, [user, authLoading, id, router]);

  const renderQuestions = () => {
    if (!interview?.questions) return null;
    return interview.questions.split('\n').map((q, i) => (
      q.trim() && <li key={i} className="mb-4 text-lg">{q}</li>
    ));
  };
  
  if (loading || authLoading) {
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

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl text-destructive">{error}</p>
        <Button asChild variant="link" className="mt-4 text-primary">
          <Link href="/dashboard">Return to Dashboard</Link>
        </Button>
      </div>
    );
  }

  if (!interview) {
    return null; // Should be handled by error state
  }

  return (
    <div>
      <Button asChild variant="ghost" className="mb-6">
        <Link href="/dashboard">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>
      </Button>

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
