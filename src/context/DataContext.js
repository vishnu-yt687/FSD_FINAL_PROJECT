import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { eventsAPI, registrationsAPI, usersAPI } from '../services/api';

const DataContext = createContext(null);
export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
  const [events,        setEvents]        = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [students,      setStudents]      = useState([]);
  const [adminStats,    setAdminStats]    = useState(null);
  const [loadingEvents, setLoadingEvents] = useState(false);

  // ── Fetch events (public) ─────────────────────────────
  const fetchEvents = useCallback(async (params = {}) => {
    setLoadingEvents(true);
    try {
      const { data } = await eventsAPI.getAll(params);
      setEvents(data);
    } catch (err) {
      console.error('fetchEvents:', err.message);
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  // ── Fetch registrations (auth required) ──────────────
  const fetchRegistrations = useCallback(async (params = {}) => {
    try {
      const { data } = await registrationsAPI.getAll(params);
      setRegistrations(data);
    } catch (err) {
      console.error('fetchRegistrations:', err.message);
    }
  }, []);

  // ── Fetch students (admin) ────────────────────────────
  const fetchStudents = useCallback(async (params = {}) => {
    try {
      const { data } = await usersAPI.getStudents(params);
      setStudents(data);
    } catch (err) {
      console.error('fetchStudents:', err.message);
    }
  }, []);

  // ── Fetch admin stats ─────────────────────────────────
  const fetchAdminStats = useCallback(async () => {
    try {
      const { data } = await usersAPI.adminStats();
      setAdminStats(data);
    } catch (err) {
      console.error('fetchAdminStats:', err.message);
    }
  }, []);

  // ── Events CRUD ───────────────────────────────────────
  const createEvent = async (eventData) => {
    const { data } = await eventsAPI.create(eventData);
    await fetchEvents();
    return data;
  };

  const updateEvent = async (id, updates) => {
    const { data } = await eventsAPI.update(id, updates);
    await fetchEvents();
    return data;
  };

  const deleteEvent = async (id) => {
    await eventsAPI.delete(id);
    await fetchEvents();
  };

  const getEventById = (id) => events.find(e => (e._id || e.id) === id) || null;

  // ── Registrations ─────────────────────────────────────
  const registerForEvent = async (eventId, formData) => {
    try {
      const { data } = await registrationsAPI.create({ eventId, ...formData });
      await fetchRegistrations();
      await fetchEvents(); // refresh seat counts
      return { success: true, registration: data };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const cancelRegistration = async (regId, cancelCount) => {
    await registrationsAPI.cancel(regId, cancelCount);
    await fetchRegistrations();
    await fetchEvents();
  };

  const deleteRegistration = async (regId) => {
    await registrationsAPI.delete(regId);
    await fetchRegistrations();
  };

  const isAlreadyRegistered = (userId, eventId) =>
    registrations.some(
      r => r.userId?._id === userId || r.userId === userId
        ? r.eventId?._id === eventId || r.eventId === eventId
        : false
    );

  const getRegistrationsByEvent = (eventId) =>
    registrations.filter(r =>
      (r.eventId?._id || r.eventId) === eventId
    );

  const getRegistrationsByUser = (userId) =>
    registrations.filter(r =>
      (r.userId?._id || r.userId) === userId
    );

  return (
    <DataContext.Provider value={{
      // State
      events, registrations, students, adminStats, loadingEvents,
      // Fetch actions
      fetchEvents, fetchRegistrations, fetchStudents, fetchAdminStats,
      // Event helpers
      getEventById, createEvent, updateEvent, deleteEvent,
      // Registration helpers
      registerForEvent, cancelRegistration, deleteRegistration,
      isAlreadyRegistered, getRegistrationsByEvent, getRegistrationsByUser,
    }}>
      {children}
    </DataContext.Provider>
  );
};
