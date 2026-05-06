import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import { useData } from '../../context/DataContext';
import './AdminEventForm.css';

const CATEGORIES = ['Technical Fest', 'Seminar', 'Hackathon', 'Workshop', 'Cultural', 'Other'];
const IMAGE_KEYS = ['techfest', 'ai', 'hackathon', 'workshop', 'cultural', 'cyber', 'default'];

const EMPTY = {
  title: '', description: '', category: '', date: '', time: '', endTime: '',
  venue: '', totalSeats: '', price: '', image: 'default', organizer: '', tags: ''
};

const AdminEventForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, fetchEvents, createEvent, updateEvent } = useData();
  const isEdit = Boolean(id);

  const [form,       setForm]       = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit) {
      if (events.length === 0) fetchEvents();
      const event = events.find(e => (e._id || e.id) === id);
      if (event) {
        setForm({
          ...event,
          tags: Array.isArray(event.tags) ? event.tags.join(', ') : event.tags || ''
        });
      }
    }
  }, [id, events]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        totalSeats: parseInt(form.totalSeats),
        price: parseFloat(form.price) || 0,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : []
      };
      if (isEdit) {
        await updateEvent(id, payload);
        toast.success('Event updated successfully!');
      } else {
        await createEvent(payload);
        toast.success('Event created successfully!');
      }
      navigate('/admin/events');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-layout">
      <Navbar role="admin" />
      <main className="admin-main">
        <div className="admin-container">
          <div className="admin-page-header">
            <div>
              <h1>{isEdit ? 'Edit Event' : 'Create New Event'}</h1>
              <p>{isEdit ? 'Update event details' : 'Fill in the details to create a new event'}</p>
            </div>
            <button className="btn-back" onClick={() => navigate('/admin/events')}>← Back to Events</button>
          </div>

          <div className="event-form-card">
            <form onSubmit={handleSubmit} className="event-form">
              <div className="form-section">
                <h3 className="form-section-title">📋 Basic Information</h3>
                <div className="form-grid-1">
                  <div className="form-group">
                    <label>Event Title *</label>
                    <input type="text" name="title" value={form.title} onChange={handleChange}
                      placeholder="e.g. TechFest 2025" required />
                  </div>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Category *</label>
                    <select name="category" value={form.category} onChange={handleChange} required>
                      <option value="">Select Category</option>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Organizer *</label>
                    <input type="text" name="organizer" value={form.organizer} onChange={handleChange}
                      placeholder="e.g. CSE Department" required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Description *</label>
                  <textarea name="description" value={form.description} onChange={handleChange}
                    placeholder="Describe the event..." rows={4} required />
                </div>
              </div>

              <div className="form-section">
                <h3 className="form-section-title">📅 Date, Time & Venue</h3>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label>Date *</label>
                    <input type="date" name="date" value={form.date} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label>Start Time *</label>
                    <input type="time" name="time" value={form.time} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label>End Time</label>
                    <input type="time" name="endTime" value={form.endTime} onChange={handleChange} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Venue *</label>
                  <input type="text" name="venue" value={form.venue} onChange={handleChange}
                    placeholder="e.g. Main Auditorium, Block A" required />
                </div>
              </div>

              <div className="form-section">
                <h3 className="form-section-title">🎫 Capacity & Pricing</h3>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Total Seats *</label>
                    <input type="number" name="totalSeats" value={form.totalSeats} onChange={handleChange}
                      placeholder="e.g. 200" min="1" required />
                  </div>
                  <div className="form-group">
                    <label>Entry Fee (₹) — 0 for Free</label>
                    <input type="number" name="price" value={form.price} onChange={handleChange}
                      placeholder="0" min="0" step="0.01" />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3 className="form-section-title">🎨 Extras</h3>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label>Banner Theme</label>
                    <select name="image" value={form.image} onChange={handleChange}>
                      {IMAGE_KEYS.map(k => <option key={k} value={k}>{k}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Tags (comma-separated)</label>
                    <input type="text" name="tags" value={form.tags} onChange={handleChange}
                      placeholder="e.g. hackathon, coding, prizes" />
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-form-cancel" onClick={() => navigate('/admin/events')}>
                  Cancel
                </button>
                <button type="submit" className="btn-form-submit" disabled={submitting}>
                  {submitting ? '...' : isEdit ? '✓ Update Event' : '+ Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminEventForm;
