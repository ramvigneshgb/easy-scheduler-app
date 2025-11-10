'use client';

// 1. Import our global "useEvents" hook
import { useEvents } from '@/context/EventContext';
import { WavyBackground } from '@/components/wavy-background';
import { GlassCalendar } from '@/components/glass-calendar';

export default function CalendarPage() {
  
  // 2. Get all our global state from the context
  const { scheduledEvents, firedReminders } = useEvents();

  // 3. Filter and sort all upcoming events (including today)
  const upcomingEvents = scheduledEvents
    .filter(event => new Date(event.date) >= new Date(new Date().setHours(0, 0, 0, 0)))
    .sort((a, b) => new Date(a.date) - new Date(b.date)); // Sort by date/time

  return (
    // We'll wrap this in a padding container with wavy background
    <div className="relative min-h-screen overflow-hidden">
      <WavyBackground>
        <div className="px-4 md:px-8 py-4 md:py-6">
          <h1 className="text-3xl font-bold mb-4 text-white">My Schedule</h1>

          {/* --- Main Layout: Events on Left, Calendar on Right --- */}
          <div className="w-full flex flex-col lg:flex-row gap-4" style={{ height: 'calc(100vh - 160px)', maxHeight: 'calc(100vh - 160px)' }}>
            
            {/* --- Upcoming Events List (Left Side) --- */}
            <div className="w-full lg:w-1/2 bg-black/20 p-4 rounded-xl backdrop-blur-md border border-white/10 shadow-xl flex flex-col overflow-hidden">
              <h3 className="text-lg font-semibold text-white mb-3">Upcoming Events</h3>
              <div className="overflow-y-auto flex-1 min-h-0">
                {upcomingEvents.length === 0 && (
                  <p className="text-sm text-white/50 text-center py-8">No upcoming events.</p>
                )}
                <ul className="space-y-2">
                  {upcomingEvents.map((event) => (
                    <li 
                      key={event.id} 
                      className="bg-white/5 p-3 rounded-lg border border-white/10 hover:bg-white/10 transition-colors"
                    >
                      <p className={`text-sm font-bold text-white mb-1 ${firedReminders.has(event.id) ? 'line-through text-white/50' : ''}`}>
                        {event.title}
                      </p>
                      <p className={`text-xs text-white/70 mb-1 ${firedReminders.has(event.id) ? 'line-through' : ''}`}>
                        {new Date(event.date).toLocaleString('en-US', { 
                          dateStyle: 'medium', 
                          timeStyle: 'short' 
                        })}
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

            {/* --- Glass Calendar (Right Side) --- */}
            <div className="w-full lg:w-1/2 bg-black/20 p-4 rounded-xl backdrop-blur-md border border-white/10 shadow-xl flex flex-col overflow-hidden">
              <GlassCalendar events={scheduledEvents} className="w-full h-full flex flex-col min-h-0" />
            </div>

          </div>
        </div>
      </WavyBackground>
    </div>
  );
}