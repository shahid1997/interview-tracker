# Deployment Checklist ✅

Use this checklist when deploying to the web.

## Pre-Deployment

- [ ] Code is pushed to GitHub
- [ ] All environment variables are documented
- [ ] Google OAuth credentials ready (if using Calendar)

## Backend Deployment (Render)

- [ ] Created Render account
- [ ] Created new Web Service
- [ ] Connected GitHub repository
- [ ] Set Root Directory to `server`
- [ ] Set Build Command: `npm install`
- [ ] Set Start Command: `node index.js`
- [ ] Set Instance Type to Free
- [ ] Added environment variable: `NODE_ENV=production`
- [ ] Added environment variable: `PORT=10000` (optional)
- [ ] Added environment variable: `GOOGLE_CLIENT_ID` (if using Calendar)
- [ ] Added environment variable: `GOOGLE_CLIENT_SECRET` (if using Calendar)
- [ ] Added environment variable: `GOOGLE_REDIRECT_URI=https://your-backend.onrender.com/auth/callback`
- [ ] Added environment variable: `BACKEND_URL=https://your-backend.onrender.com`
- [ ] Deployed and verified backend is running
- [ ] Tested health endpoint: `https://your-backend.onrender.com/health`
- [ ] Copied backend URL

## Frontend Deployment (Vercel)

- [ ] Created Vercel account
- [ ] Imported GitHub repository
- [ ] Set Root Directory to `client`
- [ ] Verified Framework Preset: Create React App
- [ ] Added environment variable: `REACT_APP_API_URL=https://your-backend.onrender.com`
- [ ] Deployed and verified frontend is running
- [ ] Copied frontend URL

## Post-Deployment

- [ ] Updated backend `FRONTEND_URL` environment variable with Vercel URL
- [ ] Updated Google OAuth redirect URI in Google Console
- [ ] Tested adding a new application
- [ ] Tested editing an application
- [ ] Tested deleting an application
- [ ] Tested Google Calendar connection (if using)
- [ ] Tested interview scheduling with calendar sync (if using)
- [ ] Verified all features work correctly
- [ ] Shared frontend URL with users

## Files Included for Deployment

✅ `render.yaml` - Render deployment configuration
✅ `server/vercel.json` - Vercel backend configuration
✅ `client/vercel.json` - Vercel frontend configuration  
✅ `server/Procfile` - Process file for Render
✅ Updated `server/index.js` - CORS and environment handling
✅ Updated `client/src/App.js` - Environment variable support

## Quick Test Commands

After deployment, test these endpoints:

```bash
# Health check
curl https://your-backend.onrender.com/health

# Get applications (should return empty array initially)
curl https://your-backend.onrender.com/api/applications

# Test frontend
open https://your-frontend.vercel.app
```

## Need Help?

- Check [DEPLOYMENT_QUICKSTART.md](./DEPLOYMENT_QUICKSTART.md) for step-by-step guide
- Check [DEPLOY.md](./DEPLOY.md) for detailed instructions
- Check Render logs: Dashboard → Your Service → Logs
- Check Vercel logs: Dashboard → Your Project → Deployments → View Function Logs
