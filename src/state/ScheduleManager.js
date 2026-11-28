// Schedule & Routine State Configuration
export const DEFAULT_SCHEDULE = [
  { id: 'wake', time: '06:00', label: 'Wake up', activity: 'Wake', targetZone: 'bedroom' },
  { id: 'breakfast', time: '07:00', label: 'Breakfast', activity: 'Eat', targetZone: 'kitchen' },
  { id: 'morning_work', time: '09:00', label: 'Morning Work', activity: 'Work', targetZone: 'office' },
  { id: 'lunch', time: '12:30', label: 'Lunch', activity: 'Eat', targetZone: 'kitchen' },
  { id: 'afternoon_work', time: '13:30', label: 'Afternoon Work', activity: 'Work', targetZone: 'office' },
  { id: 'walk_home', time: '17:30', label: 'Go Home & Walk', activity: 'Walk', targetZone: 'outdoor_path' },
  { id: 'play', time: '19:00', label: 'Recreation & Play', activity: 'Play', targetZone: 'garden' },
  { id: 'sleep', time: '21:00', label: 'Sleep', activity: 'Sleep', targetZone: 'bedroom' },
];

export const STORAGE_KEY_SCHEDULE = 'living_character_schedule';
export const STORAGE_KEY_SETTINGS = 'living_character_settings';

export function timeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(totalMinutes) {
  const safeMins = Math.max(0, Math.floor(Number(totalMinutes) || 0));
  const h = Math.floor(safeMins / 60) % 24;
  const m = Math.floor(safeMins % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function loadSchedule() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SCHEDULE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const isValid = parsed.every(entry => entry && typeof entry.time === 'string' && entry.time.includes(':'));
        if (isValid) return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to parse schedule from localStorage, using default:', e);
  }
  return DEFAULT_SCHEDULE;
}

export function saveSchedule(schedule) {
  try {
    localStorage.setItem(STORAGE_KEY_SCHEDULE, JSON.stringify(schedule));
  } catch (e) {
    console.error('Failed to save schedule to localStorage:', e);
  }
}

export function getActivityForTime(schedule, hours, minutes) {
  const safeSchedule = (Array.isArray(schedule) && schedule.length > 0) ? schedule : DEFAULT_SCHEDULE;
  const currentMin = (Number(hours) || 0) * 60 + (Number(minutes) || 0);
  const sorted = [...safeSchedule].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));

  // Find the last schedule entry that started <= currentMin
  let activeEntry = sorted[sorted.length - 1] || DEFAULT_SCHEDULE[0];
  for (let i = 0; i < sorted.length; i++) {
    if (timeToMinutes(sorted[i].time) <= currentMin) {
      activeEntry = sorted[i];
    } else {
      break;
    }
  }
  return activeEntry;
}

export function getTimePhase(hours, minutes) {
  const m = hours * 60 + minutes;
  if (m >= 360 && m < 720) {
    return 'morning';   // 06:00 - 11:59
  } else if (m >= 720 && m < 1020) {
    return 'afternoon'; // 12:00 - 16:59
  } else if (m >= 1020 && m < 1260) {
    return 'evening';   // 17:00 - 20:59
  } else {
    return 'night';     // 21:00 - 05:59
  }
}
