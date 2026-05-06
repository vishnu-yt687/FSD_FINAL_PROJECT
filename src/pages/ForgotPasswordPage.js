import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authAPI } from '../services/api';
import './AuthPages.css';

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword(email);
      toast.success('OTP sent to your email! Check your inbox.');
      setStep('otp');
    } catch (err) {
      toast.error(err.message);
    }
    setLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { toast.error('Passwords do not match'); return; }
    if (newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await authAPI.resetPassword(email, otp, newPassword);
      toast.success('Password reset successfully! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-brand">🎟️ EventHub</div>
          <h2>{step === 'email' ? 'Forgot Password?' : 'Enter OTP'}</h2>
          <p>
            {step === 'email'
              ? "Enter your registered email and we'll send you a 6-digit OTP to reset your password."
              : `We've sent a 6-digit OTP to ${email}. Enter it below along with your new password.`}
          </p>
          <div className="auth-illustration">{step === 'email' ? '🔐' : '📧'}</div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h1>{step === 'email' ? 'Reset Password' : 'Verify OTP'}</h1>
            <p>{step === 'email' ? 'Enter your registered email address' : `OTP sent to ${email}`}</p>
          </div>

          {step === 'email' ? (
            <form onSubmit={handleSendOtp} className="auth-form">
              <div className="form-group">
                <label>Registered Email Address</label>
                <div className="input-wrapper">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn-auth" disabled={loading}>
                {loading ? <span className="btn-spinner" /> : 'Send OTP →'}
              </button>
              <p className="auth-switch"><Link to="/login">← Back to Login</Link></p>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="auth-form">
              <div className="otp-info-box">
                <span>📧</span>
                <span>OTP sent to <strong>{email}</strong></span>
                <button type="button" onClick={() => setStep('email')} className="change-email-btn">Change</button>
              </div>

              <div className="form-group">
                <label>6-Digit OTP</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    required
                    style={{ fontSize: '1.4rem', letterSpacing: '8px', textAlign: 'center', fontWeight: 700 }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>New Password</label>
                <div className="input-wrapper">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    style={{ paddingRight: '42px' }}
                    required
                  />
                  <button type="button" className="toggle-pass" onClick={() => setShowPass(!showPass)}>
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>
                <div className="input-wrapper">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-auth" disabled={loading}>
                {loading ? <span className="btn-spinner" /> : 'Reset Password →'}
              </button>

              <p className="auth-switch">
                Didn't receive OTP?{' '}
                <button type="button" className="resend-btn" onClick={handleSendOtp}>
                  Resend OTP
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
