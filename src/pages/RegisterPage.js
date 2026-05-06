import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import './AuthPages.css';

const DEPARTMENTS = [
  'Computer Science', 'Information Technology', 'Electronics',
  'Mechanical', 'Civil', 'Electrical', 'Chemical', 'Biotechnology', 'Other'
];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

// ── Step indicators ───────────────────────────────────────
const StepIndicator = ({ current }) => (
  <div className="step-indicator">
    {['Fill Details', 'Verify Email', 'Done'].map((label, i) => (
      <div key={i} className={`step-item ${current === i ? 'active' : current > i ? 'done' : ''}`}>
        <div className="step-circle">{current > i ? '✓' : i + 1}</div>
        <div className="step-label">{label}</div>
        {i < 2 && <div className="step-line" />}
      </div>
    ))}
  </div>
);

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  // step: 'form' | 'otp' | 'done'
  const [step,            setStep]            = useState('form');
  const [loading,         setLoading]         = useState(false);
  const [showPass,        setShowPass]        = useState(false);
  const [otp,             setOtp]             = useState('');
  const [otpError,        setOtpError]        = useState('');
  const [resendCooldown,  setResendCooldown]  = useState(0);

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    phone: '', rollNumber: '', department: '', year: ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  // ── Step 1: Validate form and send OTP ───────────────
  const handleSendOtp = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.name.trim())       newErrors.name = 'Full name is required';
    if (!form.email.trim())      newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
                                 newErrors.email = 'Enter a valid email address';
    if (!form.phone.trim())      newErrors.phone = 'Phone is required';
    else if (!/^[0-9]{10}$/.test(form.phone))
                                 newErrors.phone = 'Enter a valid 10-digit phone number';
    if (!form.rollNumber.trim()) newErrors.rollNumber = 'Roll number is required';
    if (!form.department)        newErrors.department = 'Department is required';
    if (!form.year)              newErrors.year = 'Year is required';
    if (!form.password)          newErrors.password = 'Password is required';
    else if (form.password.length < 6)
                                 newErrors.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword)
                                 newErrors.confirmPassword = 'Passwords do not match';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fix the errors before continuing');
      return;
    }

    setLoading(true);
    try {
      await authAPI.sendRegistrationOtp(form.email);
      toast.success(`OTP sent to ${form.email}! Check your inbox.`);
      setStep('otp');
      startResendCooldown();
    } catch (err) {
      if (err.message.toLowerCase().includes('email')) {
        setErrors({ ...errors, email: err.message });
      }
      toast.error(err.message);
    }
    setLoading(false);
  };

  // ── Step 2: Verify OTP and create account ────────────
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setOtpError('Please enter the 6-digit OTP');
      return;
    }
    setLoading(true);
    setOtpError('');
    try {
      // Verify OTP
      await authAPI.verifyRegistrationOtp(form.email, otp);

      // Create account
      const { confirmPassword, ...userData } = form;
      const result = await register(userData);
      if (result.success) {
        setStep('done');
        toast.success('🎉 Account created! Welcome to EventHub!');
        setTimeout(() => navigate('/dashboard'), 2000);
      } else {
        toast.error(result.message);
      }
    } catch (err) {
      setOtpError(err.message);
      toast.error(err.message);
    }
    setLoading(false);
  };

  // ── Resend OTP ────────────────────────────────────────
  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setLoading(true);
    try {
      await authAPI.sendRegistrationOtp(form.email);
      toast.success('New OTP sent!');
      setOtp('');
      setOtpError('');
      startResendCooldown();
    } catch (err) {
      toast.error(err.message);
    }
    setLoading(false);
  };

  const startResendCooldown = () => {
    setResendCooldown(30);
    const timer = setInterval(() => {
      setResendCooldown(prev => {
        if (prev <= 1) { clearInterval(timer); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const stepIndex = step === 'form' ? 0 : step === 'otp' ? 1 : 2;

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-brand">🎟️ EventHub</div>
          <h2>
            {step === 'form' ? 'Join EventHub!' :
             step === 'otp'  ? 'Verify Email' :
             'Welcome! 🎉'}
          </h2>
          <p>
            {step === 'form' ? 'Create your student account to discover and register for exciting department events.' :
             step === 'otp'  ? `We sent a 6-digit OTP to ${form.email}. Enter it to verify your email.` :
             'Your account has been created successfully!'}
          </p>
          <div className="auth-illustration">
            {step === 'form' ? '🎓' : step === 'otp' ? '📧' : '✅'}
          </div>
          {step === 'form' && (
            <div className="auth-perks">
              <div className="perk">✅ Browse all events</div>
              <div className="perk">✅ Instant ticket booking</div>
              <div className="perk">✅ Manage your registrations</div>
            </div>
          )}
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <StepIndicator current={stepIndex} />

          {/* ── Step 1: Registration Form ── */}
          {step === 'form' && (
            <>
              <div className="auth-form-header">
                <h1>Create Account</h1>
                <p>Fill in your details to get started</p>
              </div>
              <form onSubmit={handleSendOtp} className="auth-form" noValidate>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <div className="input-wrapper">
                      <input type="text" name="name" value={form.name}
                        onChange={handleChange} placeholder="Your full name"
                        style={errors.name ? { borderColor: 'var(--danger)' } : {}} />
                    </div>
                    {errors.name && <span className="field-error">⚠ {errors.name}</span>}
                  </div>
                  <div className="form-group">
                    <label>Roll Number *</label>
                    <div className="input-wrapper">
                      <input type="text" name="rollNumber" value={form.rollNumber}
                        onChange={handleChange} placeholder="e.g. CS21001"
                        style={errors.rollNumber ? { borderColor: 'var(--danger)' } : {}} />
                    </div>
                    {errors.rollNumber && <span className="field-error">⚠ {errors.rollNumber}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label>Email Address *</label>
                  <div className="input-wrapper">
                    <input type="email" name="email" value={form.email}
                      onChange={handleChange} placeholder="your@student.edu"
                      style={errors.email ? { borderColor: 'var(--danger)' } : {}} />
                  </div>
                  {errors.email && <span className="field-error">⚠ {errors.email}</span>}
                </div>

                <div className="form-group">
                  <label>Phone Number *</label>
                  <div className="input-wrapper">
                    <input type="tel" name="phone" value={form.phone}
                      onChange={handleChange} placeholder="10-digit mobile number"
                      style={errors.phone ? { borderColor: 'var(--danger)' } : {}} />
                  </div>
                  {errors.phone && <span className="field-error">⚠ {errors.phone}</span>}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Department *</label>
                    <div className="input-wrapper">
                      <select name="department" value={form.department} onChange={handleChange}
                        style={errors.department ? { borderColor: 'var(--danger)' } : {}}>
                        <option value="">Select Department</option>
                        {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    {errors.department && <span className="field-error">⚠ {errors.department}</span>}
                  </div>
                  <div className="form-group">
                    <label>Year *</label>
                    <div className="input-wrapper">
                      <select name="year" value={form.year} onChange={handleChange}
                        style={errors.year ? { borderColor: 'var(--danger)' } : {}}>
                        <option value="">Select Year</option>
                        {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                      </select>
                    </div>
                    {errors.year && <span className="field-error">⚠ {errors.year}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Password *</label>
                    <div className="input-wrapper">
                      <input type={showPass ? 'text' : 'password'} name="password"
                        value={form.password} onChange={handleChange}
                        placeholder="Min. 6 characters"
                        style={{ paddingRight: '42px', ...(errors.password ? { borderColor: 'var(--danger)' } : {}) }} />
                      <button type="button" className="toggle-pass" onClick={() => setShowPass(!showPass)}>
                        {showPass ? '🙈' : '👁️'}
                      </button>
                    </div>
                    {errors.password && <span className="field-error">⚠ {errors.password}</span>}
                  </div>
                  <div className="form-group">
                    <label>Confirm Password *</label>
                    <div className="input-wrapper">
                      <input type={showPass ? 'text' : 'password'} name="confirmPassword"
                        value={form.confirmPassword} onChange={handleChange}
                        placeholder="Repeat password"
                        style={errors.confirmPassword ? { borderColor: 'var(--danger)' } : {}} />
                    </div>
                    {errors.confirmPassword && <span className="field-error">⚠ {errors.confirmPassword}</span>}
                  </div>
                </div>

                <button type="submit" className="btn-auth" disabled={loading}>
                  {loading ? <span className="btn-spinner" /> : 'Send OTP to Email →'}
                </button>
              </form>
              <p className="auth-switch">
                Already have an account? <Link to="/login">Sign in here</Link>
              </p>
            </>
          )}

          {/* ── Step 2: OTP Verification ── */}
          {step === 'otp' && (
            <>
              <div className="auth-form-header">
                <h1>Verify Email</h1>
                <p>Enter the 6-digit OTP sent to <strong>{form.email}</strong></p>
              </div>

              <div className="otp-info-box" style={{ marginBottom: 20 }}>
                <span>📧</span>
                <span>OTP sent to <strong>{form.email}</strong></span>
                <button type="button" onClick={() => setStep('form')} className="change-email-btn">
                  Change
                </button>
              </div>

              <form onSubmit={handleVerifyOtp} className="auth-form">
                <div className="form-group">
                  <label>6-Digit OTP *</label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      value={otp}
                      onChange={e => {
                        setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                        setOtpError('');
                      }}
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      style={{
                        fontSize: '1.6rem',
                        letterSpacing: '10px',
                        textAlign: 'center',
                        fontWeight: 800,
                        ...(otpError ? { borderColor: 'var(--danger)' } : {})
                      }}
                      autoFocus
                    />
                  </div>
                  {otpError && <span className="field-error">⚠ {otpError}</span>}
                </div>

                <button type="submit" className="btn-auth" disabled={loading || otp.length !== 6}>
                  {loading ? <span className="btn-spinner" /> : 'Verify & Create Account →'}
                </button>

                <p className="auth-switch">
                  Didn't receive OTP?{' '}
                  {resendCooldown > 0 ? (
                    <span style={{ color: 'var(--gray)' }}>Resend in {resendCooldown}s</span>
                  ) : (
                    <button type="button" className="resend-btn" onClick={handleResend} disabled={loading}>
                      Resend OTP
                    </button>
                  )}
                </p>
              </form>
            </>
          )}

          {/* ── Step 3: Success ── */}
          {step === 'done' && (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ fontSize: '4rem', marginBottom: 16 }}>🎉</div>
              <h2 style={{ color: 'var(--success)', fontWeight: 800, marginBottom: 8 }}>
                Account Created!
              </h2>
              <p style={{ color: 'var(--gray)' }}>
                Redirecting to your dashboard...
              </p>
              <div className="btn-spinner" style={{
                margin: '20px auto',
                borderColor: 'var(--primary-light)',
                borderTopColor: 'var(--primary)'
              }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
