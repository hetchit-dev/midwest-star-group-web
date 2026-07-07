/** Returns a local YYYY-MM-DD string (used as Firestore date keys). */
export const toDateKey = (date) => {
  const d = new Date(date);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
};

export const getWeekStartKey = (date) => {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  return toDateKey(d);
};

/** Rounds the current time up to the next 15-minute mark, as 24h "HH:mm". */
export const getNowRounded = () => {
  const now = new Date();
  const totalMins = now.getHours() * 60 + now.getMinutes();
  const roundedMins = Math.ceil(totalMins / 15) * 15;
  const h = Math.floor(roundedMins / 60) % 24;
  const m = roundedMins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

/** If `end` falls on/before `start` (a shift crossing midnight), pushes it to the next day. */
export const rollOvernightEnd = (start, end) => {
  if (end <= start) return new Date(end.getTime() + 24 * 60 * 60 * 1000);
  return end;
};

/**
 * Applies a time string — either 12h ("9:00 AM") or 24h ("09:00", "17:00") —
 * to `date`, returning a new Date with that time set. Returns a plain copy
 * of `date` if `timeString` is missing/unrecognized.
 */
export const applyTimeStringToDate = (date, timeString) => {
  const d = new Date(date);
  if (!timeString || typeof timeString !== 'string') return d;

  if (timeString.includes(' ')) {
    const [time, modifier] = timeString.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    const mod = modifier?.toUpperCase();
    if (mod === 'PM' && hours !== 12) hours += 12;
    if (mod === 'AM' && hours === 12) hours = 0;
    d.setHours(hours, minutes, 0, 0);
  } else if (timeString.includes(':')) {
    const [hours, minutes] = timeString.split(':').map(Number);
    d.setHours(hours, minutes, 0, 0);
  }

  return d;
};

/** Adds `durationHours` to a 24h "HH:mm" start time, returns a 12h "h:mm A" string. */
export const addHoursTo12h = (startTime24h, durationHours = 0) => {
  if (!startTime24h) return '';
  const [hours, minutes] = startTime24h.split(':').map(Number);
  const endHourTotal = hours + Number(durationHours);
  const hour24 = ((endHourTotal % 24) + 24) % 24;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
};
