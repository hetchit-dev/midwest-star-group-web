import { useEffect } from 'react';

const MINUTES = ['00', '15', '30', '45'];

const to24h = (h12, period) => {
  let h = parseInt(h12);
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h;
};

const SelectTime = ({ value = '09:00', onChange, minTime }) => {
  const [h, m] = value.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const hour = hour12.toString().padStart(2, '0');
  const minute = m.toString().padStart(2, '0');

  const minH24 = minTime ? parseInt(minTime.split(':')[0]) : 0;
  const minM = minTime ? parseInt(minTime.split(':')[1]) : 0;

  const isTimeValid = (h24, min) => {
    if (!minTime) return true;
    return h24 > minH24 || (h24 === minH24 && parseInt(min) >= minM);
  };

  const getValidHoursForPeriod = (p) =>
    Array.from({ length: 12 }, (_, i) => i + 1).filter((h12) => {
      const h24 = to24h(h12, p);
      return MINUTES.some((min) => isTimeValid(h24, min));
    });

  const amHours = getValidHoursForPeriod('AM');
  const pmHours = getValidHoursForPeriod('PM');
  const hoursForPeriod = period === 'AM' ? amHours : pmHours;

  const currentH24 = to24h(hour12, period);
  const validMinutes = MINUTES.filter((min) => isTimeValid(currentH24, min));

  // Auto-snap value forward when it falls behind minTime
  useEffect(() => {
    if (!minTime) return;
    const [minH, minMStr] = minTime.split(':');
    const minH24 = parseInt(minH);
    const minM = parseInt(minMStr);
    const [curH, curM] = value.split(':').map(Number);

    if (curH < minH24 || (curH === minH24 && curM < minM)) {
      const totalMins = minH24 * 60 + minM;
      const roundedMins = Math.ceil(totalMins / 15) * 15;
      const newH = Math.floor(roundedMins / 60) % 24;
      const newM = roundedMins % 60;
      onChange(
        `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`,
      );
    }
  }, [minTime]);

  const updateTime = (newHour, newMinute, newPeriod) => {
    let h = parseInt(newHour);
    if (newPeriod === 'PM' && h !== 12) h += 12;
    if (newPeriod === 'AM' && h === 12) h = 0;
    onChange(`${h.toString().padStart(2, '0')}:${newMinute}`);
  };

  // Resolve display values in case the current value isn't in the filtered lists
  const displayHour = hoursForPeriod.includes(hour12)
    ? hour
    : hoursForPeriod.length > 0
      ? hoursForPeriod[0].toString().padStart(2, '0')
      : hour;

  const displayMinute = validMinutes.includes(minute)
    ? minute
    : validMinutes.length > 0
      ? validMinutes[0]
      : minute;

  return (
    <div className="grid grid-cols-3 gap-2">
      {/* Hour */}
      <select
        value={displayHour}
        onChange={(e) => updateTime(e.target.value, displayMinute, period)}
        className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary-500"
      >
        {hoursForPeriod.map((h) => {
          const hStr = h.toString().padStart(2, '0');
          return (
            <option key={hStr} value={hStr}>
              {hStr}
            </option>
          );
        })}
      </select>

      {/* Minutes */}
      <select
        value={displayMinute}
        onChange={(e) => updateTime(displayHour, e.target.value, period)}
        className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary-500"
      >
        {validMinutes.map((min) => (
          <option key={min} value={min}>
            {min}
          </option>
        ))}
      </select>

      {/* AM / PM */}
      <select
        value={period}
        onChange={(e) => updateTime(displayHour, displayMinute, e.target.value)}
        className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary-500"
      >
        {amHours.length > 0 && <option value="AM">AM</option>}
        {pmHours.length > 0 && <option value="PM">PM</option>}
      </select>
    </div>
  );
};

export default SelectTime;
