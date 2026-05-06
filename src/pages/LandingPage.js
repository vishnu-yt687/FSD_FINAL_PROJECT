import React from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const LandingPage = () => {
  return (
    <div className="landing">
      {/* Header */}
      <header className="landing-header">
        <div className="landing-header-inner">
          <div className="landing-logo">
            <span>🎟️</span> EventHub
          </div>
          <div className="landing-header-actions">
            <Link to="/login" className="btn-outline">Login</Link>
            <Link to="/register" className="btn-primary-sm">Register</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">🎓 Department Event Management System</div>
          <h1 className="hero-title">
            Book Your Spot at<br />
            <span className="gradient-text">Amazing Events</span>
          </h1>
          <p className="hero-subtitle">
            Discover technical fests, seminars, hackathons, workshops, and cultural events.
            Register in seconds and manage your tickets all in one place.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn-hero-primary">Get Started Free</Link>
            <Link to="/login" className="btn-hero-secondary">Sign In →</Link>
          </div>
          <div className="hero-stats">
            <div className="stat"><span className="stat-num">6+</span><span className="stat-label">Events</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">500+</span><span className="stat-label">Seats</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">2</span><span className="stat-label">Dashboards</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card-stack">
            <div className="floating-card card-1">
              <div className="fc-icon">🚀</div>
              <div className="fc-info">
                <div className="fc-title">TechFest 2025</div>
                <div className="fc-sub">May 15 · Free Entry</div>
              </div>
            </div>
            <div className="floating-card card-2">
              <div className="fc-icon">💻</div>
              <div className="fc-info">
                <div className="fc-title">CodeSprint Hackathon</div>
                <div className="fc-sub">May 2 · ₹100</div>
              </div>
            </div>
            <div className="floating-card card-3">
              <div className="fc-icon">🎤</div>
              <div className="fc-info">
                <div className="fc-title">AI/ML Seminar</div>
                <div className="fc-sub">Apr 28 · Free Entry</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="features-inner">
          <h2 className="section-title">Everything You Need</h2>
          <p className="section-sub">A complete platform for students and administrators</p>
          <div className="features-grid">
            {[
              { icon: '🎪', title: 'Browse Events', desc: 'Explore all upcoming technical fests, seminars, hackathons, and cultural events.' },
              { icon: '🎫', title: 'Instant Booking', desc: 'Register for events in seconds. Get a unique ticket ID instantly.' },
              { icon: '📊', title: 'Admin Dashboard', desc: 'Admins can manage events, view all registrations, and track attendance.' },
              { icon: '🔒', title: 'Secure Access', desc: 'Role-based access control for students and administrators.' },
              { icon: '📱', title: 'Responsive Design', desc: 'Works perfectly on desktop, tablet, and mobile devices.' },
              { icon: '📋', title: 'Registration Reports', desc: 'Admins can view detailed registration data with filters and export.' },
            ].map((f, i) => (
              <div className="feature-card" key={i}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-inner">
          <h2>Ready to Join?</h2>
          <p>Create your account and start booking event tickets today.</p>
          <div className="cta-actions">
            <Link to="/register" className="btn-hero-primary">Register as Student</Link>
            <Link to="/login" className="btn-hero-secondary-white">Admin Login →</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>© 2025 EventHub · Department Event Booking System · Built with React & ❤️</p>
      </footer>
    </div>
  );
};

export default LandingPage;
