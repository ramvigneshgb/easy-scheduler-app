import { parse } from 'chrono-node'; // <-- 1. Import our new NLU library

// --- Keyword definitions (same as before) ---
const TASK_KEYWORDS = ['assignment', 'exam', 'study', 'test', 'quiz', 'homework'];
const EVENT_KEYWORDS = ['meeting', 'go to', 'see', 'appointment', 'call', 'gym'];

const getCategory = (title) => {
  const lowerTitle = title.toLowerCase();
  
  if (TASK_KEYWORDS.some(keyword => lowerTitle.includes(keyword))) {
    return 'TASK';
  }
  
  if (EVENT_KEYWORDS.some(keyword => lowerTitle.includes(keyword))) {
    return 'EVENT';
  }
  
  return 'EVENT'; 
};

// This is our NEW "Brain"
export const parseCommand = (transcript) => {
  const lowerTranscript = transcript.toLowerCase();

  // --- 1. Check for a GREETING first ---
  if (lowerTranscript.includes("hello") || lowerTranscript.includes("hi")) {
    return { intent: 'GREETING', entities: {} };
  }

  // --- 2. Check for a SCHEDULE command ---
  const scheduleKeywords = ['schedule', 'remind me to', 'add an event', 'remind me'];
  
  // Find which keyword the user said (if any)
  const keyword = scheduleKeywords.find(k => lowerTranscript.startsWith(k));

  if (keyword) {
    // The user wants to schedule something.
    // The "text" of the event is everything *after* the keyword.
    // e.g., "schedule a meeting with Nivetha tomorrow at 10 pm"
    // text = "a meeting with Nivetha tomorrow at 10 pm"
    const eventText = transcript.substring(keyword.length + 1).trim();

    // --- 3. This is the magic ---
    // We use Chrono to parse the event text.
    // It's smart enough to find the date and separate it from the title.
    const results = parse(eventText, new Date(), { forwardDate: true });

    // If Chrono couldn't find a date/time, it's a "NO_TIME" command
    if (results.length === 0) {
      // e.g., "schedule a meeting with Nivetha"
      const title = eventText;
      const category = getCategory(title);
      return {
        intent: 'SCHEDULE_EVENT_NO_TIME',
        entities: { title, category }
      };
    }

    // --- 4. Chrono FOUND a date/time! ---
    // e.g., "a meeting with Nivetha tomorrow at 10 pm"
    const parsedResult = results[0];
    const eventDate = parsedResult.start.date(); // This is a real JavaScript Date object
    const title = eventText.substring(0, parsedResult.index).trim(); // The text *before* the date

    // Now we check for AM/PM. Chrono gives us this.
    const am_pm = parsedResult.start.isCertain('hour') ? 
                  (eventDate.getHours() >= 12 ? 'pm' : 'am') : 
                  null; // It's uncertain if 'am/pm' was said

    // We also get the time and category
    const time = eventDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    const category = getCategory(title);
    
    return {
      intent: 'SCHEDULE_EVENT_WITH_TIME',
      entities: {
        title: title,
        date: eventDate, // <-- The full Date object!
        time: time,     // "22:00"
        am_pm: am_pm,   // "pm"
        category: category
      }
    };
  }

  // --- No Match Found ---
  return { intent: 'UNKNOWN', entities: {} };
};

// We NO LONGER NEED parseTime. Chrono does it for us.