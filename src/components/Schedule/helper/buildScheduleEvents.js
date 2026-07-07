import { toDateKey } from '../../../utils/dateUtils';
import { getDefaultShiftForDay } from './getDefaultShiftForDay';

export const buildScheduleEvents = ({
  defaultShifts = {},
  updatedShifts = {},
  employee,
  currentDate,
}) => {
  const events = [];

  const buildDateTime = (date, timeString) => {
    if (!timeString || typeof timeString !== 'string') {
      return new Date(date);
    }
    const d = new Date(date);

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

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Overnight shifts: if end <= start on the same calendar day, push end to the next day.
  const makeEvent = (date, shift, title, type) => {
    const startDt = buildDateTime(date, shift.start);
    let endDt = buildDateTime(date, shift.end);
    // Overnight shift — end is before start on the same calendar day
    if (endDt <= startDt) {
      endDt = new Date(endDt.getTime() + 24 * 60 * 60 * 1000);
    }
    return {
      title,
      start: startDt.toISOString(),
      end: endDt.toISOString(),
      shift,
      type,
      employee,
    };
  };

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const shift = getDefaultShiftForDay(defaultShifts, date);

    if (!shift) continue;

    const isoDate = toDateKey(date);
    const dayUpdated = updatedShifts[isoDate];
    const isCancelled = Array.isArray(dayUpdated) && dayUpdated.length === 0;
    const hasModification =
      Array.isArray(dayUpdated) && dayUpdated.some((s) => s.type !== 'custom');

    if (isCancelled || hasModification) continue;

    events.push(makeEvent(date, shift, 'Shift', 'default'));
  }

  Object.entries(updatedShifts).forEach(([dateString, shifts]) => {
    const [y, m, d] = dateString.split('-').map(Number);
    if (y === year && m - 1 === month) {
      const date = new Date(y, m - 1, d);
      shifts
        .filter((shift) => shift.type !== 'cancelled')
        .forEach((shift) => {
          events.push(
            makeEvent(
              date,
              shift,
              shift.name || 'Modified Shift',
              shift.type || 'modified',
            ),
          );
        });
    }
  });

  return events;
};
