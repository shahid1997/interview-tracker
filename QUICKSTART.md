# Quick Start Guide

## 1. Install Dependencies

```bash
npm run install-all
```

This will install dependencies for the root, server, and client.

## 2. Set Up Google Calendar (Optional)

If you want to use Google Calendar integration:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project
3. Enable "Google Calendar API"
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Choose "Web application" or "Desktop app"
6. Add authorized redirect URI: `http://localhost:5000/auth/callback`
7. Copy your Client ID and Client Secret

Create `server/.env` file:
```env
PORT=5000
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:5000/auth/callback
```

**Note:** Google Calendar is optional. The app works fine without it!

## 3. Run the Application

```bash
npm run dev
```

This starts both the backend (port 5000) and frontend (port 3000) automatically.

## 4. Access the Application

Open your browser and go to: **http://localhost:3000**

## That's it! 🎉

You can now:
- Add new job applications
- Track application status
- Mark interviews and sync to Google Calendar
- View all your applications in one place

## Troubleshooting

**Port already in use?**
- Backend runs on port 5000
- Frontend runs on port 3000
- Make sure these ports are available or change them in the configuration files

**Google Calendar not working?**
- Check that you've set up the `.env` file correctly
- Verify the redirect URI matches exactly: `http://localhost:5000/auth/callback`
- Make sure Google Calendar API is enabled in your project

**Database issues?**
- The database is created automatically in `server/interviews.db`
- If you want to start fresh, delete this file
