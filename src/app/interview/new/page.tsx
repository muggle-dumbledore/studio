
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// This page is deprecated and now redirects to the new configuration page.
export default function DeprecatedNewInterviewPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/interview/configure');
  }, [router]);

  return <div>Redirecting to interview configuration...</div>;
}

    