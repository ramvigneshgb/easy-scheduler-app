'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Create the context
const EventContext = createContext();

// Custom hook to use the EventContext
export const useEvents = () => {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  return context;
};

// Provider component
export const EventProvider = ({ children }) => {
  const [scheduledEvents, setScheduledEvents] = useState([]);
  const [firedReminders, setFiredReminders] = useState(new Set());

  // Function to add one or more events
  // We use useCallback to make it stable
  const addEvents = useCallback((events) => {
    if (!Array.isArray(events)) {
      events = [events]; // Ensure it's an array
    }
    setScheduledEvents(prev => [...prev, ...events]);
  }, []); // This function is stable

  // Function to mark reminder as fired
  const markReminderAsFired = useCallback((eventId) => {
    setFiredReminders(prev => {
      const newSet = new Set(prev);
      newSet.add(eventId);
      return newSet;
    });
  }, []); // This function is stable

  const value = {
    scheduledEvents,
    firedReminders,
    addEvents,
    markReminderAsFired,
  };

  return (
    <EventContext.Provider value={value}>
      {children}
    </EventContext.Provider>
  );
};