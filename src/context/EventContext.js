'use client';

import { createContext, useContext, useState, useEffect } from 'react';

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

  // Function to add a new event
  const addEvent = (event) => {
    setScheduledEvents(prev => [...prev, event]);
  };

  // Function to remove an event
  const removeEvent = (eventId) => {
    setScheduledEvents(prev => prev.filter(event => event.id !== eventId));
  };

  // Function to mark reminder as fired
  const markReminderAsFired = (eventId) => {
    setFiredReminders(prev => new Set([...prev, eventId]));
  };

  const value = {
    scheduledEvents,
    firedReminders,
    addEvent,
    removeEvent,
    markReminderAsFired,
  };

  return (
    <EventContext.Provider value={value}>
      {children}
    </EventContext.Provider>
  );
};