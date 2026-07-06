import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

const MINUTES = ['00', '15', '30', '45'];

const to24h = (h12, period) => {
  let h = parseInt(h12);
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h;
};

const TimeDropdown = ({ options, selected, onSelect, open, onToggle, onClose }) => (
  <div className="relative">
    <button
      type="button"
      onClick={onToggle}
      onBlur={() => setTimeout(onClose, 150)}
      className="w-full flex items-center justify-between gap-1 px-3 py-2 border border-border rounded-lg bg-surface text-sm text-primary-700 outline-none hover:border-primary-300 focus:ring-2 focus:ring-primary-500 transition-colors"
    >
      <span>{selected}</span>
      <ChevronDown
        className="w-4 h-4 text-muted-dark shrink-0 transition-transform"
        style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
      />
    </button>
    {open && (
      <div className="absolute z-50 mt-1 w-full rounded-lg border border-border bg-surface shadow-lg overflow-y-auto max-h-48">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => {
              onSelect(opt);
              onClose();
            }}
            className={`w-full text-left px-3 py-2 text-sm transition-colors ${
              opt === selected
                ? 'bg-primary-50 text-primary-700 font-semibold'
                : 'text-muted-dark hover:bg-primary-50'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    )}
  </div>
);

const SelectTime = ({ value = '09:00', onChange, minTime }) => {
  const [openDropdown, setOpenDropdown] = useState(null);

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

  const closeDropdown = () => setOpenDropdown(null);

  const periodOptions = [
    ...(amHours.length > 0 ? ['AM'] : []),
    ...(pmHours.length > 0 ? ['PM'] : []),
  ];

  return (
    <div className="grid grid-cols-3 gap-2">
      {/* Hour */}
      <TimeDropdown
        options={hoursForPeriod.map((hr) => hr.toString().padStart(2, '0'))}
        selected={displayHour}
        onSelect={(hr) => updateTime(hr, displayMinute, period)}
        open={openDropdown === 'hour'}
        onToggle={() => setOpenDropdown((cur) => (cur === 'hour' ? null : 'hour'))}
        onClose={closeDropdown}
      />

      {/* Minutes */}
      <TimeDropdown
        options={validMinutes}
        selected={displayMinute}
        onSelect={(min) => updateTime(displayHour, min, period)}
        open={openDropdown === 'minute'}
        onToggle={() => setOpenDropdown((cur) => (cur === 'minute' ? null : 'minute'))}
        onClose={closeDropdown}
      />

      {/* AM / PM */}
      <TimeDropdown
        options={periodOptions}
        selected={period}
        onSelect={(p) => updateTime(displayHour, displayMinute, p)}
        open={openDropdown === 'period'}
        onToggle={() => setOpenDropdown((cur) => (cur === 'period' ? null : 'period'))}
        onClose={closeDropdown}
      />
    </div>
  );
};

export default SelectTime;
