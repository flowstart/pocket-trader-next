'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Onboarding from '@/components/Onboarding';

export default function Home() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Check if user is logged in (simple check for demo)
    const user = localStorage.getItem('userName') || localStorage.getItem('registrationEmail');
    if (user) {
      router.push('/dashboard');
    } else {
      setChecking(false);
    }
  }, [router]);

  if (checking) return null; // Or a loading spinner

  return (
    <main>
      <Onboarding />
    </main>
  );
}
