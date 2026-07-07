import { getWeekStartKey } from '../../../utils/dateUtils';

export const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const getDefaultShiftForDay = (defaultShifts, date) => {
  const dayName = DAY_NAMES[date.getDay()];
  return defaultShifts[getWeekStartKey(date)]?.[dayName];
};
