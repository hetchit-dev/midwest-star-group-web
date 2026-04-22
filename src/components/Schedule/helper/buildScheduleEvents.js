export const buildScheduleEvents = ({
  defaultShifts = {},
  updatedShifts = {},
  employee,
  currentDate,
}) => {
  const events = [];

  const weekdayMap = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6,
  };

  const buildDateTime = (date, timeString) => {
    if (
      !timeString ||
      typeof timeString !== 'string' ||
      !timeString.includes(' ')
    ) {
      console.error(
        'Invalid timeString provided to buildDateTime:',
        timeString,
      );
      return new Date(date);
    }
    const d = new Date(date);

    const [time, modifier] = timeString.split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    hours = parseInt(hours);
    minutes = parseInt(minutes);

    const mod = modifier?.toUpperCase();
    if (mod === 'PM' && hours !== 12) hours += 12;
    if (mod === 'AM' && hours === 12) hours = 0;

    d.setHours(hours, minutes, 0, 0);
    return d;
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  /*
  Updated shifts override defaults
  */
  // const overrideDates = new Set(Object.keys(updatedShifts));

  /*
  DEFAULT SHIFTS
  */
  Object.entries(defaultShifts).forEach(([weekday, shift]) => {
    const weekdayNumber = weekdayMap[weekday];

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);

      if (date.getDay() === weekdayNumber) {
        const isoDate = date.toISOString().split('T')[0];

        if (!updatedShifts[isoDate]) {
          events.push({
            title: 'Shift',
            // Convert Date objects to ISO Strings for Redux compatibility
            start: buildDateTime(date, shift.start).toISOString(),
            end: buildDateTime(date, shift.end).toISOString(),
            shift,
            type: 'default',
            employee,
          });
        }
      }
    }
  });

  /*
  UPDATED SHIFTS
  */

  Object.entries(updatedShifts).forEach(([dateString, shifts]) => {
    const [y, m, d] = dateString.split('-').map(Number);
    if (y === year && m - 1 === month) {
      const date = new Date(y, m - 1, d);
      shifts.forEach((shift) => {
        events.push({
          title: shift.name || 'Modified Shift',
          start: buildDateTime(date, shift.start).toISOString(),
          end: buildDateTime(date, shift.end).toISOString(),
          shift,
          type: shift.type || 'modified',
          employee,
        });
      });
    }
  });

  return events;
};
