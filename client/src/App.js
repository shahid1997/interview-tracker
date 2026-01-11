import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function App() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [calendarConnected, setCalendarConnected] = useState(false);
  const [formData, setFormData] = useState({
    company_name: '',
    date_applied: new Date().toISOString().split('T')[0],
    status: 'pending',
    received_reply: false,
    rejected: false,
    interview_scheduled: false,
    interview_date: '',
    notes: ''
  });

  useEffect(() => {
    fetchApplications();
    checkCalendarStatus();
  }, []);

  const checkCalendarStatus = async () => {
    try {
      const response = await axios.get(`${API_URL}/calendar/status`);
      setCalendarConnected(response.data.connected);
    } catch (error) {
      console.error('Error checking calendar status:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await axios.get(`${API_URL}/applications`);
      setApplications(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching applications:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingApp) {
        await axios.put(`${API_URL}/applications/${editingApp.id}`, formData);
      } else {
        await axios.post(`${API_URL}/applications`, formData);
      }
      fetchApplications();
      resetForm();
      if (formData.interview_scheduled && formData.interview_date) {
        checkCalendarStatus();
      }
    } catch (error) {
      console.error('Error saving application:', error);
      alert('Error saving application. Please try again.');
    }
  };

  const handleEdit = (app) => {
    setEditingApp(app);
    // Format interview_date for datetime-local input (YYYY-MM-DDTHH:mm)
    let formattedInterviewDate = '';
    if (app.interview_date) {
      const date = new Date(app.interview_date);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      formattedInterviewDate = `${year}-${month}-${day}T${hours}:${minutes}`;
    }
    
    setFormData({
      company_name: app.company_name || '',
      date_applied: app.date_applied || new Date().toISOString().split('T')[0],
      status: app.status || 'pending',
      received_reply: app.received_reply === 1,
      rejected: app.rejected === 1,
      interview_scheduled: app.interview_scheduled === 'true' || app.interview_scheduled === true,
      interview_date: formattedInterviewDate,
      notes: app.notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      try {
        await axios.delete(`${API_URL}/applications/${id}`);
        fetchApplications();
      } catch (error) {
        console.error('Error deleting application:', error);
        alert('Error deleting application. Please try again.');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      company_name: '',
      date_applied: new Date().toISOString().split('T')[0],
      status: 'pending',
      received_reply: false,
      rejected: false,
      interview_scheduled: false,
      interview_date: '',
      notes: ''
    });
    setEditingApp(null);
    setShowForm(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted':
        return '#4caf50';
      case 'rejected':
        return '#f44336';
      case 'interview':
        return '#2196f3';
      default:
        return '#ff9800';
    }
  };

  const connectGoogleCalendar = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/google`);
      const popup = window.open(response.data.url, 'Google Calendar Auth', 'width=600,height=700');
      
      // Check if popup was closed or redirected
      const checkPopup = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkPopup);
          // Wait a bit then check status
          setTimeout(() => {
            checkCalendarStatus();
            fetchApplications();
          }, 1000);
        }
      }, 500);
    } catch (error) {
      console.error('Error connecting Google Calendar:', error);
      alert('Error connecting to Google Calendar. Please check your server configuration and credentials in server/.env');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Interview Application Tracker</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Application'}
        </button>
      </header>

      <main className="main-content">
        {showForm && (
          <div className="form-container">
            <h2>{editingApp ? 'Edit Application' : 'Add New Application'}</h2>
            <form onSubmit={handleSubmit} className="application-form">
              <div className="form-group">
                <label>Company Name *</label>
                <input
                  type="text"
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Date Applied *</label>
                <input
                  type="date"
                  name="date_applied"
                  value={formData.date_applied}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  <option value="pending">Pending</option>
                  <option value="interview">Interview</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="received_reply"
                    checked={formData.received_reply}
                    onChange={handleInputChange}
                  />
                  Received Reply
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="rejected"
                    checked={formData.rejected}
                    onChange={handleInputChange}
                  />
                  Rejected
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="interview_scheduled"
                    checked={formData.interview_scheduled}
                    onChange={handleInputChange}
                  />
                  Interview Scheduled
                </label>
              </div>

              {formData.interview_scheduled && (
                <div className="form-group">
                  <label>Interview Date & Time</label>
                  <input
                    type="datetime-local"
                    name="interview_date"
                    value={formData.interview_date}
                    onChange={handleInputChange}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows="3"
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editingApp ? 'Update' : 'Add'} Application
                </button>
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="applications-list">
          <div className="list-header">
            <h2>Your Applications ({applications.length})</h2>
            <button 
              className={`btn ${calendarConnected ? 'btn-secondary' : 'btn-link'}`}
              onClick={connectGoogleCalendar}
            >
              {calendarConnected ? '✓ Google Calendar Connected' : 'Connect Google Calendar'}
            </button>
          </div>

          {applications.length === 0 ? (
            <div className="empty-state">
              <p>No applications yet. Click "+ New Application" to get started!</p>
            </div>
          ) : (
            <div className="applications-grid">
              {applications.map((app) => (
                <div key={app.id} className="application-card">
                  <div className="card-header">
                    <h3>{app.company_name}</h3>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(app.status) }}
                    >
                      {app.status}
                    </span>
                  </div>
                  <div className="card-body">
                    <p><strong>Applied:</strong> {new Date(app.date_applied).toLocaleDateString()}</p>
                    {app.received_reply === 1 && (
                      <p className="info-item">✓ Received Reply</p>
                    )}
                    {app.rejected === 1 && (
                      <p className="info-item rejected">✗ Rejected</p>
                    )}
                    {app.interview_scheduled && (
                      <p className="info-item">
                        📅 Interview: {app.interview_date 
                          ? new Date(app.interview_date).toLocaleString()
                          : 'Scheduled'}
                        {app.calendar_event_id && ' (Synced to Calendar)'}
                      </p>
                    )}
                    {app.notes && (
                      <p className="notes">{app.notes}</p>
                    )}
                  </div>
                  <div className="card-actions">
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => handleEdit(app)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(app.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
