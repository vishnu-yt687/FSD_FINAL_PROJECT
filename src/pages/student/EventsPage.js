import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import EventCard from '../../components/EventCard';
import { useData } from '../../context/DataContext';
import './EventsPage.css';

const CATEGORIES = ['All', 'Technical Fest', 'Seminar', 'Hackathon', 'Workshop', 'Cultural'];

const EventsPage = () => {
  const { events, fetchEvents, loadingEvents } = useData();
  const [search, setSearch]           = useState('');
  const [category, setCategory]       = useState('All');
  const [priceFilter, setPriceFilter] = useState('all');
  const [sort, setSort]               = useState('date');

  useEffect(() => { fetchEvents(); }, []);

  // Filter out expired events for students — event is expired if date+endTime has passed
  const isExpired = (event) => {
    const endTimeStr = event.endTime || '23:59';
    const eventEnd = new Date(`${event.date}T${endTimeStr}:00`);
    return eventEnd < new Date();
  };

  const filtered = events
    .filter(e => !isExpired(e)) // hide expired events
    .filter(e => {
      const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.description.toLowerCase().includes(search.toLowerCase()) ||
        e.organizer.toLowerCase().includes(search.toLowerCase());
      const matchCat   = category === 'All' || e.category === category;
      const matchPrice = priceFilter === 'all' ||
        (priceFilter === 'free' && e.price === 0) ||
        (priceFilter === 'paid' && e.price > 0);
      return matchSearch && matchCat && matchPrice;
    })
    .sort((a, b) => {
      if (sort === 'date')  return new Date(a.date) - new Date(b.date);
      if (sort === 'price') return a.price - b.price;
      if (sort === 'seats') return b.totalSeats - a.totalSeats;
      return 0;
    });

  return (
    <div className="student-layout">
      <Navbar role="student" />
      <main className="student-main">
        <div className="events-page-container">
          <div className="events-page-header">
            <div>
              <h1>Upcoming Events</h1>
              <p>{filtered.length} event{filtered.length !== 1 ? 's' : ''} found</p>
            </div>
          </div>

          {/* Filters */}
          <div className="events-filters">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search events, organizers..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button className="clear-search" onClick={() => setSearch('')}>✕</button>
              )}
            </div>
            <div className="filter-group">
              <select value={priceFilter} onChange={e => setPriceFilter(e.target.value)}>
                <option value="all">All Prices</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
              <select value={sort} onChange={e => setSort(e.target.value)}>
                <option value="date">Sort by Date</option>
                <option value="price">Sort by Price</option>
                <option value="seats">Sort by Seats</option>
              </select>
            </div>
          </div>

          {/* Category tabs */}
          <div className="category-tabs">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`cat-tab ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Events grid */}
          {loadingEvents ? (
            <div className="no-events">
              <div className="no-events-icon">⏳</div>
              <h3>Loading events...</h3>
            </div>
          ) : filtered.length > 0 ? (
            <div className="events-grid">
              {filtered.map(event => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          ) : (
            <div className="no-events">
              <div className="no-events-icon">🔍</div>
              <h3>No events found</h3>
              <p>Try adjusting your search or filters</p>
              <button onClick={() => { setSearch(''); setCategory('All'); setPriceFilter('all'); }}>
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default EventsPage;
