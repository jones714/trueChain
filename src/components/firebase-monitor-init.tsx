"use client";

import { useEffect } from 'react';
import { monitorFirestoreConnection } from '@/lib/firebase-monitor';

/**
 * Client component that initializes Firestore connection monitoring
 * Must be mounted in the app layout to enable automatic network handling
 */
export function FirebaseMonitorInit() {
  useEffect(() => {
    monitorFirestoreConnection();
  }, []);

  return null;
}
