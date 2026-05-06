import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { useData } from '../../context/DataContext';
import './AdminDashboard.css';

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className={`admin-stat-card ${color}`}>
    <div className="asc-icon">{icon}</div>
    <div className="asc-info">
      <div className="asc-value">{value}</div>
      <div className="asc-label">{label}</div>
      {sub && <div className="asc-sub">{sub}</div>}
    </div>
  </div>
);

const AdminDashboard = () => {
  const { events, registrations, adminStats, fetchEvents, fetchRegistrations, fetchAdminStats } = useData();

  useEffect(() => {
    fetchEvents({ showAll: 'true' });
    fetchRegistrations();
    fetchAdminStats();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchRegistrations();
      fetchAdminStats();
      fetchEvents({ showAll: 'true' });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const stats = adminStats || {
    totalEvents: events.length,
    totalRegistrations: registrations.filter(r => r.status === 'confirmed').length,
    totalStudents: 0,
    totalRevenue: 0,
    upcomingEvents: events.filter(e => e.status === 'upcoming').length,
    cancelledRegistrations: registrations.filter(r => r.status === 'cancelled').length
  };

  const recentRegs = [...registrations]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const topEvents = [...events]
    .map(e => ({ ...e, regCount: e.registeredCount || 0 }))
    .sort((a, b) => b.regCount - a.regCount)
    .slice(0, 4);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
  const formatTime = (d) => new Date(d).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit'
  });

  return (
    <div className="admin-layout">
      <Navbar role="admin" />
      <main className="admin-main">
        <div className="admin-container">
          <div className="admin-page-header">
            <div>
              <h1>Admin Dashboard</h1>
              <p>Overview of all events and registrations</p>
            </div>
            <Link to="/admin/events/new" className="btn-add-event">+ Create New Event</Link>
          </div>

          <div className="admin-stats-grid">
            <StatCard icon="🎪" label="Total Events"         value={stats.totalEvents}         color="blue"   sub={`${stats.upcomingEvents} upcoming`} />
            <StatCard icon="📋" label="Tickets Booked"       value={stats.totalRegistrations}  color="green"  sub={`${stats.cancelledRegistrations} cancelled`} />
            <StatCard icon="👥" label="Registered Students"  value={stats.totalStudents}       color="purple" />
            <StatCard icon="💰" label="Total Revenue"        value={`₹${stats.totalRevenue}`}  color="orange" sub="from paid events" />
          </div>

          <div className="admin-grid-2">
            {/* Recent Registrations */}
            <div className="admin-card">
              <div className="admin-card-header">
                <h2>Recent Registrations</h2>
                <Link to="/admin/registrations" className="view-all-link">View All →</Link>
              </div>
              <div className="recent-regs-list">
                {recentRegs.length === 0 ? (
                  <p className="empty-msg">No registrations yet</p>
                ) : recentRegs.map(reg => {
                  const ev = reg.eventId;
                  return (
                    <div key={reg._id} className="recent-reg-item">
                      <div className="rri-avatar">{reg.studentName?.[0]}</div>
                      <div className="rri-info">
                        <div className="rri-name">{reg.studentName}</div>
                        <div className="rri-event">{ev?.title?.slice(0, 35)}...</div>
                        <div className="rri-time">{formatDate(reg.createdAt)} · {formatTime(reg.createdAt)}</div>
                      </div>
                      <div className="rri-right">
                        <span className={`rri-status ${reg.status}`}>
                          {reg.status === 'confirmed' ? '✓' : '✗'}
                        </span>
                        <span className="rri-ticket">{reg.ticketId}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Events */}
            <div className="admin-card">
              <div className="admin-card-header">
                <h2>Events by Registrations</h2>
                <Link to="/admin/events" className="view-all-link">Manage →</Link>
              </div>
              <div className="top-events-list">
                {topEvents.map((event, i) => {
                  const pct = Math.round((event.regCount / event.totalSeats) * 100) || 0;
                  return (
                    <div key={event._id} className="top-event-item">
                      <div className="tei-rank">#{i + 1}</div>
                      <div className="tei-info">
                        <div className="tei-title">{event.title.slice(0, 40)}{event.title.length > 40 ? '...' : ''}</div>
                        <div className="tei-meta">
                          <span>{event.category}</span>
                          <span>{event.regCount} / {event.totalSeats} registered</span>
                        </div>
                        <div className="tei-bar">
                          <div className="tei-fill" style={{
                            width: `${pct}%`,
                            background: pct >= 90 ? '#dc3545' : pct >= 60 ? '#ffc107' : '#28a745'
                          }} />
                        </div>
                      </div>
                      <div className="tei-pct">{pct}%</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="admin-card">
            <h2 style={{ marginBottom: '16px' }}>Quick Actions</h2>
            <div className="quick-actions">
              {[
                { to: '/admin/events/new',    icon: '➕', label: 'Create Event',        desc: 'Add a new department event' },
                { to: '/admin/registrations', icon: '📋', label: 'View Registrations',  desc: 'See all student registrations' },
                { to: '/admin/students',      icon: '👥', label: 'Manage Students',     desc: 'View registered students' },
                { to: '/admin/events',        icon: '🎪', label: 'Manage Events',       desc: 'Edit or delete events' },
              ].map(action => (
                <Link key={action.to} to={action.to} className="quick-action-card">
                  <div className="qa-icon">{action.icon}</div>
                  <div className="qa-label">{action.label}</div>
                  <div className="qa-desc">{action.desc}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
