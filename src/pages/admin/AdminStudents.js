import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import { useData } from '../../context/DataContext';
import { registrationsAPI } from '../../services/api';
import './AdminStudents.css';

const StudentDetailModal = ({ student, onClose }) => {
  const [regs, setRegs]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        // Fetch all registrations for this student
        const { data } = await registrationsAPI.getAll({ userId: student._id });
        setRegs(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [student._id]);

  const confirmed  = regs.filter(r => r.status === 'confirmed');
  const cancelled  = regs.filter(r => r.status === 'cancelled');
  const totalSpent = confirmed.reduce((s, r) => s + (r.amount || 0), 0);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  const isPast = (dateStr) => new Date(dateStr) < new Date();

  const EVENT_ICONS = {
    'Technical Fest': '🚀', 'Seminar': '🎤', 'Hackathon': '💻',
    'Workshop': '🛠️', 'Cultural': '🎭'
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-student-info">
            <div className="modal-avatar">{student.avatar || student.name[0]}</div>
            <div>
              <h2>{student.name}</h2>
              <p>{student.rollNumber} · {student.department} · {student.year}</p>
              <p>{student.email} · {student.phone}</p>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Stats */}
        <div className="modal-stats">
          <div className="ms-card blue">
            <div className="ms-val">{regs.length}</div>
            <div className="ms-lbl">Total Bookings</div>
          </div>
          <div className="ms-card green">
            <div className="ms-val">{confirmed.length}</div>
            <div className="ms-lbl">Confirmed</div>
          </div>
          <div className="ms-card red">
            <div className="ms-val">{cancelled.length}</div>
            <div className="ms-lbl">Cancelled</div>
          </div>
          <div className="ms-card orange">
            <div className="ms-val">₹{totalSpent}</div>
            <div className="ms-lbl">Total Spent</div>
          </div>
        </div>

        {/* Registrations list */}
        <div className="modal-regs-title">Registration History</div>

        {loading ? (
          <div className="modal-loading">Loading registrations...</div>
        ) : regs.length === 0 ? (
          <div className="modal-empty">No registrations found for this student.</div>
        ) : (
          <div className="modal-regs-list">
            {/* Present/Upcoming */}
            {confirmed.filter(r => r.eventId && !isPast(r.eventId.date)).length > 0 && (
              <div className="regs-section">
                <div className="regs-section-label upcoming-label">📅 Upcoming Events</div>
                {confirmed
                  .filter(r => r.eventId && !isPast(r.eventId.date))
                  .map(reg => (
                    <RegCard key={reg._id} reg={reg} EVENT_ICONS={EVENT_ICONS} formatDate={formatDate} type="upcoming" />
                  ))}
              </div>
            )}

            {/* Past */}
            {regs.filter(r => r.eventId && isPast(r.eventId.date)).length > 0 && (
              <div className="regs-section">
                <div className="regs-section-label past-label">🕐 Past Events</div>
                {regs
                  .filter(r => r.eventId && isPast(r.eventId.date))
                  .map(reg => (
                    <RegCard key={reg._id} reg={reg} EVENT_ICONS={EVENT_ICONS} formatDate={formatDate} type="past" />
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const RegCard = ({ reg, EVENT_ICONS, formatDate, type }) => {
  const ev = reg.eventId;
  if (!ev) return null;
  return (
    <div className={`modal-reg-item ${reg.status === 'cancelled' ? 'cancelled' : ''} ${type === 'past' ? 'past' : ''}`}>
      <div className="mri-icon">{EVENT_ICONS[ev.category] || '📅'}</div>
      <div className="mri-info">
        <div className="mri-title">{ev.title}</div>
        <div className="mri-meta">
          <span>📅 {formatDate(ev.date)}</span>
          <span>🕐 {ev.time}</span>
          <span>📍 {ev.venue?.split(',')[0]}</span>
          <span>🎫 {reg.ticketCount || 1} ticket{(reg.ticketCount || 1) > 1 ? 's' : ''}</span>
        </div>
      </div>
      <div className="mri-right">
        <div className="mri-ticket">{reg.ticketId}</div>
        <div className={`mri-status ${reg.status}`}>
          {reg.status === 'confirmed' ? '✓ Confirmed' : '✗ Cancelled'}
        </div>
        <div className="mri-amount">
          {reg.amount === 0 ? 'Free' : `₹${reg.amount}`}
        </div>
      </div>
    </div>
  );
};

// ── Main AdminStudents page ───────────────────────────────
const AdminStudents = () => {
  const { students, fetchStudents } = useData();
  const [search,     setSearch]     = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [selected,   setSelected]   = useState(null);

  useEffect(() => {
    fetchStudents();
    const interval = setInterval(fetchStudents, 30000);
    return () => clearInterval(interval);
  }, []);

  const departments = ['all', ...new Set(students.map(s => s.department).filter(Boolean))];
  const years       = ['all', ...new Set(students.map(s => s.year).filter(Boolean))];

  const filtered = students.filter(s => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      (s.rollNumber || '').toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === 'all' || s.department === deptFilter;
    const matchYear = yearFilter === 'all' || s.year === yearFilter;
    return matchSearch && matchDept && matchYear;
  });

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  return (
    <div className="admin-layout">
      <Navbar role="admin" />
      <main className="admin-main">
        <div className="admin-container">
          <div className="admin-page-header">
            <div>
              <h1>Registered Students</h1>
              <p>{students.length} students registered · Click a card to view registration history</p>
            </div>
          </div>

          {/* Filters */}
          <div className="students-filters">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input type="text" placeholder="Search by name, email, roll number..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="filter-row">
              <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
                <option value="all">All Departments</option>
                {departments.filter(d => d !== 'all').map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <select value={yearFilter} onChange={e => setYearFilter(e.target.value)}>
                <option value="all">All Years</option>
                {years.filter(y => y !== 'all').map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Students grid */}
          <div className="students-grid">
            {filtered.length === 0 ? (
              <div className="empty-state-full">
                <div>👥</div>
                <p>No students found</p>
              </div>
            ) : filtered.map(student => {
              const s = student.stats || {};
              return (
                <div
                  key={student._id}
                  className="student-card clickable"
                  onClick={() => setSelected(student)}
                  title="Click to view registration history"
                >
                  <div className="student-card-header">
                    <div className="student-avatar-lg">{student.avatar || student.name[0]}</div>
                    <div className="student-basic">
                      <div className="student-name">{student.name}</div>
                      <div className="student-roll">{student.rollNumber}</div>
                    </div>
                    <div className="view-details-hint">👁 View</div>
                  </div>

                  <div className="student-details">
                    <div className="sd-row"><span>✉️</span><span>{student.email}</span></div>
                    {student.phone && <div className="sd-row"><span>📱</span><span>{student.phone}</span></div>}
                    <div className="sd-row"><span>🏛️</span><span>{student.department}</span></div>
                    <div className="sd-row"><span>📚</span><span>{student.year}</span></div>
                    <div className="sd-row"><span>📅</span><span>Joined {formatDate(student.createdAt)}</span></div>
                  </div>

                  <div className="student-stats-row">
                    <div className="ss-item">
                      <div className="ss-val">{s.confirmed || 0}</div>
                      <div className="ss-lbl">Events</div>
                    </div>
                    <div className="ss-divider" />
                    <div className="ss-item">
                      <div className="ss-val">₹{s.totalSpent || 0}</div>
                      <div className="ss-lbl">Spent</div>
                    </div>
                    <div className="ss-divider" />
                    <div className="ss-item">
                      <div className="ss-val">{s.cancelled || 0}</div>
                      <div className="ss-lbl">Cancelled</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Student Detail Modal */}
      {selected && (
        <StudentDetailModal
          student={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
};

export default AdminStudents;
