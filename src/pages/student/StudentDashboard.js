import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import EventCard from '../../components/EventCard';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { events, registrations, fetchEvents, fetchRegistrations, loadingEvents } = useData();

  useEffect(() => {
    fetchEvents();
    fetchRegistrations();
  }, []);

  const isExpired = (event) => {
    const endTimeStr = event.endTime || '23:59';
    const eventEnd = new Date(`${event.date}T${endTimeStr}:00`);
    return eventEnd < new Date();
  };

  const upcomingEvents = events.filter(e => e.status === 'upcoming' && !isExpired(e));
  const myRegs = registrations.filter(r => r.status === 'confirmed');
  const upcomingRegs = myRegs.filter(r => {
    const ev = r.eventId; // populated object
    return ev && new Date(ev.date) >= new Date();
  });

  const recentEvents = upcomingEvents.slice(0, 3);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  return (
    <div className="student-layout">
      <Navbar role="student" />
      <main className="student-main">
        <div className="dashboard-container">
          {/* Welcome */}
          <div className="welcome-banner">
            <div className="welcome-text">
              <h1>Welcome back, {user.name.split(' ')[0]}! 👋</h1>
              <p>{user.department} · {user.year} · Roll No: {user.rollNumber}</p>
            </div>
            <div className="welcome-actions">
              <Link to="/events" className="btn-browse">Browse Events →</Link>
            </div>
          </div>

          {/* Stats */}
          <div className="student-stats">
            <div className="stat-card stat-blue">
              <div className="stat-icon">🎪</div>
              <div className="stat-info">
                <div className="stat-value">{upcomingEvents.length}</div>
                <div className="stat-label">Available Events</div>
              </div>
            </div>
            <div className="stat-card stat-green">
              <div className="stat-icon">🎫</div>
              <div className="stat-info">
                <div className="stat-value">{myRegs.length}</div>
                <div className="stat-label">My Registrations</div>
              </div>
            </div>
            <div className="stat-card stat-purple">
              <div className="stat-icon">📅</div>
              <div className="stat-info">
                <div className="stat-value">{upcomingRegs.length}</div>
                <div className="stat-label">Upcoming Events</div>
              </div>
            </div>
            <div className="stat-card stat-orange">
              <div className="stat-icon">💰</div>
              <div className="stat-info">
                <div className="stat-value">
                  ₹{myRegs.reduce((s, r) => s + (r.amount || 0), 0)}
                </div>
                <div className="stat-label">Total Spent</div>
              </div>
            </div>
          </div>

          {/* My upcoming registrations */}
          {upcomingRegs.length > 0 && (
            <div className="dashboard-section">
              <div className="section-header">
                <h2>My Upcoming Events</h2>
                <Link to="/my-tickets" className="view-all">View All Tickets →</Link>
              </div>
              <div className="upcoming-list">
                {upcomingRegs.slice(0, 3).map(reg => {
                  const ev = reg.eventId;
                  if (!ev) return null;
                  return (
                    <div className="upcoming-item" key={reg._id}>
                      <div className="upcoming-date">
                        <span className="up-day">{new Date(ev.date).getDate()}</span>
                        <span className="up-month">{new Date(ev.date).toLocaleString('en', { month: 'short' })}</span>
                      </div>
                      <div className="upcoming-info">
                        <div className="upcoming-title">{ev.title}</div>
                        <div className="upcoming-meta">
                          <span>🕐 {ev.time}</span>
                          <span>📍 {ev.venue?.split(',')[0]}</span>
                          <span className="ticket-id">🎫 {reg.ticketId}</span>
                        </div>
                      </div>
                      <Link to={`/events/${ev._id}`} className="upcoming-btn">View</Link>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Featured Events */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Featured Events</h2>
              <Link to="/events" className="view-all">See All Events →</Link>
            </div>
            {loadingEvents ? (
              <div className="loading-events">Loading events...</div>
            ) : (
              <div className="events-grid-3">
                {recentEvents.map(event => (
                  <EventCard key={event._id} event={event} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
