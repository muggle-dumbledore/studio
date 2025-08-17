
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import BlinkingCursor from '@/components/blinking-cursor';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Cpu, FileText, BarChart } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-bold text-primary mb-4 flex items-center justify-center">
          Master PM Interviews with AI
          <BlinkingCursor />
        </h1>
        <p className="text-lg md:text-xl text-foreground/80 mb-8 max-w-2xl mx-auto">
          Upload your resume. Get personalized questions. Receive expert feedback.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" className="bg-primary text-background hover:bg-primary/90 shadow-[0_0_15px_theme(colors.primary/0.7)]">
            <Link href="/profile/setup">Start Practicing</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/interview/ghost/live">Try Mock Interview</Link>
          </Button>
        </div>
      </div>

      <div className="mt-24 w-full max-w-5xl">
        <div className="grid md:grid-cols-3 gap-8 text-left">
          <Card className="bg-transparent border-primary/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="text-primary" />
                AI-Powered Questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Dynamic questions based on your background and the specific role you're targeting.</p>
            </CardContent>
          </Card>
          <Card className="bg-transparent border-primary/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="text-primary" />
                Resume Integration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Personalized interview flow generated directly from your CV to simulate real-world scenarios.</p>
            </CardContent>
          </Card>
          <Card className="bg-transparent border-primary/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart className="text-primary" />
                Expert Feedback
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Detailed scoring and actionable improvement suggestions to help you grow.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
