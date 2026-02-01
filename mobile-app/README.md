# Business Management Mobile App

React Native (Expo) mobile application for managing security and staffing companies with Supabase backend.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your mobile device (for testing)
- Supabase account and project set up

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

3. **Set up Supabase database**
   
   Follow the instructions in `../SUPABASE_SETUP.md` to set up your database schema.

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on device/simulator**
   - Scan the QR code with Expo Go (Android) or Camera app (iOS)
   - Or press `a` for Android emulator
   - Or press `i` for iOS simulator (macOS only)

## 📁 Project Structure

```
mobile-app/
├── src/
│   ├── components/        # Reusable UI components
│   ├── constants/         # Theme, colors, spacing
│   ├── contexts/          # React contexts (Auth, etc.)
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Third-party library configs (Supabase)
│   ├── navigation/        # Navigation setup
│   ├── screens/           # Screen components
│   ├── types/             # TypeScript types
│   └── utils/             # Utility functions
├── assets/                # Images, fonts, etc.
├── App.tsx                # Root component
├── app.json               # Expo configuration
└── package.json           # Dependencies
```

## 🎨 Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **UI Library**: React Native Paper (Material Design)
- **Navigation**: React Navigation v6
- **Forms**: React Hook Form + Yup
- **State Management**: React Context API
- **Date Handling**: date-fns

## 🔐 Authentication

The app uses Supabase Authentication with email/password:

- **Sign Up**: Create account with organization details
- **Sign In**: Email and password authentication
- **Session Management**: Automatic token refresh
- **Row Level Security**: Data isolation per organization

## 📱 Features

### Multi-Tenancy
- Support for multiple organizations
- Business type selection (Security, Staffing, Hybrid)
- Feature flags based on business type
- Complete data isolation

### Dashboard
- Business-type-specific KPIs
- Real-time statistics
- Quick actions
- Recent activities

### Employee Management
- Add/edit employees
- Different employee types (guards, candidates, placed staff)
- Skills tracking (staffing companies)
- Document uploads

### Attendance Tracking
- GPS-based check-in/out
- Location tracking
- Attendance reports
- Client-site tracking (staffing)

### Invoice Management
- Create and send invoices
- Business-type-specific templates
- Payment tracking
- PDF generation

### Contract Management
- Create contracts
- Track renewals
- Digital signatures
- Document storage

### Placement Management (Staffing Companies)
- Track employee placements
- Client assignments
- Performance reviews
- Billing management

## 🗄️ Database Schema

The app uses Supabase with the following main tables:

- `organizations` - Multi-tenant organizations
- `users` - User accounts
- `employees` - Employee records
- `attendance` - Attendance tracking
- `invoices` - Invoice management
- `contracts` - Contract management
- `placements` - Staff placements
- `clients` - Client companies

See `../TECHNICAL_ARCHITECTURE.md` for complete schema.

## 🔒 Security

- **Row Level Security (RLS)**: Enforced at database level
- **JWT Authentication**: Secure token-based auth
- **Data Encryption**: All data encrypted in transit and at rest
- **Secure Storage**: Sensitive data stored securely on device

## 📦 Available Scripts

```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on web
npm run web

# Type checking
npx tsc --noEmit

# Lint code
npm run lint
```

## 🎯 Environment Variables

Required environment variables:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run tests in watch mode
npm test -- --watch
```

## 📱 Building for Production

### Android

```bash
# Build APK
eas build --platform android --profile preview

# Build AAB for Play Store
eas build --platform android --profile production
```

### iOS

```bash
# Build for TestFlight
eas build --platform ios --profile preview

# Build for App Store
eas build --platform ios --profile production
```

## 🔧 Configuration

### Expo Configuration (`app.json`)

Key configurations:
- App name and slug
- Version and build number
- Icons and splash screen
- Permissions (camera, location, etc.)

### TypeScript Configuration (`tsconfig.json`)

Strict type checking enabled for better code quality.

## 📚 Key Dependencies

- `@supabase/supabase-js` - Supabase client
- `@react-navigation/native` - Navigation
- `react-native-paper` - UI components
- `react-hook-form` - Form handling
- `date-fns` - Date formatting
- `expo-image-picker` - Image selection
- `expo-document-picker` - Document selection

## 🐛 Troubleshooting

### Can't connect to Supabase
- Check `.env` file has correct credentials
- Verify Supabase project is active
- Check network connection

### Build errors
- Clear cache: `expo start -c`
- Delete `node_modules` and reinstall
- Check Expo SDK version compatibility

### RLS errors
- Verify user is authenticated
- Check user has `org_id` in database
- Review RLS policies in Supabase

## 📖 Documentation

- [Project Action Plan](../PROJECT_ACTION_PLAN.md)
- [Technical Architecture](../TECHNICAL_ARCHITECTURE.md)
- [Business Types Comparison](../BUSINESS_TYPES_COMPARISON.md)
- [Supabase Setup](../SUPABASE_SETUP.md)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

[Add your license here]

## 🆘 Support

For issues and questions:
- Check documentation files
- Review Supabase logs
- Check Expo documentation

---

**Version**: 1.0.0  
**Last Updated**: January 2026
