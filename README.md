# Interview Application Tracker

A simple, locally-hosted web application to track your job applications and interviews with Google Calendar integration.

## Features

- ✅ Track company applications with dates
- ✅ Mark if you received a reply
- ✅ Track rejection status
- ✅ Schedule interviews with date/time
- ✅ Sync interviews to Google Calendar
- ✅ Update and manage all your applications
- ✅ Simple, clean UI/UX

## Prerequisites

- Node.js (v14 or higher) and npm
- Google Cloud Console account (for Calendar integration - optional)

## Installation

1. **Install dependencies:**
   ```bash
   npm run install-all
   ```

2. **Set up Google Calendar (Optional):**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable Google Calendar API
   - Create OAuth 2.0 credentials (Desktop app or Web application)
   - Add `http://localhost:5000/auth/callback` as an authorized redirect URI
   - Copy Client ID and Client Secret

3. **Configure environment variables:**
   ```bash
   cd server
   cp .env.example .env
   ```
   
   Edit `server/.env` and add your Google credentials:
   ```
   PORT=5000
   GOOGLE_CLIENT_ID=your_client_id_here
   GOOGLE_CLIENT_SECRET=your_client_secret_here
   GOOGLE_REDIRECT_URI=http://localhost:5000/auth/callback
   ```

## Running the Application

### Option 1: Run both server and client together
```bash
npm run dev
```

### Option 2: Run separately

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage

1. **Add a new application:**
   - Click "+ New Application"
   - Fill in company name, date applied, and other details
   - Click "Add Application"

2. **Edit an application:**
   - Click "Edit" on any application card
   - Update the information
   - Click "Update Application"

3. **Schedule an interview:**
   - Edit an application
   - Check "Interview Scheduled"
   - Enter interview date and time
   - Save the application
   - The interview will be automatically synced to Google Calendar (if connected)

4. **Connect Google Calendar:**
   - Click "Connect Google Calendar" in the applications list
   - Authorize the application in the popup window
   - Close the window and return to the app

5. **Delete an application:**
   - Click "Delete" on any application card
   - Confirm the deletion

## Database

The application uses SQLite database stored in `server/interviews.db`. All your data is stored locally on your machine.

## Project Structure

```
interview-tracker/
├── client/           # React frontend
│   ├── src/
│   └── public/
├── server/           # Express backend
│   ├── index.js      # Server entry point
│   └── interviews.db # SQLite database (created automatically)
├── package.json      # Root package.json
└── README.md
```

## Technologies Used

- **Frontend:** React, Axios
- **Backend:** Node.js, Express
- **Database:** SQLite3
- **Calendar:** Google Calendar API

## Notes

- The application runs entirely locally - no data is sent to external servers (except Google Calendar when syncing)
- The database file (`interviews.db`) is created automatically in the server directory
- Google Calendar integration is optional - you can use the app without it
- Make sure both server and client are running for the application to work properly

## Deploy to Web 🌐

Want to host this application online? The app is now ready for web deployment!

**Quick Start:** See **[DEPLOYMENT_QUICKSTART.md](./DEPLOYMENT_QUICKSTART.md)** for a 10-minute deployment guide.

**Detailed Guide:** See **[DEPLOY.md](./DEPLOY.md)** for comprehensive deployment instructions.

Deploy to:
- **Render** (Backend & Frontend - Free tier available)
- **Vercel** (Frontend - Free tier available)

All deployment configurations are included and ready to use!
