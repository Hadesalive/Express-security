# Supabase Quick Setup Guide

## 🚀 Quick Setup (5 minutes)

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/log in
2. Click **"New Project"**
3. Fill in:
   - Name: `Business Management`
   - Database Password: (choose and save it)
   - Region: (select closest to you)
4. Click **"Create new project"**
5. Wait ~2 minutes ⏳

### Step 2: Run Database Setup

1. Once project is ready, go to **SQL Editor** (left sidebar)
2. Click **"New Query"**
3. Open the file `supabase-setup.sql` from your project root
4. Copy ALL the contents (Ctrl+A, Ctrl+C)
5. Paste into Supabase SQL Editor (Ctrl+V)
6. Click **"Run"** or press Ctrl+Enter
7. You should see: ✅ **"Success. No rows returned"**

This creates all your tables, indexes, and security policies!

### Step 3: Get Your Credentials

1. In Supabase, go to **Settings** → **API**
2. Find and copy these two values:

**Project URL**:
```
https://xxxxxxxxxxxxx.supabase.co
```

**anon public key** (under "Project API keys"):
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6...
(very long key starting with eyJ)
```

### Step 4: Create .env File

1. Open your terminal/command prompt
2. Navigate to the mobile-app folder:
   ```bash
   cd "D:\Express security\mobile-app"
   ```

3. Create `.env` file using one of these methods:

**Windows (PowerShell)**:
```powershell
@"
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
"@ | Out-File -FilePath .env -Encoding utf8
```

**OR manually**:
1. Create a new file named `.env` in the `mobile-app` folder
2. Add these lines:
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```
3. Replace `your-project-id` and `your-anon-key-here` with your actual values from Step 3

### Step 5: Restart Expo

1. Stop your Expo dev server (Ctrl+C)
2. Start it again:
   ```bash
   npm start
   ```
3. Scan QR code to reload app

### Step 6: Test It!

1. Open the app
2. Try to register a new account
3. If it works, you'll see the dashboard! 🎉

---

## ✅ Verification Checklist

- [ ] Supabase project created
- [ ] SQL script executed successfully
- [ ] Project URL copied
- [ ] Anon key copied
- [ ] .env file created in `mobile-app/` folder
- [ ] .env contains `EXPO_PUBLIC_SUPABASE_URL=...`
- [ ] .env contains `EXPO_PUBLIC_SUPABASE_ANON_KEY=...`
- [ ] Expo server restarted
- [ ] App loads without "supabaseUrl is required" error

---

## 🐛 Troubleshooting

### Error: "supabaseUrl is required"
**Fix**: 
- Make sure `.env` file is in the `mobile-app/` folder
- Variable names must start with `EXPO_PUBLIC_`
- Restart Expo server after creating .env

### Error: "Invalid API key"
**Fix**:
- Make sure you copied the **anon public** key (not service_role)
- Key should start with `eyJ...`
- No extra spaces or quotes

### Error: "Failed to fetch"
**Fix**:
- Check your Supabase project is active (green dot in dashboard)
- Verify the URL is correct (should end with `.supabase.co`)
- Check your internet connection

### Tables not created
**Fix**:
- Go back to SQL Editor
- Make sure you ran the ENTIRE `supabase-setup.sql` file
- Check for any error messages in SQL Editor

---

## 📋 What Your .env Should Look Like

```env
EXPO_PUBLIC_SUPABASE_URL=https://abcdefghijklm.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG0iLCJyb2xlIjoiYW5vbiIsImlhdCI6MTcwNTU4MDgwMCwiZXhwIjoyMDIxMTU2ODAwfQ.abcdefghijklmnopqrstuvwxyz1234567890
```

**Important**: 
- ✅ Use your actual values (not the examples above)
- ✅ No quotes around the values
- ✅ No spaces before or after the `=`
- ✅ Variable names must start with `EXPO_PUBLIC_`

---

## 🎯 Quick Command Reference

**Windows - Create .env file**:
```powershell
cd "D:\Express security\mobile-app"
notepad .env
# Paste your credentials, save, and close
```

**Check if .env exists**:
```powershell
Test-Path .env
# Should return: True
```

**View .env contents** (to verify):
```powershell
Get-Content .env
```

**Restart Expo**:
```bash
# Press Ctrl+C to stop current server
npm start
```

---

## 🆘 Still Having Issues?

1. **Double-check** your .env file location: it must be in `mobile-app/.env`
2. **Verify** variable names start with `EXPO_PUBLIC_`
3. **Restart** Expo completely (stop and start)
4. **Check** Supabase dashboard shows project is active
5. **Try** creating a new .env file from scratch

---

## ✨ Once Working, You Can:

- ✅ Register new users
- ✅ Log in
- ✅ Add employees
- ✅ Track attendance
- ✅ View dashboard
- ✅ Everything works!

---

**Need the full setup guide?** See `SUPABASE_SETUP.md` for detailed instructions.
