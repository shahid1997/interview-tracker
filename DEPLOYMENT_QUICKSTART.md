# 🚀 Quick Deployment Guide

Deploy your Interview Tracker to the web in 10 minutes!

## Option 1: Deploy to Render (Easiest - All-in-One)

### Step 1: Prepare Your Code
1. Push your code to GitHub (if not already)
2. Make sure all files are committed

### Step 2: Deploy Backend to Render
1. Go to [render.com](https://render.com) and sign up (free)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure:
   - **Name:** `interview-tracker-api`
   - **Region:** Choose closest to you
   - **Branch:** `main` (or your default branch)
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node index.js`
   - **Instance Type:** Free

5. **Add Environment Variables:**
   - `NODE_ENV` = `production`
   - `PORT` = `10000` (or leave empty, Render will assign)
   - `GOOGLE_CLIENT_ID` = (your Google client ID - optional)
   - `GOOGLE_CLIENT_SECRET` = (your Google client secret - optional)
   - `GOOGLE_REDIRECT_URI` = `https://interview-tracker-api.onrender.com/auth/callback` (update with your actual URL)
   - `BACKEND_URL` = `https://interview-tracker-api.onrender.com` (update after deploy)

6. Click **"Create Web Service"** and wait for deployment

7. **Copy your backend URL** (e.g., `https://interview-tracker-api.onrender.com`)

### Step 3: Deploy Frontend to Vercel
1. Go to [vercel.com](https://vercel.com) and sign up (free)
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository
4. Configure:
   - **Framework Preset:** Create React App
   - **Root Directory:** `client`
   - **Build Command:** `npm run build` (auto-detected)
   - **Output Directory:** `build` (auto-detected)

5. **Add Environment Variable:**
   - Key: `REACT_APP_API_URL`
   - Value: Your Render backend URL (e.g., `https://interview-tracker-api.onrender.com`)

6. Click **"Deploy"** and wait

7. **Copy your frontend URL** (e.g., `https://interview-tracker.vercel.app`)

### Step 4: Update Backend with Frontend URL
1. Go back to Render dashboard
2. Edit your web service
3. Update environment variable:
   - `FRONTEND_URL` = Your Vercel frontend URL
4. Save and redeploy

### Step 5: Update Google OAuth (if using)
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Edit your OAuth 2.0 Client ID
3. Add authorized redirect URI: `https://your-backend-url.onrender.com/auth/callback`
4. Save

**Done! 🎉** Visit your Vercel URL to use the app!

---

## Option 2: Deploy Both to Render

You can also deploy both frontend and backend to Render:

### Backend (same as above)

### Frontend (Static Site on Render)
1. On Render: **New +** → **"Static Site"**
2. Connect your GitHub repo
3. Configure:
   - **Root Directory:** `client`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `build`
4. Add environment variable:
   - `REACT_APP_API_URL` = Your backend URL
5. Deploy!

---

## Troubleshooting

**Backend not working?**
- Check Render logs: Dashboard → Your Service → Logs
- Verify environment variables are set
- Make sure PORT is set (or let Render assign it)

**Frontend can't connect to backend?**
- Verify `REACT_APP_API_URL` is correct
- Check CORS is working (should be automatic)
- Look at browser console for errors

**Google Calendar not working?**
- Verify redirect URI in Google Console matches your backend URL exactly
- Check backend logs for OAuth errors
- Make sure environment variables are set correctly

**Database resets?**
- Free tier on Render may sleep after inactivity
- Data persists but service needs to wake up
- Consider paid tier for always-on service

---

## Your URLs

After deployment, you'll have:
- **Frontend:** `https://your-app.vercel.app` (or `.onrender.com`)
- **Backend API:** `https://your-api.onrender.com`

Share the frontend URL with anyone who needs access!

---

## Need Help?

- Render Docs: https://render.com/docs
- Vercel Docs: https://vercel.com/docs
- Check the full [DEPLOY.md](./DEPLOY.md) for more details
