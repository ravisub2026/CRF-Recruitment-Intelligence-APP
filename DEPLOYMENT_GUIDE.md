# 🚀 Deployment Guide - Recruitment Intelligence Platform

## Quick Start (Choose Your Path)

### Path A: Vercel (Recommended - Easiest)
**Time: 2-3 minutes**

### Path B: Netlify (Also Great)
**Time: 3-4 minutes**

### Path C: Local Testing First
**Time: 5 minutes**

---

## 🌟 Path A: Deploy to Vercel (RECOMMENDED)

### Step 1: Create a GitHub Account (if you don't have one)
1. Go to https://github.com
2. Sign up for free
3. Verify your email

### Step 2: Upload Your Code to GitHub

**Option 1: Using GitHub Web Interface (No Command Line)**

1. Go to https://github.com/new
2. Create a new repository:
   - Name: `recruitment-intelligence`
   - Description: "AI-powered recruitment platform"
   - Visibility: Private (recommended) or Public
   - Click "Create repository"

3. On the next page, click "uploading an existing file"

4. Drag and drop ALL these files from your computer:
   ```
   package.json
   next.config.js
   .gitignore
   vercel.json
   README.md
   pages/ folder (with _app.js and index.js inside)
   public/ folder
   ```

5. Click "Commit changes"

**Option 2: Using Command Line (If Comfortable)**

```bash
# Navigate to the project folder
cd recruitment-intelligence-app

# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit"

# Add remote (replace YOUR-USERNAME)
git remote add origin https://github.com/YOUR-USERNAME/recruitment-intelligence.git

# Push to GitHub
git push -u origin main
```

### Step 3: Deploy to Vercel

1. Go to https://vercel.com
2. Click "Sign Up" → Choose "Continue with GitHub"
3. Authorize Vercel to access GitHub
4. Click "Import Project"
5. Select your `recruitment-intelligence` repository
6. Click "Import"
7. Leave all settings as default
8. Click "Deploy"

**Wait 60-90 seconds...**

✅ **DONE!** Your app is live at: `https://recruitment-intelligence.vercel.app`

(Or whatever URL Vercel assigns)

### Step 4: Custom Domain (Optional)

1. In Vercel dashboard → Click your project
2. Go to "Settings" → "Domains"
3. Add your custom domain:
   - `recruiting.yourcompany.com`
   - `talent-intelligence.com`
   - etc.
4. Follow DNS instructions
5. Done! Now accessible at your domain

---

## 🎨 Path B: Deploy to Netlify

### Step 1-2: Same as Vercel (GitHub setup)

### Step 3: Deploy to Netlify

1. Go to https://netlify.com
2. Sign up → "Continue with GitHub"
3. Click "Add new site" → "Import an existing project"
4. Choose "GitHub" → Select your repo
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `.next`
6. Click "Deploy site"

**Wait 60-90 seconds...**

✅ **DONE!** Your app is live!

---

## 💻 Path C: Local Testing First

### Step 1: Prerequisites

Install Node.js:
- Go to https://nodejs.org
- Download LTS version
- Install (click through installer)
- Verify: Open terminal/command prompt, type:
  ```bash
  node --version
  npm --version
  ```

### Step 2: Setup Project

```bash
# Navigate to project folder
cd recruitment-intelligence-app

# Install dependencies
npm install

# This will download ~200MB of packages (one time)
# Wait 2-3 minutes...
```

### Step 3: Run Locally

```bash
npm run dev
```

Open browser → http://localhost:3000

✅ App running locally!

Press `Ctrl+C` to stop

### Step 4: Deploy (When Ready)

Follow Path A or B above

---

## 🔑 Adding Your Own API Key (Optional)

If you want to use your own Anthropic API key instead of the artifact feature:

### Step 1: Get API Key

1. Go to https://console.anthropic.com
2. Sign up / Log in
3. Go to "API Keys"
4. Create new key → Copy it

### Step 2: Add to Vercel

1. Vercel Dashboard → Your Project → "Settings"
2. Click "Environment Variables"
3. Add:
   - Name: `NEXT_PUBLIC_ANTHROPIC_API_KEY`
   - Value: `your-api-key-here`
   - Environment: Production, Preview, Development
4. Click "Save"
5. Redeploy: "Deployments" → Click "..." → "Redeploy"

### Step 3: Update Code

In `pages/index.js`, find the `fetch` calls and update headers:

```javascript
// Find this (around line 200, 300, 400)
headers: { 'Content-Type': 'application/json' }

// Change to this:
headers: { 
  'Content-Type': 'application/json',
  'x-api-key': process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY,
  'anthropic-version': '2023-06-01'
}
```

Commit and push changes → Vercel auto-deploys

---

## 🎯 Testing Your Deployment

### Checklist:

1. ✅ App loads at your URL
2. ✅ "Branding" button works
3. ✅ Create new position works
4. ✅ Skills Analysis generates
5. ✅ Interview Guide generates
6. ✅ Scorecard generates
7. ✅ PDF export downloads
8. ✅ Email sharing opens mail client
9. ✅ Debug mode shows logs
10. ✅ Data persists after refresh

---

## 🐛 Troubleshooting

### "npm: command not found"
→ Install Node.js (see Path C, Step 1)

### "Module not found" errors
→ Run `npm install` again

### Vercel build fails
→ Check build logs in Vercel dashboard
→ Usually missing dependency - add to package.json

### App loads but AI doesn't work
→ Check browser console (F12)
→ Verify network connection
→ Try Debug Mode

### Storage not persisting
→ In Vercel/Netlify, localStorage works
→ Data saved per browser/device
→ Clear browser cache if issues

### PDF export fails
→ Check browser console
→ Ensure pdf-lib CDN is accessible
→ Try different browser

---

## 📞 Support

**Issues with deployment?**
- Vercel Docs: https://vercel.com/docs
- Netlify Docs: https://docs.netlify.com
- Next.js Docs: https://nextjs.org/docs

**Issues with the app?**
- Check Debug Mode logs
- Browser console (F12)
- GitHub Issues (if public repo)

---

## 🎉 Success!

Once deployed, you can:

✅ Access from anywhere: `https://your-app.vercel.app`
✅ Share with team: Send them the URL
✅ Use on mobile: Fully responsive
✅ Bookmark it: Always available
✅ White-label: Add your branding
✅ Export PDFs: Professional reports

**Your recruitment intelligence platform is now LIVE! 🚀**

---

## 🔄 Making Updates

### Easy Way (GitHub Web):
1. Go to your GitHub repo
2. Click on `pages/index.js`
3. Click pencil icon (Edit)
4. Make changes
5. Click "Commit changes"
6. Vercel auto-deploys in 60 seconds

### Developer Way:
```bash
# Make changes locally
# Commit and push
git add .
git commit -m "Update feature X"
git push

# Vercel auto-deploys
```

---

**Need help? Contact: [your-email@chicagorecruiting.com]**
