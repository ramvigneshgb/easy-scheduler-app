import { parse } from 'chrono-node';

// --- (Keyword definitions are the same) ---
const TASK_KEYWORDS = ['assignment', 'exam', 'study', 'test', 'quiz', 'homework'];
const EVENT_KEYWORDS = [
  'meeting', 'go to', 'see', 'appointment', 'call', 'gym', 
  'dinner', 'lunch', 'breakfast', 'cook', 'bath', 'buy'
];
const ALARM_KEYWORDS = ['alarm', 'wake me up'];

const getCategory = (title) => {
  const lowerTitle = title.toLowerCase();
  if (ALARM_KEYWORDS.some(keyword => lowerTitle.includes(keyword))) return 'ALARM';
  if (TASK_KEYWORDS.some(keyword => lowerTitle.includes(keyword))) return 'TASK';
  if (EVENT_KEYWORDS.some(keyword => lowerTitle.includes(keyword))) return 'EVENT';
  return 'EVENT'; 
};

// --- (parsePreReminderToMs is the same) ---
const parsePreReminderToMs = (preReminderText) => {
  const match = preReminderText.toLowerCase().match(/(\d+)\s+(minute|minutes|hour|hours|day|days)/);
  if (!match) return 0;
  const value = parseInt(match[1]);
  const unit = match[2];
  if (unit.startsWith('minute')) return value * 60 * 1000;
  if (unit.startsWith('hour')) return value * 60 * 60 * 1000;
  if (unit.startsWith('day')) return value * 24 * 60 * 60 * 1000;
  return 0;
};

// --- THIS IS THE CORRECT, HYBRID "BRAIN" ---
export const parseCommand = (transcript) => {
  const lowerTranscript = transcript.toLowerCase();

  // --- 1. Check for a GREETING first ---
  if (lowerTranscript === "hello" || lowerTranscript === "hi") {
    return { intent: 'GREETING', entities: {} };
  }

  // --- 2. Check for pre-reminder text ---
  const preReminderRegex = /(\d+\s+(minute|minutes|hour|hours|day|days))\s+(before|early)/i;
  let preReminderMs = 0;
  let preReminderText = null;
  let textToParse = transcript; 

  const preReminderMatch = textToParse.match(preReminderRegex);
  if (preReminderMatch) {
    preReminderText = preReminderMatch[0];
    preReminderMs = parsePreReminderToMs(preReminderText);
    textToParse = textToParse.replace(preReminderRegex, '').trim();
  }

  // --- 3. "Time-Centric" Check ---
  const results = parse(textToParse, new Date(), { forwardDate: true });

  // --- 4. Find schedule keywords (we'll need this in both cases) ---
  const scheduleKeywords = ['schedule', 'remind me to', 'add an event', 'remind me', 'set an alarm'];
  
  if (results.length > 0) {
    // --- TIME WAS FOUND! ---
    const parsedResult = results[0];
    const eventDate = parsedResult.start.date();
    
    // --- THIS IS THE TITLE FIX ---
    // 1. Get the title
    let title = textToParse.substring(0, parsedResult.index).trim();
    
    // 2. Trim trailing prepositions (the bug you found)
    const prepositions = [' on', ' at', ' for'];
    prepositions.forEach(prep => {
      if (title.endsWith(prep)) {
        title = title.substring(0, title.length - prep.length).trim();
      }
    });

    // 3. Trim starting keywords
    const keyword = scheduleKeywords.find(k => title.toLowerCase().startsWith(k));
    if (keyword) {
      title = title.substring(keyword.length).trim();
      if (title.toLowerCase().startsWith('a ')) title = title.substring(2).trim();
      if (title.toLowerCase().startsWith('an ')) title = title.substring(3).trim();
    }
    // --- END FIX ---
    
    if (title === "" || ALARM_KEYWORDS.some(k => title.includes(k))) {
      title = "Alarm"; 
    }

    const category = getCategory(title);
    
    let preReminderDate = null;
    if (preReminderMs > 0) {
      preReminderDate = new Date(eventDate.getTime() - preReminderMs);
    }
    
    return {
      intent: 'SCHEDULE_EVENT_WITH_TIME',
      entities: {
        title: title,
        date: eventDate,
        category: category,
        preReminderDate: preReminderDate,
        preReminderText: preReminderText 
      }
    };
  }
  
  // --- 5. "Keyword-Centric" Check (if no time was found) ---
  const keyword = scheduleKeywords.find(k => lowerTranscript.startsWith(k));

  if (keyword) {
    const title = transcript.substring(keyword.length + 1).trim();
    const category = getCategory(title);
    
    return {
      intent: 'SCHEDULE_EVENT_NO_TIME',
      entities: {
        title: title,
        category: category
      }
    };
  }

  // --- 6. No time AND no keywords? It's UNKNOWN. ---
  return { intent: 'UNKNOWN', entities: {} };
};