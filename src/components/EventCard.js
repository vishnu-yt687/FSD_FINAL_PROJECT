import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import './EventCard.css';

const EVENT_GRADIENTS = {
  techfest: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  ai:       'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  hackathon:'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  workshop: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  cultural: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  cyber:    'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  default:  'linear-gradient(135deg, #6c63ff 0%, #a855f7 100%)'
};

const CATEGORY_COLORS = {
  'Technical Fest': '#6c63ff',
  'Seminar':        '#17a2b8',
  'Hackathon':      '#4facfe',
  'Workshop':       '#43e97b',
  'Cultural':       '#fa709a',
  'default':        '#6c63ff'
};

const EventCard = ({ event, showActions = false, onEdit, onDelete }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { registrations } = useData();

  // seatsLeft comes from the API; fall back to local calc if needed
  const eventId = event._id || event.id;
  const seatsLeft = event.seatsLeft ?? (event.totalSeats - (event.registeredCount || 0));

  const registered = user
    ? registrations.some(
        r =>
          (r.eventId?._id || r.eventId?.id || r.eventId) === eventId &&
          (r.userId?._id  || r.userId?.id  || r.userId)  === (user._id || user.id)
      )
    : false;

  const gradient = EVENT_GRADIENTS[event.image] || EVENT_GRADIENTS.default;
  const catColor = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.default;
  const isFull   = seatsLeft <= 0;

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });

  return (
    <div className="event-card">
      <div className="event-card-banner" style={{ background: gradient }}>
        <span className="event-category-badge" style={{ background: catColor }}>
          {event.category}
        </span>
        {registered && <span className="registered-badge">✓ Registered</span>}
        {isFull && !registered && <span className="full-badge">Full</span>}
        <div className="event-banner-icon">
          {event.category === 'Technical Fest' ? '🚀' :
           event.category === 'Seminar'        ? '🎤' :
           event.category === 'Hackathon'      ? '💻' :
           event.category === 'Workshop'       ? '🛠️' :
           event.category === 'Cultural'       ? '🎭' : '📅'}
        </div>
      </div>

      <div className="event-card-body">
        <h3 className="event-title">{event.title}</h3>
        <p className="event-desc">{event.description.slice(0, 100)}...</p>

        <div className="event-meta">
          <div className="meta-item">
            <span className="meta-icon">📅</span>
            <span>{formatDate(event.date)}</span>
          </div>
          <div className="meta-item">
            <span className="meta-icon">🕐</span>
            <span>{event.time}</span>
          </div>
          <div className="meta-item">
            <span className="meta-icon">📍</span>
            <span>{event.venue.split(',')[0]}</span>
          </div>
          <div className="meta-item">
            <span className="meta-icon">👥</span>
            <span>{seatsLeft > 0 ? `${seatsLeft} seats left` : 'Fully Booked'}</span>
          </div>
        </div>

        <div className="event-card-footer">
          <div className="event-price">
            {event.price === 0
              ? <span className="price-free">FREE</span>
              : <span className="price-paid">₹{event.price}</span>
            }
          </div>

          {showActions ? (
            <div className="admin-actions">
              <button className="btn-edit"   onClick={() => onEdit(event._id)}>Edit</button>
              <button className="btn-delete" onClick={() => onDelete(event._id)}>Delete</button>
            </div>
          ) : (
            <button
              className={`btn-view ${registered ? 'btn-registered' : isFull ? 'btn-full' : ''}`}
              onClick={() => navigate(`/events/${eventId}`)}
            >
              {registered ? '✓ View Ticket' : isFull ? 'Waitlist' : 'View & Register'}
            </button>
          )}
        </div>

        <div className="seats-bar">
          <div
            className="seats-fill"
            style={{
              width: `${Math.min(100, ((event.registeredCount || 0) / event.totalSeats) * 100)}%`,
              background: isFull ? '#ef4444' : seatsLeft < 20 ? '#f59e0b' : '#10b981'
            }}
          />
        </div>
        <div className="seats-text">
          {event.registeredCount || 0} / {event.totalSeats} seats booked
        </div>
      </div>
    </div>
  );
};

export default EventCard;
