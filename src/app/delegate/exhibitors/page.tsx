'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ExhibitorsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/delegate/posters');
  }, [router]);

  return null;
}
