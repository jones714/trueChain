# TruChain - Cannabis ERP & Compliance Platform

A comprehensive cannabis enterprise resource planning (ERP) and compliance management system built with Next.js, Firebase, and Genkit AI.

## 🌿 Features

### Core Modules
- **Dashboard** - Real-time business metrics and insights
- **Inventory Management** - Track cannabis products (bulk, packaged) and operational hardware
- **Plants** - Cultivation tracking and plant lifecycle management
- **Processing** - Batches, drying, curing, packaging, and recipe management
- **Sales** - Retail POS, sales records, customer history, returns & promotions
- **Transfers** - Manifests, incoming transfers, deliveries, chain of custody
- **Lab Testing** - Test requests, results, and Certificates of Analysis (COAs)
- **Waste Management** - Compliance-ready waste tracking
- **Medical** - Patient profiles, consultations, medical inventory
- **Reports** - Comprehensive reporting and analytics

### Integrations
- **METRC Integration** - Real-time sync with state compliance systems
- **Firebase Backend** - Firestore database, Authentication, Cloud Functions
- **Genkit AI** - AI-powered features and automation

## 🚀 Quick Start

See [SETUP.md](./SETUP.md) for detailed setup instructions.

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:9002](http://localhost:9002)

## 📚 Documentation

- **[SETUP.md](./SETUP.md)** - Complete setup guide with API keys and configuration
- **[INVENTORY_FEATURE.md](./INVENTORY_FEATURE.md)** - Inventory management feature documentation
- **[FIRESTORE_FIX_SUMMARY.md](./FIRESTORE_FIX_SUMMARY.md)** - Network resilience improvements
- **[APP_INVENTORY.md](./APP_INVENTORY.md)** - Complete file and component inventory
- **[METRC-UI-GUIDE.md](./METRC-UI-GUIDE.md)** - METRC integration guide

## 🆕 Latest Updates

### Inventory Management (Aug 2026)
- ✅ Full CRUD operations for inventory items
- ✅ Real-time Firestore integration with live updates
- ✅ Auto-calculated statistics (bulk cannabis, packaged units, hardware)
- ✅ Form validation and error handling
- ✅ Support for cannabis (bulk/packaged) and operational hardware
- ✅ METRC tag tracking for compliance

### Network Resilience (Aug 2026)
- ✅ Fixed QUIC protocol errors with long-polling fallback
- ✅ Automatic network reconnection handling
- ✅ Enhanced error recovery for all real-time listeners
- ✅ Connection state monitoring and diagnostics

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **Database**: Firebase Firestore
- **Auth**: Firebase Authentication
- **UI**: React 18, Tailwind CSS, Radix UI, ShadCN components
- **AI**: Genkit with Google AI integration
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts

## 🔐 Security

- Firestore security rules for role-based access control
- Authentication required for all app routes
- Admin-only features protected
- Audit trails for inventory changes

## 📦 Project Structure

```
trueChain/
├── src/
│   ├── app/              # Next.js App Router pages
│   ├── components/       # Reusable UI components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities and Firebase config
│   ├── contexts/         # React context providers
│   └── ai/               # Genkit AI flows
├── functions/            # Firebase Cloud Functions
├── firestore.rules       # Firestore security rules
└── firestore.indexes.json # Firestore indexes
```

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

Proprietary - All rights reserved
