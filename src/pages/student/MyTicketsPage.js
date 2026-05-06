import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import { useData } from '../../context/DataContext';
import './MyTicketsPage.css';

// ── Cancel Modal ──────────────────────────────────────────
const CancelModal = ({ reg, event, onConfirm, onClose }) => {
  const maxTickets = reg.ticketCount || 1;
  const [cancelCount, setCancelCount] = useState(maxTickets);

  const pricePerTicket = reg.amount > 0 ? Math.round(reg.amount / maxTickets) : 0;
  const refundAmount   = pricePerTicket * cancelCount;
  const remaining      = maxTickets - cancelCount;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="cancel-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="cm-header">
          <h3>Cancel Tickets</h3>
          <button className="cm-close" onClick={onClose}>✕</button>
        </div>

        {/* Event info */}
        <div className="cm-event">
          <div className="cm-event-icon">🎫</div>
          <div>
            <div className="cm-event-title">{event?.title}</div>
            <div className="cm-event-meta">
              📅 {new Date(event?.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              &nbsp;·&nbsp; Ticket: {reg.ticketId}
            </div>
          </div>
        </div>

        {/* Ticket count selector */}
        <div className="cm-body">
          <div className="cm-label">
            You have <strong>{maxTickets}</strong> ticket{maxTickets > 1 ? 's' : ''} for this event.
            How many do you want to cancel?
          </div>

          <div className="cm-counter">
            <button
              className="cm-btn"
              onClick={() => setCancelCount(c => Math.max(1, c - 1))}
              disabled={cancelCount <= 1}
            >−</button>
            <div className="cm-count">{cancelCount}</div>
            <button
              className="cm-btn"
              onClick={() => setCancelCount(c => Math.min(maxTickets, c + 1))}
              disabled={cancelCount >= maxTickets}
            >+</button>
          </div>

          {/* Summary */}
          <div className="cm-summary">
            <div className="cm-sum-row">
              <span>Tickets to cancel</span>
              <span className="cm-red">{cancelCount}</span>
            </div>
            <div className="cm-sum-row">
              <span>Tickets remaining</span>
              <span className={remaining === 0 ? 'cm-red' : 'cm-green'}>{remaining}</span>
            </div>
            {pricePerTicket > 0 && (
              <div className="cm-sum-row">
                <span>Refund amount</span>
                <span className="cm-green">₹{refundAmount}</span>
              </div>
            )}
            <div className="cm-sum-row cm-sum-note">
              {remaining === 0
                ? '⚠️ This will cancel your entire registration.'
                : `✅ ${remaining} ticket${remaining > 1 ? 's' : ''} will remain active.`}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="cm-actions">
          <button className="cm-btn-keep" onClick={onClose}>Keep Tickets</button>
          <button
            className="cm-btn-cancel"
            onClick={() => onConfirm(cancelCount)}
          >
            Cancel {cancelCount} Ticket{cancelCount > 1 ? 's' : ''}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────
const MyTicketsPage = () => {
  const { registrations, fetchRegistrations, cancelRegistration } = useData();
  const navigate = useNavigate();
  const [filter,        setFilter]        = useState('all');
  const [cancelTarget,  setCancelTarget]  = useState(null); // { reg, event }

  useEffect(() => { fetchRegistrations(); }, []);

  const filtered = registrations.filter(r => {
    if (filter === 'confirmed') return r.status === 'confirmed';
    if (filter === 'cancelled') return r.status === 'cancelled';
    return true;
  });

  const handleCancelClick = (reg) => {
    const event = reg.eventId;
    setCancelTarget({ reg, event });
  };

  const handleConfirmCancel = async (cancelCount) => {
    const { reg } = cancelTarget;
    setCancelTarget(null);
    try {
      await cancelRegistration(reg._id, cancelCount);
      const remaining = (reg.ticketCount || 1) - cancelCount;
      if (remaining === 0) {
        toast.info('Registration cancelled successfully.');
      } else {
        toast.success(`${cancelCount} ticket(s) cancelled. ${remaining} ticket(s) still active.`);
      }
    } catch (err) {
      toast.error('Failed to cancel. Please try again.');
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  const EVENT_ICONS = {
    'Technical Fest': '🚀', 'Seminar': '🎤', 'Hackathon': '💻',
    'Workshop': '🛠️', 'Cultural': '🎭'
  };

  const confirmed = registrations.filter(r => r.status === 'confirmed').length;
  const cancelled = registrations.filter(r => r.status === 'cancelled').length;

  return (
    <div className="student-layout">
      <Navbar role="student" />
      <main className="student-main">
        <div className="tickets-container">
          <div className="tickets-header">
            <div>
              <h1>My Tickets</h1>
              <p>{confirmed} active registration{confirmed !== 1 ? 's' : ''}</p>
            </div>
            <button className="btn-browse-events" onClick={() => navigate('/events')}>
              + Browse More Events
            </button>
          </div>

          {/* Filter tabs */}
          <div className="ticket-filter-tabs">
            {[
              { key: 'all',       label: `All (${registrations.length})` },
              { key: 'confirmed', label: `Confirmed (${confirmed})` },
              { key: 'cancelled', label: `Cancelled (${cancelled})` },
            ].map(tab => (
              <button
                key={tab.key}
                className={`filter-tab ${filter === tab.key ? 'active' : ''}`}
                onClick={() => setFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="no-tickets">
              <div className="no-tickets-icon">🎫</div>
              <h3>No tickets found</h3>
              <p>You haven't registered for any events yet.</p>
              <button onClick={() => navigate('/events')}>Browse Events</button>
            </div>
          ) : (
            <div className="tickets-list">
              {filtered.map(reg => {
                const event     = reg.eventId;
                if (!event) return null;
                const isPast      = new Date(event.date) < new Date();
                const isCancelled = reg.status === 'cancelled';
                const ticketCount = reg.ticketCount || 1;

                return (
                  <div key={reg._id}
                    className={`ticket-item ${isCancelled ? 'cancelled' : ''} ${isPast ? 'past' : ''}`}>

                    <div className="ticket-event-icon">
                      {EVENT_ICONS[event.category] || '📅'}
                    </div>

                    <div className="ticket-info">
                      <div className="ticket-event-title">{event.title}</div>
                      <div className="ticket-meta">
                        <span>📅 {formatDate(event.date)}</span>
                        <span>🕐 {event.time}</span>
                        <span>📍 {event.venue?.split(',')[0]}</span>
                        <span className="ticket-cat-badge">{event.category}</span>
                      </div>
                      <div className="ticket-reg-info">
                        <span>Registered: {formatDate(reg.createdAt)}</span>
                        <span>🎫 {ticketCount} ticket{ticketCount > 1 ? 's' : ''}</span>
                        {reg.amount > 0 && <span>Paid: ₹{reg.amount}</span>}
                      </div>
                    </div>

                    <div className="ticket-right">
                      <div className="ticket-id-box">
                        <div className="tib-label">Ticket ID</div>
                        <div className="tib-value">{reg.ticketId}</div>
                      </div>

                      {/* Ticket count badge */}
                      {ticketCount > 1 && (
                        <div className="ticket-count-badge">
                          ×{ticketCount} tickets
                        </div>
                      )}

                      <div className={`ticket-status ${reg.status}`}>
                        {reg.status === 'confirmed' ? '✓ Confirmed' : '✗ Cancelled'}
                      </div>

                      {!isCancelled && !isPast && (
                        <button
                          className="btn-cancel-ticket"
                          onClick={() => handleCancelClick(reg)}
                        >
                          Cancel
                        </button>
                      )}
                      {isPast && !isCancelled && (
                        <span className="past-badge">Event Completed</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Cancel Modal */}
      {cancelTarget && (
        <CancelModal
          reg={cancelTarget.reg}
          event={cancelTarget.event}
          onConfirm={handleConfirmCancel}
          onClose={() => setCancelTarget(null)}
        />
      )}
    </div>
  );
};

export default MyTicketsPage;
