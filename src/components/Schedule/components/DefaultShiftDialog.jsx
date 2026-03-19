/* eslint-disable react-hooks/set-state-in-effect */
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import SelectTime from '../../Dashboard/components/SelectTime';

const DAYS = [
  { label: 'Sunday', value: 0 },
  { label: 'Monday', value: 1 },
  { label: 'Tuesday', value: 2 },
  { label: 'Wednesday', value: 3 },
  { label: 'Thursday', value: 4 },
  { label: 'Friday', value: 5 },
  { label: 'Saturday', value: 6 },
];

const WEEKDAY_MAP = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

const DEFAULT_CONFIG = Object.fromEntries(
  DAYS.map((d) => [
    d.value,
    { enabled: false, startTime: '09:00', duration: 8 },
  ]),
);

const formatToAMPM = (startTime, duration = 0) => {
  if (!startTime) return '';
  const [hours, minutes] = startTime.split(':').map(Number);
  const totalHours = hours + Number(duration);
  const hour24 = totalHours % 24;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${minutes.toString().padStart(2, '0')} ${period}`;
};

const EMPTY_SHIFTS = {};

const DefaultShiftDialog = ({ open, employee, onOpenChange, onSave }) => {
  const rawShifts = useSelector(
    (state) => state.schedule.defaultShiftsByEmployee[employee?.uid],
  );

  const reduxShifts = rawShifts || EMPTY_SHIFTS;

  const convertReduxToConfig = (shifts) => {
    const config = structuredClone(DEFAULT_CONFIG);
    Object.entries(shifts).forEach(([dayName, shift]) => {
      const dayIndex = WEEKDAY_MAP[dayName];
      if (dayIndex !== undefined && shift) {
        config[dayIndex] = {
          enabled: true,
          startTime: shift.start?.split(' ')[0] || '09:00',
          duration: Number(shift.duration) || 8,
        };
      }
    });
    return config;
  };

  const [daysConfig, setDaysConfig] = useState(() =>
    convertReduxToConfig(reduxShifts),
  );
  const [openItems, setOpenItems] = useState([]);

  // --- THE FIX: Sync state when dialog opens or data changes ---
  useEffect(() => {
    if (open) {
      setDaysConfig(convertReduxToConfig(reduxShifts));
    }
  }, [open, employee?.uid, JSON.stringify(reduxShifts)]);

  const getEnabledDaysSummary = () => {
    return (
      DAYS.filter((day) => daysConfig[day.value].enabled)
        .map((day) => day.label)
        .join(', ') || 'None selected'
    );
  };

  const updateConfig = (day, updates) => {
    setDaysConfig((prev) => ({
      ...prev,
      [day]: { ...prev[day], ...updates },
    }));
  };

  const toggleAccordion = (day) => {
    setOpenItems((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleSave = () => {
    const shiftsToSave = {};
    const enabledDays = Object.entries(daysConfig).filter(
      ([, conf]) => conf.enabled,
    );

    if (enabledDays.length === 0) {
      alert('Please select at least one day');
      return;
    }

    enabledDays.forEach(([dayIndex, config]) => {
      const dayLabel = DAYS[dayIndex].label;
      shiftsToSave[dayLabel] = {
        start: formatToAMPM(config.startTime),
        end: formatToAMPM(config.startTime, config.duration),
        duration: Number(config.duration),
      };
    });
    onSave(shiftsToSave);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-surface w-full max-w-[600px] max-h-[90vh] overflow-y-auto rounded-xl shadow-lg p-6 text-left">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-primary-700">
            Set Default Shift for {employee?.firstname} {employee?.lastname}
          </h2>
          <p className="text-sm text-muted-dark">
            Configure the default shift for each day.
          </p>
        </div>

        <div className="bg-primary-50 p-4 rounded-lg mb-6 border border-primary-100">
          <p className="text-sm font-semibold text-primary-700 mb-1">
            Enabled Days
          </p>
          <p className="text-sm text-muted-dark">{getEnabledDaysSummary()}</p>
        </div>

        <div className="space-y-3">
          {DAYS.map(({ label, value }) => {
            const config = daysConfig[value];
            const isOpen = openItems.includes(value);

            return (
              <div
                key={value}
                className="border border-border rounded-lg bg-white overflow-hidden"
              >
                <div
                  className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50"
                  onClick={() => toggleAccordion(value)}
                >
                  <input
                    type="checkbox"
                    checked={config.enabled}
                    onChange={() =>
                      updateConfig(value, { enabled: !config.enabled })
                    }
                    onClick={(e) => e.stopPropagation()}
                    className="w-5 h-5 accent-primary-500 cursor-pointer"
                  />
                  <div className="flex-1">
                    <span
                      className={`font-semibold ${config.enabled ? 'text-primary-700' : 'text-muted-dark'}`}
                    >
                      {label}
                    </span>
                    {config.enabled && (
                      <div className="text-xs text-muted-dark">
                        {formatToAMPM(config.startTime)} -{' '}
                        {formatToAMPM(config.startTime, config.duration)} (
                        {config.duration}h)
                      </div>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="px-12 pb-5 space-y-4 border-t border-border/50 pt-4 bg-muted/5">
                    {config.enabled ? (
                      <>
                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-primary-600 uppercase">
                            Start Time
                          </label>
                          <SelectTime
                            value={config.startTime}
                            onChange={(time) =>
                              updateConfig(value, { startTime: time })
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-primary-600 uppercase">
                            Duration (Hours)
                          </label>
                          <input
                            type="number"
                            value={config.duration}
                            onChange={(e) =>
                              updateConfig(value, {
                                duration: Number(e.target.value),
                              })
                            }
                            className="w-full border border-border p-2 rounded focus:outline-primary-500"
                          />
                        </div>
                      </>
                    ) : (
                      <p className="text-sm italic text-muted-dark py-2 text-center">
                        Enable this day to configure hours
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-border">
          <button
            onClick={() => onOpenChange(false)}
            className="px-5 py-2 border border-border rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-primary-700 text-white rounded-lg hover:bg-primary-800 transition shadow-sm"
          >
            Save Default Shift
          </button>
        </div>
      </div>
    </div>
  );
};

export default DefaultShiftDialog;
