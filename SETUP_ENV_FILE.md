# ⚡ Quick .env File Setup

## 🚨 Current Issue
Your app is showing errors because the `.env` file is missing. This file contains your Supabase credentials.

---

## ✅ Solution - 3 Simple Steps

### Step 1: Get Supabase Credentials (2 minutes)

**Don't have a Supabase project yet?**
1. Go to [supabase.com](https://supabase.com)
2. Sign up/Login
3. Click "New Project"
4. Wait ~2 minutes for it to be created

**Get your credentials:**
1. In Supabase dashboard, go to **Settings** → **API**
2. Copy these two values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public key** (starts with `eyJ...`)

---

### Step 2: Create .env File

**Option A: Using PowerShell (Recommended for Windows)**

Open PowerShell and run:

```powershell
cd "D:\Express security\mobile-app"

# Create .env file with your credentials
@"
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
"@ | Out-File -FilePath .env -Encoding utf8
```

**Replace** `your-project-id` and `your-anon-key-here` with your actual values!

---

**Option B: Using Notepad**

1. Open Notepad
2. Paste this:
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```
3. Replace with your actual values
4. Save as: `D:\Express security\mobile-app\.env`
   - Important: Make sure it's named `.env` (with the dot)
   - Change "Save as type" to "All Files"

---

**Option C: Using VS Code**

1. In VS Code, navigate to the `mobile-app` folder
2. Right-click → New File
3. Name it `.env`
4. Add these lines:
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```
5. Replace with your actual values
6. Save

---

### Step 3: Restart Expo

Stop your current Expo server (press `Ctrl+C`) and start it again:

```bash
npm start
```

---

## ✅ Verify It's Working

After restarting, you should see:
- ✅ No more "supabaseUrl is required" error
- ✅ App loads successfully
- ✅ You can register and login

---

## 📋 What Your .env Should Look Like

```env
EXPO_PUBLIC_SUPABASE_URL=https://abcdefghijklm.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG0iLCJyb2xlIjoiYW5vbiIsImlhdCI6MTcwNTU4MDgwMCwiZXhwIjoyMDIxMTU2ODAwfQ.abcdefghijklmnopqrstuvwxyz1234567890
```

**Important:**
- ✅ No quotes around values
- ✅ No spaces before/after `=`
- ✅ Must start with `EXPO_PUBLIC_`
- ✅ Must be in `mobile-app/.env` (not project root)

---

## 🐛 Still Having Issues?

### Error: "File not found" when creating .env
**Fix:** Make sure you're in the correct directory:
```powershell
cd "D:\Express security\mobile-app"
pwd  # Should show: D:\Express security\mobile-app
```

### Error: Still getting Supabase errors after creating .env
**Fix:** 
1. Make sure the file is named `.env` (with dot at start)
2. Make sure it's in the `mobile-app` folder (not project root)
3. Restart Expo completely (Ctrl+C, then `npm start`)
4. Clear Expo cache: `npm start -- --clear`

### Can't create file with dot at start in Windows Explorer
**Fix:** Use PowerShell or Command Prompt, or use VS Code

---

## 🎯 Next Steps After .env is Working

1. **Set up your database:**
   - Go to Supabase → SQL Editor
   - Run the `supabase-setup.sql` file from project root
   - This creates all your tables

2. **Test the app:**
   - Try to register a new account
   - If it works, you're all set! 🎉

---

## 📞 Quick Commands

**Check if .env exists:**
```powershell
Test-Path "D:\Express security\mobile-app\.env"
```

**View .env contents:**
```powershell
Get-Content "D:\Express security\mobile-app\.env"
```

**Delete and recreate .env:**
```powershell
Remove-Item "D:\Express security\mobile-app\.env"
# Then create it again using Option A above
```

---

**Need more help?** See `SUPABASE_QUICKSTART.md` for detailed setup instructions.
