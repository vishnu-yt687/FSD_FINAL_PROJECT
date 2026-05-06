import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import './PaymentPage.css';

const PaymentPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { registerForEvent } = useData();

  // If no state passed, redirect back
  if (!state || !state.event || !state.formData) {
    navigate('/events');
    return null;
  }

  const { event, formData } = state;
  const ticketCount = formData.ticketCount || 1;
  const totalAmount = event.price * ticketCount;

  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState('form'); // 'form' | 'processing' | 'success'
  const [ticketId, setTicketId] = useState('');

  const handleCardChange = e => setCard({ ...card, [e.target.name]: e.target.value });

  // Format card number with spaces
  const formatCardNumber = (val) =>
    val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  // Format expiry MM/YY
  const formatExpiry = (val) => {
    const clean = val.replace(/\D/g, '').slice(0, 4);
    return clean.length >= 3 ? clean.slice(0, 2) + '/' + clean.slice(2) : clean;
  };

  const validate = () => {
    if (method === 'upi') {
      if (!upiId.includes('@')) {
        toast.error('Enter a valid UPI ID (e.g. name@upi)');
        return false;
      }
    }
    if (method === 'card') {
      if (card.number.replace(/\s/g, '').length < 16) {
        toast.error('Enter a valid 16-digit card number');
        return false;
      }
      if (!card.name.trim()) {
        toast.error('Enter cardholder name');
        return false;
      }
      if (card.expiry.length < 5) {
        toast.error('Enter a valid expiry date');
        return false;
      }
      if (card.cvv.length < 3) {
        toast.error('Enter a valid CVV');
        return false;
      }
    }
    return true;
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setProcessing(true);
    setStep('processing');

    // Simulate payment processing delay
    await new Promise(r => setTimeout(r, 2500));

    // Register for the event
    const result = await registerForEvent(event._id, formData);

    if (result.success) {
      setTicketId(result.registration.ticketId);
      setStep('success');
    } else {
      toast.error(result.message);
      setStep('form');
      setProcessing(false);
    }
  };

  // ── Processing screen ──────────────────────────────────
  if (step === 'processing') {
    return (
      <div className="student-layout">
        <Navbar role="student" />
        <div className="payment-processing">
          <div className="processing-card">
            <div className="processing-spinner" />
            <h2>Processing Payment</h2>
            <p>Please wait, do not close this window...</p>
            <div className="processing-amount">₹{totalAmount}</div>
          </div>
        </div>
      </div>
    );
  }

  // ── Success screen ─────────────────────────────────────
  if (step === 'success') {
    return (
      <div className="student-layout">
        <Navbar role="student" />
        <div className="payment-processing">
          <div className="success-card">
            <div className="success-icon">✅</div>
            <h2>Payment Successful!</h2>
            <p>You are now registered for <strong>{event.title}</strong></p>

            <div className="success-ticket">
              <div className="st-label">Your Ticket ID</div>
              <div className="st-value">{ticketId}</div>
            </div>

            <div className="success-details">
              <div className="sd-row"><span>Amount Paid</span><span>₹{totalAmount}</span></div>
              <div className="sd-row"><span>Tickets</span><span>{ticketCount}</span></div>
              <div className="sd-row"><span>Event Date</span><span>{new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
              <div className="sd-row"><span>Venue</span><span>{event.venue.split(',')[0]}</span></div>
              <div className="sd-row"><span>Name</span><span>{formData.studentName}</span></div>
            </div>

            <div className="success-actions">
              <button className="btn-view-tickets" onClick={() => navigate('/my-tickets')}>
                View My Tickets
              </button>
              <button className="btn-back-events" onClick={() => navigate('/events')}>
                Browse More Events
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Payment form ───────────────────────────────────────
  return (
    <div className="student-layout">
      <Navbar role="student" />
      <main className="student-main">
        <div className="payment-container">
          <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>

          <div className="payment-grid">
            {/* Left — Payment form */}
            <div className="payment-form-card">
              <h2>Complete Payment</h2>
              <p className="payment-subtitle">Choose your preferred payment method</p>

              {/* Method tabs */}
              <div className="method-tabs">
                {[
                  { key: 'upi',     label: '📱 UPI' },
                  { key: 'card',    label: '💳 Card' },
                  { key: 'netbank', label: '🏦 Net Banking' },
                ].map(m => (
                  <button
                    key={m.key}
                    className={`method-tab ${method === m.key ? 'active' : ''}`}
                    onClick={() => setMethod(m.key)}
                    type="button"
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handlePay} className="payment-form">

                {/* UPI */}
                {method === 'upi' && (
                  <div className="method-section">
                    <div className="upi-logos">
                      {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map(app => (
                        <div key={app} className="upi-app">{app}</div>
                      ))}
                    </div>
                    <div className="pay-form-group">
                      <label>UPI ID</label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={e => setUpiId(e.target.value)}
                        placeholder="yourname@upi"
                        required
                      />
                      <span className="field-hint">e.g. mobilenumber@upi, name@okaxis</span>
                    </div>
                  </div>
                )}

                {/* Card */}
                {method === 'card' && (
                  <div className="method-section">
                    <div className="card-preview">
                      <div className="cp-chip">▬▬</div>
                      <div className="cp-number">
                        {card.number || '•••• •••• •••• ••••'}
                      </div>
                      <div className="cp-bottom">
                        <div>
                          <div className="cp-label">Card Holder</div>
                          <div className="cp-val">{card.name || 'YOUR NAME'}</div>
                        </div>
                        <div>
                          <div className="cp-label">Expires</div>
                          <div className="cp-val">{card.expiry || 'MM/YY'}</div>
                        </div>
                      </div>
                    </div>

                    <div className="pay-form-group">
                      <label>Card Number</label>
                      <input
                        type="text"
                        name="number"
                        value={card.number}
                        onChange={e => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        required
                      />
                    </div>
                    <div className="pay-form-group">
                      <label>Cardholder Name</label>
                      <input
                        type="text"
                        name="name"
                        value={card.name}
                        onChange={handleCardChange}
                        placeholder="Name on card"
                        required
                      />
                    </div>
                    <div className="pay-form-row">
                      <div className="pay-form-group">
                        <label>Expiry Date</label>
                        <input
                          type="text"
                          name="expiry"
                          value={card.expiry}
                          onChange={e => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                          placeholder="MM/YY"
                          maxLength={5}
                          required
                        />
                      </div>
                      <div className="pay-form-group">
                        <label>CVV</label>
                        <input
                          type="password"
                          name="cvv"
                          value={card.cvv}
                          onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                          placeholder="•••"
                          maxLength={3}
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Net Banking */}
                {method === 'netbank' && (
                  <div className="method-section">
                    <div className="bank-grid">
                      {['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB', 'BOB', 'Other'].map(bank => (
                        <div key={bank} className="bank-option">
                          <input type="radio" name="bank" id={bank} value={bank} />
                          <label htmlFor={bank}>{bank}</label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button type="submit" className="btn-pay" disabled={processing}>
                  {processing ? <span className="btn-spinner" /> : `Pay ₹${totalAmount} →`}
                </button>

                <div className="secure-badge">
                  🔒 100% Secure Payment · SSL Encrypted
                </div>
              </form>
            </div>

            {/* Right — Order summary */}
            <div className="order-summary">
              <h3>Order Summary</h3>

              <div className="os-event">
                <div className="os-event-icon">
                  {event.category === 'Technical Fest' ? '🚀' :
                   event.category === 'Seminar'        ? '🎤' :
                   event.category === 'Hackathon'      ? '💻' :
                   event.category === 'Workshop'       ? '🛠️' :
                   event.category === 'Cultural'       ? '🎭' : '📅'}
                </div>
                <div>
                  <div className="os-event-title">{event.title}</div>
                  <div className="os-event-cat">{event.category}</div>
                </div>
              </div>

              <div className="os-details">
                <div className="os-row"><span>📅 Date</span><span>{new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
                <div className="os-row"><span>🕐 Time</span><span>{event.time}</span></div>
                <div className="os-row"><span>📍 Venue</span><span>{event.venue.split(',')[0]}</span></div>
                <div className="os-row"><span>👤 Name</span><span>{formData.studentName}</span></div>
                <div className="os-row"><span>🆔 Roll No</span><span>{formData.rollNumber}</span></div>
                <div className="os-row"><span>🎫 Tickets</span><span>{ticketCount}</span></div>
              </div>

              <div className="os-divider" />

              <div className="os-price-breakdown">
                <div className="os-row"><span>Price per ticket</span><span>₹{event.price}</span></div>
                <div className="os-row"><span>No. of tickets</span><span>× {ticketCount}</span></div>
                <div className="os-row"><span>Platform Fee</span><span>₹0</span></div>
                <div className="os-row os-total"><span>Total</span><span>₹{totalAmount}</span></div>
              </div>

              <div className="os-note">
                🎫 Ticket will be generated instantly after payment
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PaymentPage;
