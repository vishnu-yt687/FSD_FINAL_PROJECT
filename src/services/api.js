/**
 * Centralized API service — all calls go through here.
 * Base URL points to the Express backend.
 */

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ── Helper ────────────────────────────────────────────────
const getToken = () => localStorage.getItem('etb_token');

const headers = (extra = {}) => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  ...extra
});

const request = async (method, path, body = null) => {
  const options = { method, headers: headers() };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, options);

  // Handle empty responses (204 No Content, or empty body)
  const text = await res.text();
  let data = {};
  if (text && text.trim().length > 0) {
    try {
      data = JSON.parse(text);
    } catch {
      // Response is not JSON — treat as plain text message
      data = { message: text };
    }
  }

  if (!res.ok) {
    const msg = data.message || data.errors?.[0]?.msg || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
};

// ── Auth ──────────────────────────────────────────────────
export const authAPI = {
  login:                (email, password)               => request('POST', '/auth/login', { email, password }),
  register:             (userData)                      => request('POST', '/auth/register', userData),
  me:                   ()                              => request('GET',  '/auth/me'),
  sendRegistrationOtp:  (email)                         => request('POST', '/auth/send-registration-otp', { email }),
  verifyRegistrationOtp:(email, otp)                    => request('POST', '/auth/verify-registration-otp', { email, otp }),
  forgotPassword:       (email)                         => request('POST', '/auth/forgot-password', { email }),
  resetPassword:        (email, otp, newPassword)       => request('POST', '/auth/reset-password', { email, otp, newPassword }),
};

// ── Events ────────────────────────────────────────────────
export const eventsAPI = {
  getAll:   (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request('GET', `/events${qs ? '?' + qs : ''}`);
  },
  getById:  (id)          => request('GET',    `/events/${id}`),
  create:   (data)        => request('POST',   '/events', data),
  update:   (id, data)    => request('PUT',    `/events/${id}`, data),
  delete:   (id)          => request('DELETE', `/events/${id}`),
};

// ── Registrations ─────────────────────────────────────────
export const registrationsAPI = {
  getAll:   (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request('GET', `/registrations${qs ? '?' + qs : ''}`);
  },
  create:   (data)        => request('POST',   '/registrations', data),
  cancel:   (id, cancelCount)  => request('PATCH',  `/registrations/${id}/cancel`, { cancelCount }),
  delete:   (id)          => request('DELETE', `/registrations/${id}`),
  stats:    ()            => request('GET',    '/registrations/stats'),
};

// ── Users ─────────────────────────────────────────────────
export const usersAPI = {
  getStudents:    (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request('GET', `/users${qs ? '?' + qs : ''}`);
  },
  myRegistrations: () => request('GET', '/users/me/registrations'),
  adminStats:      () => request('GET', '/users/admin/stats'),
};
