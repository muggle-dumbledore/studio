
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PlusCircle, History } from 'lucide-react';

interface Interview {
  id: string;
  config: {
    roleType: string;
    companyFocus: string;
  };
  createdAt: Timestamp;
}

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchInterviews = async () => {
      if (!user) return;
      try {
        const q = query(
          collection(db, 'interviews'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const userInterviews = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...(doc.data() as Omit<Interview, 'id'>),
        }));
        setInterviews(userInterviews);
      } catch (error) {
        console.error("Error fetching interviews: ", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInterviews();
  }, [user, loading, router]);

  if (loading || isLoading) {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="border-primary/50">
              <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
              <CardContent><Skeleton className="h-4 w-1/2" /></CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.email}. Ready for your next challenge?</p>
        </div>
        <Button asChild size="lg" className="bg-primary text-background hover:bg-primary/90">
          <Link href="/interview/new">
            <PlusCircle className="mr-2 h-5 w-5" />
            New Interview
          </Link>
        </Button>
      </div>

      <Card className="border-primary/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History />
            Interview History
          </CardTitle>
          <CardDescription>Review your past practice sessions.</CardDescription>
        </CardHeader>
        <CardContent>
          {interviews.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {interviews.map((interview) => (
                <Link href={`/interview/${interview.id}`} key={interview.id}>
                  <Card className="border-primary/30 hover:border-primary hover:shadow-[0_0_15px_theme(colors.primary/0.5)] transition-all">
                    <CardHeader>
                      <CardTitle className="truncate">{interview.config.roleType}</CardTitle>
                      <CardDescription>at {interview.config.companyFocus}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {interview.createdAt && (
                        <p className="text-sm text-muted-foreground">
                          Practiced on: {new Date(interview.createdAt.seconds * 1000).toLocaleDateString()}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed border-primary/20 rounded-lg">
              <p className="text-muted-foreground">You have no interview history yet.</p>
              <p className="text-muted-foreground">Start a new session to begin your practice.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
