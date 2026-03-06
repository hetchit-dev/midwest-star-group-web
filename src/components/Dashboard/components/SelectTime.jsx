import React from 'react';

const SelectTime = ({ value = '09:00', onChange }) => {
  const [h, m] = value.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;

  const hour = hour12.toString().padStart(2, '0');
  const minute = m.toString().padStart(2, '0');

  const updateTime = (newHour, newMinute, newPeriod) => {
    let h = parseInt(newHour);

    if (newPeriod === 'PM' && h !== 12) h += 12;
    if (newPeriod === 'AM' && h === 12) h = 0;

    const time = `${h.toString().padStart(2, '0')}:${newMinute}`;
    onChange(time);
  };
  return (
    <div className="grid grid-cols-3 gap-2">
      {/* Hour */}
      <select
        value={hour}
        onChange={(e) => updateTime(e.target.value, minute, period)}
        className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary-500"
      >
        {Array.from({ length: 12 }, (_, i) => {
          const h = (i + 1).toString().padStart(2, '0');
          return (
            <option key={h} value={h}>
              {h}
            </option>
          );
        })}
      </select>

      {/* Minutes */}
      <select
        value={minute}
        onChange={(e) => updateTime(hour, e.target.value, period)}
        className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary-500"
      >
        {['00', '15', '30', '45'].map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      {/* AM PM */}
      <select
        value={period}
        onChange={(e) => updateTime(hour, minute, e.target.value)}
        className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary-500"
      >
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
};

export default SelectTime;
