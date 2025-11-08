'use client';

// 1. Import our global "useEvents" hook
import { useEvents } from '@/context/EventContext';
// We'll also import the "isToday" helper
import { isToday } from '@/lib/utils';
import { WavyBackground } from '@/components/wavy-background';

export default function CalendarPage() {
  
  // 2. Get all our global state from the context
  const { scheduledEvents, firedReminders } = useEvents();

  // 3. We can create separate lists for today and upcoming
  const todayEvents = scheduledEvents
    .filter(event => isToday(new Date(event.date)))
    .sort((a, b) => new Date(a.date) - new Date(b.date)); // Sort by time

  const upcomingEvents = scheduledEvents
    .filter(event => !isToday(new Date(event.date)))
    .sort((a, b) => new Date(a.date) - new Date(b.date)); // Sort by time

  return (
    // We'll wrap this in a padding container with wavy background
    <div className="relative min-h-screen">
      <WavyBackground>
        <div className="px-4 md:px-8 py-4 md:py-8">
          <h1 className="text-4xl font-bold mb-8 text-white">My Schedule</h1>

      {/* --- This is a temporary layout. We will build your glass calendar next --- */}
      <div className="w-full max-w-4xl flex flex-col md:flex-row gap-8">

        {/* --- Today's Events Column --- */}
        <div className="flex-1 bg-black/20 p-4 rounded-lg backdrop-blur-sm h-96 overflow-y-auto">
          <h3 className="text-lg font-semibold text-white mb-2">Today</h3>
          <ul className="text-white/80">
            {todayEvents.length === 0 && (
              <p className="text-sm text-white/50 text-center">No events for today.</p>
            )}
            {todayEvents.map((event) => (
              <li key={event.id} className="border-b border-white/20 py-2">
                <p className={`font-bold ${firedReminders.has(event.id) ? 'line-through text-white/50' : ''}`}>
                  {event.title}
                </p>
                <p className={`text-sm text-white/70 ${firedReminders.has(event.id) ? 'line-through' : ''}`}>
                  {new Date(event.date).toLocaleString('en-US', { timeStyle: 'short' })}
                </p>
                {event.preReminderText && (
                  <p className="text-xs text-blue-300">
                    Pre-Reminder: {event.preReminderText} ({event.category === 'ALARM' ? 'Alarm' : 'Voice'})
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* --- Upcoming Events Column --- */}
        <div className="flex-1 bg-black/20 p-4 rounded-lg backdrop-blur-sm h-96 overflow-y-auto">
          <h3 className="text-lg font-semibold text-white mb-2">Upcoming</h3>
          <ul className="text-white/80">
            {upcomingEvents.length === 0 && (
              <p className="text-sm text-white/50 text-center">No upcoming events.</p>
            )}
            {upcomingEvents.map((event) => (
              <li key={event.id} className="border-b border-white/20 py-2">
                <p className={`font-bold ${firedReminders.has(event.id) ? 'line-through text-white/50' : ''}`}>
                  {event.title}
                </p>
                <p className={`text-sm text-white/70 ${firedReminders.has(event.id) ? 'line-through' : ''}`}>
                  {new Date(event.date).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
                {event.preReminderText && (
                  <p className="text-xs text-blue-300">
                    Pre-Reminder: {event.preReminderText} ({event.category === 'ALARM' ? 'Alarm' : 'Voice'})
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>

      </div>
        </div>
      </WavyBackground>
    </div>
  );
}