import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import { useData } from '../../context/DataContext';
import './AdminRegistrations.css';

const AdminRegistrations = () => {
  const { registrations, events, fetchRegistrations, fetchEvents, deleteRegistration } = useData();
  const [search,       setSearch]       = useState('');
  const [eventFilter,  setEventFilter]  = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy,       setSortBy]       = useState('date');
  const [refreshing,   setRefreshing]   = useState(false);

  const loadData = async () => {
    await Promise.all([fetchRegistrations(), fetchEvents({ showAll: 'true' })]);
  };

  useEffect(() => {
    loadData();
    // Auto-refresh every 20 seconds
    const interval = setInterval(loadData, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const filtered = registrations
    .filter(r => {
      const matchSearch =
        r.studentName?.toLowerCase().includes(search.toLowerCase()) ||
        r.email?.toLowerCase().includes(search.toLowerCase()) ||
        r.rollNumber?.toLowerCase().includes(search.toLowerCase()) ||
        r.ticketId?.toLowerCase().includes(search.toLowerCase());
      const matchEvent  = eventFilter === 'all' || (r.eventId?._id || r.eventId) === eventFilter;
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchSearch && matchEvent && matchStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'name') return a.studentName?.localeCompare(b.studentName);
      return 0;
    });

  const handleDelete = async (regId, name) => {
    if (window.confirm(`Remove registration for ${name}?`)) {
      try {
        await deleteRegistration(regId);
        toast.success('Registration removed');
      } catch (err) {
        toast.error(err.message);
      }
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
  const formatTime = (d) => new Date(d).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit'
  });

  const confirmed     = registrations.filter(r => r.status === 'confirmed').length;
  const cancelled     = registrations.filter(r => r.status === 'cancelled').length;
  const totalRevenue  = registrations.filter(r => r.status === 'confirmed').reduce((s, r) => s + (r.amount || 0), 0);

  return (
    <div className="admin-layout">
      <Navbar role="admin" />
      <main className="admin-main">
        <div className="admin-container">
          <div className="admin-page-header">
            <div>
              <h1>All Registrations</h1>
              <p>{registrations.length} total registrations</p>
            </div>
            <button
              onClick={handleManualRefresh}
              disabled={refreshing}
              style={{
                background: refreshing ? '#e2e8f0' : 'var(--primary)',
                color: refreshing ? 'var(--gray)' : 'white',
                border: 'none',
                padding: '10px 22px',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: refreshing ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s'
              }}
            >
              {refreshing ? '⏳ Refreshing...' : '🔄 Refresh'}
            </button>
          </div>

          <div className="reg-summary">
            <div className="rs-card green"><span className="rs-icon">✅</span><div><div className="rs-val">{confirmed}</div><div className="rs-lbl">Confirmed</div></div></div>
            <div className="rs-card red"><span className="rs-icon">❌</span><div><div className="rs-val">{cancelled}</div><div className="rs-lbl">Cancelled</div></div></div>
            <div className="rs-card blue"><span className="rs-icon">📋</span><div><div className="rs-val">{registrations.length}</div><div className="rs-lbl">Total</div></div></div>
            <div className="rs-card orange"><span className="rs-icon">💰</span><div><div className="rs-val">₹{totalRevenue}</div><div className="rs-lbl">Revenue</div></div></div>
          </div>

          <div className="reg-filters">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input type="text" placeholder="Search by name, email, roll no, ticket ID..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="filter-row">
              <select value={eventFilter} onChange={e => setEventFilter(e.target.value)}>
                <option value="all">All Events</option>
                {events.map(e => <option key={e._id} value={e._id}>{e.title.slice(0, 40)}</option>)}
              </select>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="all">All Status</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="date">Sort: Latest First</option>
                <option value="name">Sort: Name A-Z</option>
              </select>
            </div>
          </div>

          <div className="admin-card">
            <div className="table-info">
              Showing <strong>{filtered.length}</strong> of {registrations.length} registrations
            </div>
            {filtered.length === 0 ? (
              <div className="empty-state"><div>📋</div><p>No registrations found</p></div>
            ) : (
              <div className="reg-table-wrapper">
                <table className="reg-table">
                  <thead>
                    <tr>
                      <th>#</th><th>Student</th><th>Roll No</th><th>Event</th>
                      <th>Department</th><th>Year</th><th>Tickets</th><th>Ticket ID</th>
                      <th>Amount</th><th>Registered On</th><th>Status</th><th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((reg, idx) => {
                      const ev = reg.eventId;
                      return (
                        <tr key={reg._id} className={reg.status === 'cancelled' ? 'row-cancelled' : ''}>
                          <td className="idx-cell">{idx + 1}</td>
                          <td>
                            <div className="student-cell">
                              <div className="sc-avatar">{reg.studentName?.[0]}</div>
                              <div>
                                <div className="sc-name">{reg.studentName}</div>
                                <div className="sc-email">{reg.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="roll-cell">{reg.rollNumber}</td>
                          <td>
                            <div className="event-name-cell">
                              {ev?.title?.slice(0, 30)}{ev?.title?.length > 30 ? '...' : ''}
                            </div>
                          </td>
                          <td>{reg.department}</td>
                          <td>{reg.year}</td>
                          <td style={{ fontWeight: 700, color: 'var(--primary)', textAlign: 'center' }}>
                            {reg.ticketCount || 1}
                          </td>
                          <td><span className="ticket-id-cell">{reg.ticketId}</span></td>
                          <td>
                            {reg.amount === 0
                              ? <span className="amount-free">Free</span>
                              : <span className="amount-paid">₹{reg.amount}</span>
                            }
                          </td>
                          <td className="date-cell">
                            <div>{formatDate(reg.createdAt)}</div>
                            <div className="time-sub">{formatTime(reg.createdAt)}</div>
                          </td>
                          <td>
                            <span className={`status-badge ${reg.status}`}>
                              {reg.status === 'confirmed' ? '✓ Confirmed' : '✗ Cancelled'}
                            </span>
                          </td>
                          <td>
                            <button className="tbl-btn-delete"
                              onClick={() => handleDelete(reg._id, reg.studentName)}>
                              🗑️
                            </button>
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

export default AdminRegistrations;
