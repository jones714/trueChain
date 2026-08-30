# Firestore QUIC Protocol Error Debug Guide

## Error Details
```
ERR_QUIC_PROTOCOL_ERROR.QUIC_TOO_MANY_RTOS
GET https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel
```

## Root Cause
The QUIC (HTTP/3) transport is experiencing too many retransmission timeouts on your Firestore real-time listener connections. This happens when:

1. **Network instability** - High latency or packet loss
2. **QUIC blocking** - Firewall/proxy blocking UDP port 443
3. **Browser compatibility** - QUIC implementation issues
4. **Too many listeners** - Multiple simultaneous onSnapshot connections

## Your Current Setup
- **Project**: trufarms-portal
- **Firebase SDK**: v11.7.3
- **Active Listeners**:
  - `use-packages.ts` - Packages collection listener
  - `use-metrc-status.ts` - Sync status listener
  - `use-metrc-status.ts` - Sync logs listener

## Debugging Steps

### 1. Check Network Connectivity
```bash
# Test network latency to Firestore
ping firestore.googleapis.com

# Check if QUIC/UDP is blocked
curl -v --http3 https://firestore.googleapis.com
```

### 2. Browser Console Diagnostics
Open DevTools Console and run:
```javascript
// Check active Firestore connections
console.log(performance.getEntriesByType('resource').filter(r => 
  r.name.includes('firestore.googleapis.com')
));

// Monitor network quality
const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
console.log('Connection type:', connection?.effectiveType);
console.log('Downlink:', connection?.downlink, 'Mbps');
console.log('RTT:', connection?.rtt, 'ms');
```

### 3. Force HTTP/2 Fallback (Quick Fix)
Disable QUIC in Chrome to use HTTP/2 instead:

**Option A: Chrome Flags**
1. Navigate to `chrome://flags/#enable-quic`
2. Set to "Disabled"
3. Restart Chrome

**Option B: Firestore Settings**
Add this to your Firebase configuration:

```typescript
// src/lib/firebase.ts
import { initializeFirestore, CACHE_SIZE_UNLIMITED } from 'firebase/firestore';

// Replace:
// export const db = getFirestore(app);

// With:
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true, // Force long-polling instead of WebChannel
  cacheSizeBytes: CACHE_SIZE_UNLIMITED
});
```

### 4. Optimize Listener Usage

**Current Issue**: Multiple simultaneous listeners can overwhelm the connection.

**Solution**: Consolidate listeners and add error recovery

```typescript
// src/hooks/use-packages.ts
const unsubscribe = onSnapshot(
  q,
  (snapshot) => {
    // ... existing code
  },
  (err) => {
    console.error('Firestore listener error:', err);
    
    // Auto-retry on network errors
    if (err.code === 'unavailable' || err.code === 'deadline-exceeded') {
      console.log('Retrying connection in 5s...');
      setTimeout(() => {
        // React will re-run the effect
        setLoading(true);
      }, 5000);
    }
    
    setError(err as Error);
    setLoading(false);
  }
);
```

### 5. Add Connection State Monitoring

```typescript
// src/lib/firebase-monitor.ts
import { enableNetwork, disableNetwork } from 'firebase/firestore';
import { db } from './firebase';

export function monitorFirestoreConnection() {
  if (typeof window === 'undefined') return;

  window.addEventListener('online', async () => {
    console.log('Network online - enabling Firestore');
    await enableNetwork(db);
  });

  window.addEventListener('offline', async () => {
    console.log('Network offline - disabling Firestore');
    await disableNetwork(db);
  });
}
```

### 6. Update Firebase SDK (Recommended)
Your current version (11.7.3) may have known QUIC issues.

```bash
cd /Users/qjones/Dev/trueChain
npm install firebase@latest
```

## Immediate Fix (Choose One)

### Option 1: Force Long Polling (Most Reliable)
Edit `src/lib/firebase.ts`:

```typescript
import { initializeFirestore } from 'firebase/firestore';

// Replace the db export with:
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});
```

### Option 2: Add Retry Logic
Keep current setup but add resilience in each hook's error handler.

### Option 3: Reduce Listener Count
Combine multiple listeners into a single query where possible.

## Testing the Fix

1. Clear browser cache and reload
2. Open DevTools Network tab
3. Filter by "firestore.googleapis.com"
4. Look for:
   - ✅ Status 200 (OK) without errors
   - ✅ Protocol: h2 (HTTP/2) or http/1.1 instead of h3 (QUIC)
   - ❌ No ERR_QUIC_PROTOCOL_ERROR

## Performance Impact

| Solution | Reliability | Latency | Bandwidth |
|----------|-------------|---------|-----------|
| Long Polling | High | +50-100ms | Higher |
| HTTP/2 | High | Similar | Normal |
| QUIC (when working) | Medium | Best | Optimal |

## Next Steps

1. **Implement Option 1** (force long polling) for immediate fix
2. **Update Firebase SDK** to latest version
3. **Add monitoring** to track connection health
4. **Test on different networks** (WiFi, cellular, VPN)

## Additional Resources
- [Firebase SDK Changelog](https://firebase.google.com/support/release-notes/js)
- [Firestore Network Troubleshooting](https://firebase.google.com/docs/firestore/manage-data/enable-offline)
- [QUIC Protocol Overview](https://www.chromium.org/quic/)
