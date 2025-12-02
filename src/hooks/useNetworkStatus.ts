'use client';

import { useEffect } from 'react';
import { useStore } from '@/store/useStore';

/**
 * Hook to monitor network status and update global state
 * Listens to online/offline events and updates Zustand store
 */
export function useNetworkStatus() {
  const setIsOnline = useStore((state) => state.setIsOnline);

  useEffect(() => {
    const updateOnlineStatus = () => {
      const isOnline = navigator.onLine;
      setIsOnline(isOnline);
      console.log(`[Network] Status changed: ${isOnline ? 'Online' : 'Offline'}`);
    };

    // Initial check
    updateOnlineStatus();

    // Listen for online/offline events
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, [setIsOnline]);
}
