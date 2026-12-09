'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/lib/authStore';

export default function AuthInitializer() {
  const initialize = useAuthStore((state) => state.initialize);
  const fetchProfile = useAuthStore((state) => state.fetchProfile);

  useEffect(() => {
    initialize();
    if (localStorage.getItem('srews_token')) {
      void fetchProfile();
    }
  }, [initialize, fetchProfile]);

  return null;
}
