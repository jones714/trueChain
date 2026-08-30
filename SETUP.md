# TruChain Setup Guide

## Required API Keys & Configuration

### 1. Firebase Configuration

**Where to get these:**
- Go to [Firebase Console](https://console.firebase.google.com/)
- Select the `truchain` project
- Navigate to Project Settings > General
- Scroll down to "Your apps" section
- Copy the Firebase SDK configuration values

**Required values:**
```
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
```

### 2. Metrc API Configuration

**What is Metrc?**
Metrc is a cannabis compliance tracking system. We use their API for inventory and compliance management.

**Where to get these:**
- Sandbox/Testing: https://sandbox-api-mn.metrc.com
- Contact your team lead for sandbox credentials, or
- Request your own sandbox account from Metrc

**Required values:**
```
METRC_VENDOR_KEY     # Used as Basic Auth username
METRC_USER_KEY       # Used as Basic Auth password
METRC_API_KEY        # Typically same as User Key
METRC_LICENSE_NUMBER # Your Minnesota license number (e.g., C0001 for sandbox)
METRC_SANDBOX=true   # Set to true for testing, false for production
```

**Sandbox Credentials (Shared for Development):**
If you're just getting started and need sandbox access for development:
- Vendor Key: `XItraf18q0ymn8ctOGra7rUQb6CD92uZRkXER0pWfMk3gSRA`
- User Key: `XQoO79iI9-YlmVBhm3kyI7o-EXb0-Ps9L7HU0nINgNeh8WZv`
- License Number: `C0001`
- Sandbox: `true`

## Setup Steps

### 1. Clone the repository
```bash
cd /Users/qjones/Dev
git clone <repository-url> trueChain
cd trueChain
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables

#### For Next.js App:
```bash
cp .env.example .env.local
# Edit .env.local and fill in your values
```

#### For Firebase Functions:
```bash
cp .env.example functions/.env
# Edit functions/.env and fill in your values
```

### 4. Configure Firebase Emulators (Optional for Local Development)

If you want to use Firebase emulators for local testing:
```bash
# In .env.local, set:
NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true
```

### 5. Start the development server
```bash
npm run dev
```

The app should be available at http://localhost:9002

## 6. Test the Application

### Basic Testing
```bash
# Open in browser
open http://localhost:9002

# Login with Firebase Auth
# Navigate to Dashboard
```

### Test New Features

#### Inventory Management
1. Navigate to **Inventory** page
2. Click **"Add Item"** button
3. Fill out the form:
   - **Item Type**: Cannabis - Bulk
   - **Name/Strain**: Blue Dream
   - **METRC Tag**: (optional) 1A4FF0100000022000000123
   - **Quantity**: 10
   - **Unit**: kg
   - **Location**: Facility A - Room 1
4. Click **"Add Item"**
5. Item appears immediately in the table
6. Statistics cards update automatically

Features:
- ✅ Real-time inventory updates
- ✅ Auto-calculated statistics
- ✅ Form validation
- ✅ METRC tag tracking
- ✅ Support for bulk cannabis, packaged cannabis, and hardware

See [INVENTORY_FEATURE.md](./INVENTORY_FEATURE.md) for detailed documentation.

#### METRC Sync
1. Navigate to **Dashboard** or **Plants/Packages** page
2. Check METRC sync status cards
3. Trigger manual sync if needed
4. Monitor real-time updates

#### Network Resilience
The app now handles network interruptions gracefully:
- Automatic reconnection when network comes back online
- Error recovery for transient failures
- Connection state monitoring

See [FIRESTORE_FIX_SUMMARY.md](./FIRESTORE_FIX_SUMMARY.md) for technical details.

## Recent Features & Updates

### Inventory Management (August 2026)
- **Full CRUD operations** for inventory items
- **Real-time Firestore integration** with live table updates
- **Auto-calculated statistics**: Bulk cannabis (kg), packaged units, hardware count
- **Form validation** with error messages and toast notifications
- **METRC tag tracking** for compliance
- **Multi-facility support** with room-level location tracking

**Files Added:**
- `src/hooks/use-inventory.ts` - Inventory data hooks
- `INVENTORY_FEATURE.md` - Complete feature documentation

**Files Modified:**
- `src/app/(app)/inventory/page.tsx` - Full implementation
- `firestore.rules` - Added inventory security rules

### Network Resilience (August 2026)
- **Fixed QUIC protocol errors** that caused connection timeouts
- **Long polling fallback** for more reliable connections
- **Automatic network monitoring** and reconnection
- **Enhanced error recovery** across all real-time listeners

**Files Added:**
- `src/lib/firebase-monitor.ts` - Network monitoring utilities
- `src/components/firebase-monitor-init.tsx` - Connection monitor component
- `FIRESTORE_FIX_SUMMARY.md` - Fix documentation
- `FIRESTORE_DEBUG.md` - Debugging guide

**Files Modified:**
- `src/lib/firebase.ts` - Added long polling configuration
- `src/hooks/use-packages.ts` - Enhanced error handling
- `src/hooks/use-metrc-status.ts` - Enhanced error handling
- `src/app/layout.tsx` - Added network monitor

## Need Help?

- **Firebase Access**: Contact the project admin for Firebase console access
- **Metrc Credentials**: Use the shared sandbox credentials above, or request your own from team lead
- **Network Issues**: See [FIRESTORE_DEBUG.md](./FIRESTORE_DEBUG.md) for troubleshooting
- **Inventory Features**: See [INVENTORY_FEATURE.md](./INVENTORY_FEATURE.md)
- **Issues**: Check the README.md or reach out to the team

## Security Notes

⚠️ **IMPORTANT:**
- Never commit `.env.local` or `functions/.env` files to git (they're in .gitignore)
- Production credentials should NEVER be shared in chat, email, or documentation
- Sandbox credentials are okay to share for development purposes
- When moving to production, everyone must use their own credentials

## Troubleshooting

### Firestore Connection Errors
If you see `ERR_QUIC_PROTOCOL_ERROR` or connection timeouts:
1. Check [FIRESTORE_DEBUG.md](./FIRESTORE_DEBUG.md) for solutions
2. The app now uses long polling for better reliability
3. Network monitor logs connection state in console

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

### Firebase Emulator Issues
```bash
# Make sure emulators are running
firebase emulators:start

# Or disable emulators in .env.local
NEXT_PUBLIC_USE_FIREBASE_EMULATORS=false
```
