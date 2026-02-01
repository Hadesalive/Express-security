# Quick Start Guide

Get the Multi-Tenant Business Management App running in 15 minutes!

## Prerequisites

- [ ] Node.js 18+ installed
- [ ] Expo CLI installed: `npm install -g expo-cli`
- [ ] Supabase account (free tier is fine)
- [ ] Smartphone with Expo Go app installed

## Step 1: Set Up Supabase (5 minutes)

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Click "New Project"
   - Name: "Business Management"
   - Choose a strong database password
   - Select closest region
   - Click "Create new project"
   - Wait ~2 minutes for provisioning

2. **Run Database Setup**
   - In Supabase dashboard, go to **SQL Editor**
   - Click "New Query"
   - Copy entire contents of `supabase-setup.sql`
   - Paste and click "Run"
   - You should see "Success. No rows returned"

3. **Get Your Credentials**
   - Go to **Settings** > **API**
   - Copy:
     - Project URL (e.g., `https://xxxxx.supabase.co`)
     - anon/public key (starts with `eyJ...`)

## Step 2: Configure Mobile App (3 minutes)

1. **Install Dependencies**
   ```bash
   cd mobile-app
   npm install
   ```

2. **Create Environment File**
   
   Create `mobile-app/.env`:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```
   
   Replace with your actual credentials from Step 1.3

## Step 3: Run the App (2 minutes)

1. **Start Development Server**
   ```bash
   npm start
   ```

2. **Open on Your Phone**
   - Open Expo Go app
   - Scan the QR code shown in terminal
   - Wait for app to load

## Step 4: Test the App (5 minutes)

1. **Register an Account**
   - Click "Don't have an account? Sign Up"
   - Fill in:
     - First Name: Your name
     - Organization Name: Your company
     - Business Type: Choose "Security" or "Staffing"
     - Email: Your email
     - Password: At least 6 characters
   - Click "Sign Up"

2. **Explore Dashboard**
   - You'll see the dashboard with stats (all zeros initially)
   - Navigate using bottom tabs
   - Check that features match your business type

3. **Verify in Supabase**
   - Go to Supabase dashboard
   - **Authentication** > **Users**: See your new user
   - **Table Editor** > **organizations**: See your organization
   - **Table Editor** > **users**: See your user record

## ✅ Success!

You now have:
- ✅ Supabase backend with complete database schema
- ✅ React Native mobile app running
- ✅ Multi-tenant authentication working
- ✅ Business-type-specific features configured

## 🎯 Next Steps

### Add Test Data

Create some test employees:

1. Go to Supabase **Table Editor** > **employees**
2. Click "Insert" > "Insert row"
3. Fill in:
   - org_id: (copy from organizations table)
   - employee_id: "EMP001"
   - first_name: "John"
   - last_name: "Doe"
   - employee_type: "security_guard" or "candidate"
   - status: "active"
4. Click "Save"
5. Refresh dashboard in app to see updated count

### Explore Features

- **Dashboard**: View statistics
- **Employees**: (Coming soon - will show your test employee)
- **Invoices**: (Coming soon)
- **Placements**: (Only for staffing companies)

### Continue Development

1. **Read Documentation**
   - `mobile-app/README.md` - App overview
   - `mobile-app/DEVELOPMENT_GUIDE.md` - How to add features
   - `PROJECT_ACTION_PLAN.md` - Full project plan

2. **Implement More Screens**
   - Employee list screen
   - Invoice management
   - Contract management
   - See `DEVELOPMENT_GUIDE.md` for examples

3. **Add Features**
   - File uploads
   - Attendance tracking
   - Payroll calculations
   - Reports

## 🐛 Troubleshooting

### Can't connect to Supabase

**Problem**: "Failed to sign up" or connection errors

**Solution**:
1. Check `.env` file has correct credentials
2. Verify Supabase project is active (green dot in dashboard)
3. Make sure you used `EXPO_PUBLIC_` prefix in .env
4. Restart Expo server: `Ctrl+C` then `npm start`

### RLS Policy Error

**Problem**: "Row level security policy violation"

**Solution**:
1. Make sure you ran `supabase-setup.sql` completely
2. Check that user has `org_id` in users table
3. Go to Supabase **Authentication** > **Policies** and verify policies exist

### App Won't Load

**Problem**: Metro bundler errors or blank screen

**Solution**:
1. Clear cache: `expo start -c`
2. Delete `node_modules`: `rm -rf node_modules && npm install`
3. Check Expo CLI is up to date: `npm install -g expo-cli`

### Can't Register

**Problem**: "Email already registered" or validation errors

**Solution**:
1. Use a different email
2. Check password is at least 6 characters
3. Fill in all required fields (marked with *)
4. Check Supabase logs in dashboard for errors

## 📱 Running on Different Platforms

### Android Emulator
```bash
npm run android
```

### iOS Simulator (macOS only)
```bash
npm run ios
```

### Web Browser
```bash
npm run web
```

## 🎨 Customization

### Change Theme Colors

Edit `mobile-app/src/constants/theme.ts`:

```typescript
export const lightTheme = {
  colors: {
    primary: '#2563eb', // Change to your brand color
    // ...
  },
};
```

### Change App Name

Edit `mobile-app/app.json`:

```json
{
  "expo": {
    "name": "Your App Name",
    "slug": "your-app-slug"
  }
}
```

## 📚 Resources

- [Expo Documentation](https://docs.expo.dev)
- [Supabase Documentation](https://supabase.com/docs)
- [React Native Paper](https://reactnativepaper.com)
- [React Navigation](https://reactnavigation.org)

## 🆘 Need Help?

1. Check `SUPABASE_SETUP.md` for detailed Supabase setup
2. Check `mobile-app/DEVELOPMENT_GUIDE.md` for development help
3. Review Supabase logs in dashboard
4. Check Expo error messages in terminal

## 🎉 Congratulations!

You've successfully set up a production-ready multi-tenant business management system!

The foundation is complete. Now you can:
- Add more screens and features
- Customize the UI
- Deploy to production
- Scale to multiple organizations

Happy coding! 🚀

---

**Estimated Time**: 15 minutes  
**Difficulty**: Beginner-friendly  
**Last Updated**: January 2026
