const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const { google } = require('googleapis');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration for web deployment
// Allow all origins in production for easier deployment
if (process.env.NODE_ENV === 'production') {
  app.use(cors({
    origin: true,
    credentials: true
  }));
} else {
  app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  }));
}
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Initialize SQLite database
const dbPath = path.join(__dirname, 'interviews.db');
const db = new sqlite3.Database(dbPath);

// Create table if it doesn't exist
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_name TEXT NOT NULL,
    date_applied TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    received_reply INTEGER DEFAULT 0,
    rejected INTEGER DEFAULT 0,
    interview_scheduled TEXT,
    interview_date TEXT,
    calendar_event_id TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// Google Calendar setup
const redirectUri = process.env.GOOGLE_REDIRECT_URI || 
  (process.env.BACKEND_URL ? `${process.env.BACKEND_URL}/auth/callback` : 'http://localhost:5000/auth/callback');

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  redirectUri
);

// Get auth URL
app.get('/api/auth/google', (req, res) => {
  const scopes = ['https://www.googleapis.com/auth/calendar'];
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent'
  });
  res.json({ url });
});

// Store tokens function
function storeTokens(tokens) {
  const tokenPath = path.join(__dirname, 'tokens.json');
  fs.writeFileSync(tokenPath, JSON.stringify(tokens));
}

// Load tokens function
function loadTokens() {
  const tokenPath = path.join(__dirname, 'tokens.json');
  if (fs.existsSync(tokenPath)) {
    return JSON.parse(fs.readFileSync(tokenPath));
  }
  return null;
}

// OAuth callback
app.get('/auth/callback', async (req, res) => {
  const { code } = req.query;
  try {
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);
    storeTokens(tokens);
    res.send(`
      <html>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
          <h2 style="color: #4caf50;">Authorization Successful!</h2>
          <p>You can close this window and return to the app.</p>
          <script>
            window.close();
          </script>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Error during OAuth:', error);
    res.status(500).send('Error during authorization');
  }
});

// Create calendar event
async function createCalendarEvent(application) {
  try {
    if (!application.interview_date || !application.interview_scheduled) {
      return null;
    }

    const tokens = loadTokens();
    if (!tokens || !tokens.access_token) {
      console.log('No Google tokens found. Please connect Google Calendar first.');
      return null;
    }

    oauth2Client.setCredentials(tokens);
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    // Parse interview date (handle both datetime-local format and ISO strings)
    const interviewDate = new Date(application.interview_date);
    const endDate = new Date(interviewDate.getTime() + 3600000); // Add 1 hour

    const event = {
      summary: `Interview at ${application.company_name}`,
      description: `Interview scheduled for ${application.company_name}`,
      start: {
        dateTime: interviewDate.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      end: {
        dateTime: endDate.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      resource: event,
    });

    return response.data.id;
  } catch (error) {
    console.error('Error creating calendar event:', error);
    // Try to refresh token if expired
    if (error.code === 401) {
      console.log('Token expired. Please reconnect Google Calendar.');
    }
    return null;
  }
}

// Check if Google Calendar is connected
app.get('/api/calendar/status', (req, res) => {
  const tokens = loadTokens();
  res.json({ connected: !!tokens && !!tokens.access_token });
});

// Get all applications
app.get('/api/applications', (req, res) => {
  db.all('SELECT * FROM applications ORDER BY date_applied DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get single application
app.get('/api/applications/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM applications WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }
    res.json(row);
  });
});

// Create new application
app.post('/api/applications', async (req, res) => {
  const {
    company_name,
    date_applied,
    status = 'pending',
    received_reply = 0,
    rejected = 0,
    interview_scheduled,
    interview_date,
    notes
  } = req.body;

  let calendar_event_id = null;
  
  // Create calendar event if interview is scheduled
  if (interview_scheduled && interview_date) {
    calendar_event_id = await createCalendarEvent({
      company_name,
      interview_date
    });
  }

  db.run(
    `INSERT INTO applications 
     (company_name, date_applied, status, received_reply, rejected, 
      interview_scheduled, interview_date, calendar_event_id, notes) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [company_name, date_applied, status, received_reply ? 1 : 0, rejected ? 1 : 0,
     interview_scheduled ? 'true' : null, interview_date || null, calendar_event_id, notes || null],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      db.get('SELECT * FROM applications WHERE id = ?', [this.lastID], (err, row) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.status(201).json(row);
      });
    }
  );
});

// Update application
app.put('/api/applications/:id', async (req, res) => {
  const { id } = req.params;
  const {
    company_name,
    date_applied,
    status,
    received_reply,
    rejected,
    interview_scheduled,
    interview_date,
    notes
  } = req.body;

  // Get current application to check if we need to create calendar event
  db.get('SELECT * FROM applications WHERE id = ?', [id], async (err, current) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    let calendar_event_id = current.calendar_event_id;
    
    // Create calendar event if interview is newly scheduled
    if (interview_scheduled && interview_date && !calendar_event_id) {
      calendar_event_id = await createCalendarEvent({
        company_name: company_name || current.company_name,
        interview_date
      });
    }

    db.run(
      `UPDATE applications SET 
       company_name = ?, date_applied = ?, status = ?, 
       received_reply = ?, rejected = ?, interview_scheduled = ?, 
       interview_date = ?, calendar_event_id = ?, notes = ?,
       updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        company_name, date_applied, status,
        received_reply ? 1 : 0, rejected ? 1 : 0,
        interview_scheduled ? 'true' : null, interview_date || null,
        calendar_event_id, notes || null, id
      ],
      function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        db.get('SELECT * FROM applications WHERE id = ?', [id], (err, row) => {
          if (err) {
            res.status(500).json({ error: err.message });
            return;
          }
          res.json(row);
        });
      }
    );
  });
});

// Delete application
app.delete('/api/applications/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM applications WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Application deleted successfully' });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
