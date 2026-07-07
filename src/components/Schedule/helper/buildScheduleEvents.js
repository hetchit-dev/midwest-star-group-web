import {
  applyTimeStringToDate,
  rollOvernightEnd,
  toDateKey,
} from '../../../utils/dateUtils';
import { getDefaultShiftForDay } from './getDefaultShiftForDay';

export const buildScheduleEvents = ({
  defaultShifts = {},
  updatedShifts = {},
  employee,
  currentDate,
}) => {
  const events = [];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Overnight shifts: if end <= start on the same calendar day, push end to the next day.
  const makeEvent = (date, shift, title, type) => {
    const startDt = applyTimeStringToDate(date, shift.start);
    const endDt = rollOvernightEnd(startDt, applyTimeStringToDate(date, shift.end));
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
