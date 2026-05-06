import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import { useData } from '../../context/DataContext';
import './AdminEvents.css';

const AdminEvents = () => {
  const navigate = useNavigate();
  const { events, fetchEvents, deleteEvent } = useData();
  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    fetchEvents({ showAll: 'true' });
  }, []);

  const isExpired = (event) => {
    const endTimeStr = event.endTime || '23:59';
    return new Date(`${event.date}T${endTimeStr}:00`) < new Date();
  };

  const filtered = events.filter(e => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase());
    const matchCat    = category === 'All' || e.category === category;
    return matchSearch && matchCat;
  });

  const categories = ['All', ...new Set(events.map(e => e.category))];

  const handleDelete = async (id, title) => {
    if (window.confirm(`Delete event "${title}"? This will also remove all registrations.`)) {
      try {
        await deleteEvent(id);
        toast.success('Event deleted successfully');
      } catch (err) {
        toast.error(err.message);
      }
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  const EVENT_ICONS = {
    'Technical Fest': '🚀', 'Seminar': '🎤', 'Hackathon': '💻',
    'Workshop': '🛠️', 'Cultural': '🎭'
  };

  const activeCount  = events.filter(e => !isExpired(e)).length;
  const endedCount   = events.filter(e => isExpired(e)).length;

  return (
    <div className="admin-layout">
      <Navbar role="admin" />
      <main className="admin-main">
        <div className="admin-container">
          <div className="admin-page-header">
            <div>
              <h1>Manage Events</h1>
              <p>
                {events.length} total events ·{' '}
                <span style={{ color: 'var(--success)', fontWeight: 700 }}>{activeCount} active</span>
                {' · '}
                <span style={{ color: 'var(--gray)', fontWeight: 700 }}>{endedCount} ended</span>
              </p>
            </div>
            <button className="btn-add-event" onClick={() => navigate('/admin/events/new')}>
              + Create New Event
            </button>
          </div>

          {/* Filters */}
          <div className="admin-filters">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input type="text" placeholder="Search events..." value={search}
                onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="cat-filter">
              {categories.map(cat => (
                <button key={cat} className={`cat-tab ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="admin-card">
            {filtered.length === 0 ? (
              <div className="empty-state"><div>🎪</div><p>No events found</p></div>
            ) : (
              <div className="events-table-wrapper">
                <table className="events-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th>Venue</th>
                      <th>Seats</th>
                      <th>Price</th>
                      <th>Registrations</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(event => {
                      const regCount   = event.registeredCount || 0;
                      const seatsLeft  = event.seatsLeft ?? (event.totalSeats - regCount);
                      const eventEnded = isExpired(event);

                      return (
                        <tr key={event._id}
                          style={eventEnded ? { opacity: 0.55, background: '#f8fafc' } : {}}>

                          {/* Event name */}
                          <td>
                            <div className="event-cell">
                              <span className="event-cell-icon">{EVENT_ICONS[event.category] || '📅'}</span>
                              <div>
                                <div className="event-cell-title">{event.title}</div>
                                <div className="event-cell-org">{event.organizer}</div>
                              </div>
                            </div>
                          </td>

                          {/* Category */}
                          <td><span className="cat-pill">{event.category}</span></td>

                          {/* Date */}
                          <td className="date-cell">{formatDate(event.date)}</td>

                          {/* Venue */}
                          <td className="venue-cell">{event.venue.split(',')[0]}</td>

                          {/* Seats */}
                          <td>
                            <div className="seats-cell">
                              <span className={seatsLeft === 0 ? 'seats-full' : seatsLeft < 20 ? 'seats-low' : ''}>
                                {seatsLeft} left
                              </span>
                              <div className="mini-bar">
                                <div className="mini-fill" style={{
                                  width: `${(regCount / event.totalSeats) * 100}%`,
                                  background: seatsLeft === 0 ? '#ef4444' : seatsLeft < 20 ? '#f59e0b' : '#10b981'
                                }} />
                              </div>
                            </div>
                          </td>

                          {/* Price */}
                          <td>
                            {event.price === 0
                              ? <span className="price-free-badge">FREE</span>
                              : <span className="price-paid-badge">₹{event.price}</span>
                            }
                          </td>

                          {/* Registrations */}
                          <td><span className="reg-count">{regCount}</span></td>

                          {/* Status badge */}
                          <td>
                            {eventEnded ? (
                              <span style={{
                                background: '#e2e8f0', color: '#64748b',
                                fontSize: '0.7rem', fontWeight: 800,
                                padding: '4px 12px', borderRadius: 20,
                                textTransform: 'uppercase', letterSpacing: '0.3px'
                              }}>Ended</span>
                            ) : (
                              <span style={{
                                background: '#d1fae5', color: '#065f46',
                                fontSize: '0.7rem', fontWeight: 800,
                                padding: '4px 12px', borderRadius: 20,
                                textTransform: 'uppercase', letterSpacing: '0.3px'
                              }}>Active</span>
                            )}
                          </td>

                          {/* Actions */}
                          <td>
                            <div className="table-actions">
                              <button className="tbl-btn-edit"
                                onClick={() => navigate(`/admin/events/edit/${event._id || event.id}`)}>
                                ✏️ Edit
                              </button>
                              <button className="tbl-btn-delete"
                                onClick={() => handleDelete(event._id || event.id, event.title)}>
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminEvents;
