# Supabase Setup Guide

This guide will help you set up Supabase as the backend for the Multi-Tenant Business Management Mobile App.

## Prerequisites

- Supabase account (sign up at [supabase.com](https://supabase.com))
- Node.js and npm installed
- Expo CLI installed

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in the project details:
   - **Name**: Business Management App
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose closest to your users
4. Click "Create new project"
5. Wait for the project to be provisioned (takes ~2 minutes)

## Step 2: Set Up the Database Schema

1. In your Supabase project dashboard, go to the **SQL Editor**
2. Click "New Query"
3. Copy the entire contents of `supabase-setup.sql` file
4. Paste it into the SQL editor
5. Click "Run" to execute the script
6. You should see "Success. No rows returned" message

This will create all the necessary tables, indexes, and Row Level Security (RLS) policies.

## Step 3: Configure Authentication

1. Go to **Authentication** > **Providers** in Supabase dashboard
2. Enable **Email** provider (should be enabled by default)
3. Optional: Configure other providers (Google, GitHub, etc.)
4. Go to **Authentication** > **URL Configuration**
5. Add your app's redirect URLs (for Expo):
   - `exp://localhost:8081`
   - Add production URLs when deploying

## Step 4: Set Up Storage (No RLS - For Faster Development)

For file uploads (images and documents):

1. Go to **Storage** in Supabase dashboard
2. Create the following buckets (both set to **Public**):
   - `images` (Public) - For employee photos, profile pictures, etc.
   - `documents` (Public) - For PDFs, documents, invoices, receipts, etc.

3. **Disable RLS on storage buckets** (for faster development):
   
   Go to **Storage** → Click on each bucket → **Settings** → **Policies**
   
   For each bucket (`images` and `documents`):
   - Toggle OFF "Enable RLS" or
   - Set very permissive policies that allow all operations

4. **Alternative: Set Permissive Policies** (if you can't disable RLS):
   
   Run this SQL in the SQL Editor to allow all authenticated users full access:

### Permissive Policies (Allow All Authenticated Users):

**For `Images` bucket (capital I):**

```sql
-- Allow all authenticated users full access to Images
CREATE POLICY "Allow all authenticated users - Images"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'Images')
WITH CHECK (bucket_id = 'Images');
```

**For `documents` bucket:**

```sql
-- Allow all authenticated users full access to documents
CREATE POLICY "Allow all authenticated users - documents"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'documents')
WITH CHECK (bucket_id = 'documents');
```

**Quick Fix - Run this in SQL Editor:**

```sql
-- For Images bucket
CREATE POLICY "Allow all authenticated users - Images"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'Images')
WITH CHECK (bucket_id = 'Images');

-- For documents bucket (adjust name if different)
CREATE POLICY "Allow all authenticated users - documents"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'documents')
WITH CHECK (bucket_id = 'documents');
```

**Note**: These policies allow any authenticated user to upload, view, update, and delete files in the buckets. Perfect for internal apps during development.

## Step 5: Get Your Supabase Credentials

1. Go to **Settings** > **API** in your Supabase dashboard
2. Copy the following:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)

## Step 6: Configure the Mobile App

1. Create a `.env` file in the `mobile-app` directory:

```bash
cd mobile-app
```

2. Add your Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**Important**: Replace the values with your actual credentials from Step 5.

## Step 7: Test the Connection

1. Start the Expo development server:

```bash
cd mobile-app
npm start
```

2. Open the app in Expo Go or a simulator
3. Try to register a new account
4. Check the Supabase dashboard:
   - Go to **Authentication** > **Users** to see the new user
   - Go to **Table Editor** to see the data in `organizations` and `users` tables

## Step 8: Verify Row Level Security

Test that RLS is working:

1. Create two different user accounts
2. Log in with the first user and create some data
3. Log out and log in with the second user
4. Verify that you can't see the first user's data

## Database Schema Overview

The setup script creates the following tables:

### Core Tables
- `organizations` - Multi-tenant organizations
- `users` - User accounts linked to auth.users
- `clients` - Client companies

### HR & Employee Management
- `employees` - Employee records (guards, candidates, placed staff)
- `employee_skills` - Skills tracking for staffing companies
- `attendance` - Attendance tracking
- `leave_requests` - Leave management

### Financial Management
- `invoices` - Invoice management
- `invoice_items` - Invoice line items
- `expenses` - Expense tracking

### Contracts & Placements
- `contracts` - Contract management
- `placements` - Staff placements (staffing companies)

## Row Level Security (RLS)

All tables have RLS enabled to ensure data isolation between organizations. Users can only access data from their own organization.

The RLS policies check:
```sql
org_id IN (SELECT org_id FROM users WHERE id = auth.uid())
```

This ensures that:
- Users can only see data from their organization
- Multi-tenancy is enforced at the database level
- No accidental data leakage between organizations

## API Access

The app uses Supabase's JavaScript client to interact with the database:

```typescript
import { supabase } from './src/lib/supabase';

// Example: Fetch employees
const { data, error } = await supabase
  .from('employees')
  .select('*')
  .eq('status', 'active');
```

Supabase automatically:
- Applies RLS policies
- Filters by org_id
- Handles authentication

## Real-time Subscriptions (Optional)

Enable real-time updates for live data:

```typescript
const subscription = supabase
  .channel('employees')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'employees' },
    (payload) => {
      console.log('Change received!', payload);
    }
  )
  .subscribe();
```

## Troubleshooting

### Can't connect to Supabase
- Check that your `.env` file has the correct credentials
- Verify the URL and anon key are correct
- Make sure you're using `EXPO_PUBLIC_` prefix for env variables

### RLS errors
- Check that the user is authenticated
- Verify the user has a record in the `users` table with `org_id`
- Check RLS policies in Supabase dashboard

### Can't insert data
- Check that required fields are provided
- Verify foreign key relationships exist
- Check RLS policies allow INSERT operations

## Next Steps

1. ✅ Database schema created
2. ✅ Authentication configured
3. ✅ Mobile app connected
4. 🔄 Create additional screens (Employees, Invoices, etc.)
5. 🔄 Implement file uploads
6. 🔄 Add real-time features
7. 🔄 Deploy to production

## Useful Supabase Features

- **Table Editor**: View and edit data directly
- **SQL Editor**: Run custom queries
- **API Docs**: Auto-generated API documentation
- **Logs**: View database logs and errors
- **Database**: Manage backups and extensions

## Security Best Practices

1. ✅ Never commit `.env` file to git
2. ✅ Use RLS policies for all tables
3. ✅ Validate data on the client and server
4. ✅ Use strong passwords for database
5. ✅ Regularly backup your database
6. ✅ Monitor API usage and logs

## Support

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com)
- [GitHub Issues](https://github.com/supabase/supabase/issues)

---

**Last Updated**: January 2026  
**Version**: 1.0
