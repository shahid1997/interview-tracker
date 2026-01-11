# Deployment Guide

This guide will help you deploy the Interview Tracker application to the web. We'll use **Render** for the backend and **Vercel** for the frontend (both free tiers available).

## Quick Deploy Option: Render (Full Stack)

The easiest option is to deploy everything to Render in one go.

### Deploy to Render

1. **Sign up/Login** to [Render](https://render.com) (free account)

2. **Create a New Web Service:**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository (or use their manual deploy)

3. **Configure Backend:**
   - **Build Command:** `cd server && npm install`
   - **Start Command:** `cd server && node index.js`
   - **Environment:** Node

4. **Set Environment Variables:**
   - `NODE_ENV` = `production`
   - `PORT` = (auto-assigned, or set to `10000`)
   - `GOOGLE_CLIENT_ID` = (your Google client ID)
   - `GOOGLE_CLIENT_SECRET` = (your Google client secret)
   - `GOOGLE_REDIRECT_URI` = `https://your-app-name.onrender.com/auth/callback`
   - `BACKEND_URL` = `https://your-app-name.onrender.com`
   - `FRONTEND_URL` = (we'll set this after deploying frontend)

5. **Deploy!**

### Deploy Frontend to Vercel

1. **Sign up/Login** to [Vercel](https://vercel.com) (free account)

2. **Import your project:**
   - Click "New Project"
   - Import your repository
   - Set the **Root Directory** to `client`

3. **Configure:**
   - **Framework Preset:** Create React App
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

4. **Set Environment Variables:**
   - `REACT_APP_API_URL` = `https://your-backend-name.onrender.com`

5. **Deploy!**

6. **Update Backend Environment:**
   - Go back to Render and update `FRONTEND_URL` to your Vercel URL

## Alternative: Deploy Everything to Render

You can also deploy both frontend and backend to Render:

### Backend (Web Service)
- Follow steps above

### Frontend (Static Site)
1. Build the React app: `cd client && npm run build`
2. On Render: New + → Static Site
3. Upload the `client/build` folder
4. Set environment variable: `REACT_APP_API_URL` = your backend URL

## Update Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Edit your OAuth 2.0 credentials
3. Add authorized redirect URIs:
   - `https://your-backend-url.onrender.com/auth/callback`
4. Save changes

## Testing Your Deployment

1. Visit your frontend URL (Vercel or Render)
2. Try adding a new application
3. Connect Google Calendar (click the button)
4. Test creating an interview with calendar sync

## Troubleshooting

**CORS Errors:**
- Make sure `FRONTEND_URL` in backend matches your frontend URL exactly
- Check that backend CORS is configured correctly

**Database Issues:**
- SQLite works on Render but may reset on free tier sleep
- Consider upgrading to paid tier for persistent storage

**Google Calendar Not Working:**
- Verify redirect URI in Google Console matches backend URL
- Check that environment variables are set correctly
- Look at backend logs in Render dashboard

## Environment Variables Summary

### Backend (Render)
```
NODE_ENV=production
PORT=10000
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=https://your-backend.onrender.com/auth/callback
BACKEND_URL=https://your-backend.onrender.com
FRONTEND_URL=https://your-frontend.vercel.app
```

### Frontend (Vercel)
```
REACT_APP_API_URL=https://your-backend.onrender.com
```

## One-Click Deploy (Coming Soon)

For even easier deployment, you can use the `render.yaml` file included in the repository for Render Blueprint deployment.
