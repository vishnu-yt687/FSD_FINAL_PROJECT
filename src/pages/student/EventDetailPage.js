import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import './EventDetailPage.css';

const EVENT_GRADIENTS = {
  techfest: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  ai:       'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  hackathon:'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  workshop: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  cultural: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  cyber:    'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  default:  'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)'
};

const EventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { events, registrations, fetchEvents, fetchRegistrations, registerForEvent } = useData();

  const [showForm,    setShowForm]    = useState(false);
  const [submitting,  setSubmitting]  = useState(false);
  const [ticketCount, setTicketCount] = useState(1);
  const [errors,      setErrors]      = useState({});
  const [form, setForm] = useState({
    studentName: user?.name || '',
    email:       user?.email || '',
    phone:       user?.phone || '',
    rollNumber:  user?.rollNumber || '',
    department:  user?.department || '',
    year:        user?.year || ''
  });

  useEffect(() => {
    fetchEvents({ showAll: 'false' });
    fetchRegistrations();
  }, []);

  // Spring Boot uses 'id', Node uses '_id' — support both
  const event = events.find(e => (e._id || e.id) === id || e.id === id || e._id === id);

  // Still loading — don't show "not found" yet
  if (events.length === 0) {
    return (
      <div className="student-layout">
        <Navbar role="student" />
        <div className="not-found">
          <div className="spinner" style={{ margin: '60px auto' }} />
          <p style={{ textAlign: 'center', color: 'var(--gray)', marginTop: 16 }}>Loading event...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="student-layout">
        <Navbar role="student" />
        <div className="not-found">
          <h2>Event not found</h2>
          <button onClick={() => navigate('/events')}>Back to Events</button>
        </div>
      </div>
    );
  }

  const confirmedRegs = registrations.filter(
    r => (r.eventId?._id || r.eventId?.id || r.eventId) === id && r.status === 'confirmed'
  );
  const seatsLeft = event.seatsLeft ?? (event.totalSeats - confirmedRegs.length);

  const myReg = registrations.find(
    r => (r.eventId?._id || r.eventId?.id || r.eventId) === id &&
         (r.userId?._id  || r.userId?.id  || r.userId)  === (user._id || user.id)
  );
  const alreadyRegistered = Boolean(myReg);
  const gradient = EVENT_GRADIENTS[event.image] || EVENT_GRADIENTS.default;
  const totalAmount = event.price * ticketCount;

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear error on change
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  // ── Validation ────────────────────────────────────────
  const validate = () => {
    const newErrors = {};

    if (!form.studentName.trim())
      newErrors.studentName = 'Full name is required';

    if (!form.email.trim())
      newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = 'Enter a valid email address';

    if (!form.phone.trim())
      newErrors.phone = 'Phone number is required';
    else if (!/^[0-9]{10}$/.test(form.phone))
      newErrors.phone = 'Enter a valid 10-digit phone number';

    if (!form.rollNumber.trim())
      newErrors.rollNumber = 'Roll number is required';

    if (!form.department.trim())
      newErrors.department = 'Department is required';

    if (!form.year.trim())
      newErrors.year = 'Year is required';

    if (!ticketCount || ticketCount < 1)
      newErrors.ticketCount = 'Number of tickets must be at least 1';
    else if (!Number.isInteger(Number(ticketCount)))
      newErrors.ticketCount = 'Number of tickets must be a whole number';
    else if (ticketCount > seatsLeft)
      newErrors.ticketCount = `Only ${seatsLeft} seat(s) available`;
    else if (ticketCount > 5)
      newErrors.ticketCount = 'Maximum 5 tickets per booking';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    const formData = { ...form, ticketCount: Number(ticketCount) };

    // Paid event → go to payment page
    if (event.price > 0) {
      navigate('/payment', { state: { event, formData } });
      return;
    }

    // Free event → register directly
    setSubmitting(true);
    const result = await registerForEvent(id, formData);
    if (result.success) {
      toast.success(`🎉 Registered! Ticket: ${result.registration.ticketId}`);
      setShowForm(false);
    } else {
      toast.error(result.message);
    }
    setSubmitting(false);
  };

  const handleReset = () => {
    setForm({
      studentName: '', email: '', phone: '',
      rollNumber: '', department: '', year: ''
    });
    setTicketCount(1);
    setErrors({});
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <div className="student-layout">
      <Navbar role="student" />
      <main className="student-main">
        <div className="event-detail-container">
          <button className="back-btn" onClick={() => navigate('/events')}>← Back to Events</button>

          <div className="event-detail-grid">
            {/* ── Left: Event Info ── */}
            <div className="event-detail-main">
              <div className="event-detail-banner" style={{ background: gradient }}>
                <div className="event-detail-banner-icon">
                  {event.category === 'Technical Fest' ? '🚀' :
                   event.category === 'Seminar'        ? '🎤' :
                   event.category === 'Hackathon'      ? '💻' :
                   event.category === 'Workshop'       ? '🛠️' :
                   event.category === 'Cultural'       ? '🎭' : '📅'}
                </div>
                <span className="event-detail-cat">{event.category}</span>
              </div>

              <div className="event-detail-body">
                <h1>{event.title}</h1>
                <p className="event-detail-organizer">Organized by: <strong>{event.organizer}</strong></p>

                <div className="event-detail-info-grid">
                  {[
                    { icon: '📅', label: 'Date',      value: formatDate(event.date) },
                    { icon: '🕐', label: 'Time',      value: `${event.time}${event.endTime ? ' – ' + event.endTime : ''}` },
                    { icon: '📍', label: 'Venue',     value: event.venue },
                    { icon: '💰', label: 'Entry Fee', value: event.price === 0 ? 'FREE' : `₹${event.price} per ticket` },
                  ].map(item => (
                    <div className="info-item" key={item.label}>
                      <span className="info-icon">{item.icon}</span>
                      <div>
                        <div className="info-label">{item.label}</div>
                        <div className="info-value">{item.value}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="event-detail-desc">
                  <h3>About This Event</h3>
                  <p>{event.description}</p>
                </div>

                {event.tags?.length > 0 && (
                  <div className="event-tags">
                    {event.tags.map(tag => <span key={tag} className="event-tag">#{tag}</span>)}
                  </div>
                )}

                {/* Seats progress */}
                <div className="seats-section">
                  <div className="seats-header">
                    <span>Seats Filled</span>
                    <span>{event.registeredCount ?? confirmedRegs.length} / {event.totalSeats}</span>
                  </div>
                  <div className="seats-progress">
                    <div className="seats-progress-fill" style={{
                      width: `${((event.registeredCount ?? confirmedRegs.length) / event.totalSeats) * 100}%`,
                      background: seatsLeft === 0 ? '#ef4444' : seatsLeft < 20 ? '#f59e0b' : '#10b981'
                    }} />
                  </div>
                  <div className="seats-remaining">
                    {seatsLeft > 0 ? `${seatsLeft} seats remaining` : '⚠️ Fully Booked'}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Right: Registration ── */}
            <div className="event-detail-sidebar">
              {alreadyRegistered && myReg ? (
                /* Already registered — show ticket */
                <div className="ticket-card">
                  <div className="ticket-header">
                    <span className="ticket-check">✅</span>
                    <h3>You're Registered!</h3>
                  </div>
                  <div className="ticket-id-display">
                    <div className="ticket-id-label">Your Ticket ID</div>
                    <div className="ticket-id-value">{myReg.ticketId}</div>
                  </div>
                  <div className="ticket-details">
                    <div className="td-row"><span>Name</span><span>{myReg.studentName}</span></div>
                    <div className="td-row"><span>Roll No</span><span>{myReg.rollNumber}</span></div>
                    <div className="td-row"><span>Tickets</span><span>{myReg.ticketCount || 1}</span></div>
                    <div className="td-row"><span>Amount</span>
                      <span>{myReg.amount === 0 ? 'Free' : `₹${myReg.amount}`}</span>
                    </div>
                    <div className="td-row"><span>Status</span>
                      <span className="status-confirmed">Confirmed ✓</span>
                    </div>
                    <div className="td-row"><span>Registered</span>
                      <span>{new Date(myReg.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                  </div>
                  <button className="btn-my-tickets" onClick={() => navigate('/my-tickets')}>
                    View All My Tickets
                  </button>
                </div>
              ) : (
                /* Not registered — show booking form */
                <div className="register-card">
                  <h3>Book Tickets</h3>

                  {/* Quick summary */}
                  <div className="register-summary">
                    <div className="rs-row">
                      <span>Price per ticket</span>
                      <span className="rs-price">{event.price === 0 ? 'FREE' : `₹${event.price}`}</span>
                    </div>
                    <div className="rs-row">
                      <span>Available seats</span>
                      <span className={seatsLeft < 20 ? 'rs-warn' : ''}>{seatsLeft}</span>
                    </div>
                  </div>

                  {seatsLeft > 0 ? (
                    !showForm ? (
                      <button className="btn-register-now" onClick={() => setShowForm(true)}>
                        Book Now →
                      </button>
                    ) : (
                      <form onSubmit={handleRegister} className="reg-form" noValidate>
                        <h4>Registration Details</h4>

                        {/* Full Name */}
                        <div className="rf-group">
                          <label>Full Name *</label>
                          <input type="text" name="studentName" value={form.studentName}
                            onChange={handleChange} placeholder="Your full name" />
                          {errors.studentName && <span className="field-error">⚠ {errors.studentName}</span>}
                        </div>

                        {/* Email */}
                        <div className="rf-group">
                          <label>Email ID *</label>
                          <input type="email" name="email" value={form.email}
                            onChange={handleChange} placeholder="your@email.com" />
                          {errors.email && <span className="field-error">⚠ {errors.email}</span>}
                        </div>

                        {/* Phone */}
                        <div className="rf-group">
                          <label>Phone *</label>
                          <input type="tel" name="phone" value={form.phone}
                            onChange={handleChange} placeholder="10-digit number" />
                          {errors.phone && <span className="field-error">⚠ {errors.phone}</span>}
                        </div>

                        {/* Roll Number */}
                        <div className="rf-group">
                          <label>Roll Number *</label>
                          <input type="text" name="rollNumber" value={form.rollNumber}
                            onChange={handleChange} placeholder="e.g. CS21001" />
                          {errors.rollNumber && <span className="field-error">⚠ {errors.rollNumber}</span>}
                        </div>

                        {/* Department + Year */}
                        <div className="rf-row">
                          <div className="rf-group">
                            <label>Department *</label>
                            <input type="text" name="department" value={form.department}
                              onChange={handleChange} placeholder="e.g. CSE" />
                            {errors.department && <span className="field-error">⚠ {errors.department}</span>}
                          </div>
                          <div className="rf-group">
                            <label>Year *</label>
                            <input type="text" name="year" value={form.year}
                              onChange={handleChange} placeholder="e.g. 3rd Year" />
                            {errors.year && <span className="field-error">⚠ {errors.year}</span>}
                          </div>
                        </div>

                        {/* Number of Tickets */}
                        <div className="rf-group">
                          <label>Number of Tickets * (max 5)</label>
                          <input
                            type="number"
                            name="ticketCount"
                            value={ticketCount}
                            min="1"
                            max={Math.min(5, seatsLeft)}
                            onChange={e => {
                              setTicketCount(Number(e.target.value));
                              if (errors.ticketCount) setErrors({ ...errors, ticketCount: '' });
                            }}
                            placeholder="1"
                          />
                          {errors.ticketCount && <span className="field-error">⚠ {errors.ticketCount}</span>}
                        </div>

                        {/* Booking Summary */}
                        <div className="booking-summary-box">
                          <div className="bsb-title">📋 Booking Summary</div>
                          <div className="bsb-row">
                            <span>Event</span>
                            <span>{event.title.slice(0, 28)}{event.title.length > 28 ? '...' : ''}</span>
                          </div>
                          <div className="bsb-row">
                            <span>Name</span>
                            <span>{form.studentName || '—'}</span>
                          </div>
                          <div className="bsb-row">
                            <span>Tickets</span>
                            <span>{ticketCount}</span>
                          </div>
                          <div className="bsb-row">
                            <span>Price per ticket</span>
                            <span>{event.price === 0 ? 'Free' : `₹${event.price}`}</span>
                          </div>
                          <div className="bsb-divider" />
                          <div className="bsb-row bsb-total">
                            <span>Total Amount</span>
                            <span>{totalAmount === 0 ? 'FREE' : `₹${totalAmount}`}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="rf-actions">
                          <button type="button" className="btn-cancel-reg"
                            onClick={() => { setShowForm(false); handleReset(); }}>
                            Reset
                          </button>
                          <button type="submit" className="btn-confirm-reg" disabled={submitting}>
                            {submitting
                              ? '...'
                              : event.price > 0
                                ? `Pay ₹${totalAmount} →`
                                : 'Confirm Booking'}
                          </button>
                        </div>
                      </form>
                    )
                  ) : (
                    <div className="fully-booked-msg">
                      <span>😔</span>
                      <p>This event is fully booked</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EventDetailPage;
