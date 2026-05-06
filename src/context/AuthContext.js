import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Normalize user object — Spring Boot uses 'id', Node uses '_id'
// Ensure both exist so the rest of the app works with either backend
const normalizeUser = (user) => {
  if (!user) return null;
  return {
    ...user,
    _id: user._id || user.id,
    id:  user.id  || user._id,
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount — restore session from stored token
  useEffect(() => {
    const restore = async () => {
      const token = localStorage.getItem('etb_token');
      if (token) {
        try {
          const res = await authAPI.me();
          const me = normalizeUser(res.user || res.data);
          setUser(me);
        } catch {
          // Token expired or invalid — clear it
          localStorage.removeItem('etb_token');
        }
      }
      setLoading(false);
    };
    restore();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await authAPI.login(email, password);
      const token    = res.token  || res.data?.token;
      const loggedIn = normalizeUser(res.user || res.data?.user);
      localStorage.setItem('etb_token', token);
      setUser(loggedIn);
      return { success: true, user: loggedIn };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const register = async (userData) => {
    try {
      const res = await authAPI.register(userData);
      const token   = res.token  || res.data?.token;
      const created = normalizeUser(res.user || res.data?.user);
      localStorage.setItem('etb_token', token);
      setUser(created);
      return { success: true, user: created };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('etb_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
