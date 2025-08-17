'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import BlinkingCursor from '@/components/blinking-cursor';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-12rem)] text-center">
      <div className="border border-primary/50 p-8 md:p-12 rounded-lg shadow-[0_0_20px_theme(colors.primary/0.5)] max-w-3xl">
        <h1 className="text-4xl md:text-6xl font-bold text-primary mb-4 flex items-center justify-center">
          InterviewOS
          <BlinkingCursor />
        </h1>
        <p className="text-lg md:text-xl text-foreground mb-8 max-w-xl mx-auto">
          Your personal AI-powered practice platform for Product Manager interviews. Upload your resume, configure your target role, and ace your next interview.
        </p>
        <Button asChild size="lg" className="shadow-[0_0_15px_theme(colors.primary/0.7)]">
          <Link href="/signup">Get Started</Link>
        </Button>
      </div>
      <div className="mt-8 text-sm text-muted-foreground">
        <p>Ready to practice? <Link href="/login" className="underline hover:text-primary">Login here</Link>.</p>
      </div>
    </div>
  );
}
