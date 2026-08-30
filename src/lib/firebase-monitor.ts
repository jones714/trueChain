/**
 * Firebase Connection Monitoring
 *
 * Monitors network state and automatically manages Firestore connections
 * to handle network interruptions gracefully
 */

import { enableNetwork, disableNetwork } from 'firebase/firestore';
import { db } from './firebase';

let isMonitoring = false;

/**
 * Enable automatic connection management based on network state
 */
export function monitorFirestoreConnection() {
  if (typeof window === 'undefined' || isMonitoring) return;

  isMonitoring = true;

  // Handle network reconnection
  window.addEventListener('online', async () => {
    console.log('🟢 Network online - enabling Firestore');
    try {
      await enableNetwork(db);
    } catch (error) {
      console.error('Failed to enable Firestore network:', error);
    }
  });

  // Handle network disconnection
  window.addEventListener('offline', async () => {
    console.log('🔴 Network offline - disabling Firestore');
    try {
      await disableNetwork(db);
    } catch (error) {
      console.error('Failed to disable Firestore network:', error);
    }
  });

  // Log initial network state
  if (navigator.onLine) {
    console.log('🟢 Firestore connection monitor initialized - online');
  } else {
    console.log('🔴 Firestore connection monitor initialized - offline');
  }
}

/**
 * Get current network quality information
 */
export function getNetworkQuality() {
  const connection = (navigator as any).connection
    || (navigator as any).mozConnection
    || (navigator as any).webkitConnection;

  if (!connection) {
    return {
      online: navigator.onLine,
      type: 'unknown',
      effectiveType: 'unknown',
      downlink: null,
      rtt: null,
    };
  }

  return {
    online: navigator.onLine,
    type: connection.type || 'unknown',
    effectiveType: connection.effectiveType || 'unknown',
    downlink: connection.downlink || null,
    rtt: connection.rtt || null,
  };
}

/**
 * Log network diagnostics to console
 */
export function logNetworkDiagnostics() {
  const quality = getNetworkQuality();

  console.group('🌐 Network Diagnostics');
  console.log('Status:', quality.online ? '🟢 Online' : '🔴 Offline');
  console.log('Type:', quality.type);
  console.log('Effective Type:', quality.effectiveType);
  if (quality.downlink) {
    console.log('Downlink:', `${quality.downlink} Mbps`);
  }
  if (quality.rtt) {
    console.log('RTT:', `${quality.rtt} ms`);
  }
  console.groupEnd();
}
