import React, { useState } from 'react';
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

const DefaultShiftDialog = ({ open, onOpenChange, employee, onSave }) => {
  const defaultConfig = {
    0: { enabled: false, startTime: '09:00', duration: 8 },
    1: { enabled: true, startTime: '09:00', duration: 8 },
    2: { enabled: true, startTime: '09:00', duration: 8 },
    3: { enabled: true, startTime: '09:00', duration: 8 },
    4: { enabled: true, startTime: '09:00', duration: 8 },
    5: { enabled: true, startTime: '09:00', duration: 8 },
    6: { enabled: false, startTime: '09:00', duration: 8 },
  };

  const [daysConfig, setDaysConfig] = useState(defaultConfig);
  const [openItems, setOpenItems] = useState([]);

  const handleOpenChange = (value) => {
    if (value) {
      setDaysConfig(defaultConfig);
      setOpenItems([]);
    }

    onOpenChange(value);
  };
  const toggleAccordion = (day) => {
    setOpenItems((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleDayToggle = (day) => {
    setDaysConfig((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        enabled: !prev[day].enabled,
      },
    }));
  };

  const handleTimeChange = (day, startTime) => {
    setDaysConfig((prev) => ({
      ...prev,
      [day]: { ...prev[day], startTime },
    }));
  };

  const handleDurationChange = (day, duration) => {
    setDaysConfig((prev) => ({
      ...prev,
      [day]: { ...prev[day], duration },
    }));
  };

  const calculateEndTime = (startTime, duration) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const endHour = hours + duration;

    const displayHour =
      endHour > 12 ? endHour - 12 : endHour === 0 ? 12 : endHour;
    const period = endHour >= 12 ? 'PM' : 'AM';

    return `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const handleSave = () => {
    const enabledDays = Object.values(daysConfig).filter((d) => d.enabled);

    if (enabledDays.length === 0) {
      alert('Please select at least one day');
      return;
    }
    const cleanedConfig = Object.fromEntries(
      Object.entries(daysConfig).map(([day, config]) => [
        day,
        {
          ...config,
          duration: Number(config.duration),
        },
      ]),
    );

    onSave({ daysConfig: cleanedConfig });
  };

  const getEnabledDaysSummary = () =>
    DAYS.filter((d) => daysConfig[d.value].enabled)
      .map((d) => d.label)
      .join(', ') || 'None selected';

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-surface w-[600px] max-h-[90vh] overflow-y-auto rounded-xl shadow-lg p-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-primary-700">
            Set Default Shift for {employee.name}
          </h2>
          <p className="text-sm text-muted-dark">
            Configure the default shift for each day of the week.
          </p>
        </div>

        {/* Enabled Summary */}
        <div className="bg-primary-50 p-4 rounded-lg mb-6">
          <p className="text-sm font-semibold text-primary-700 mb-1">
            Enabled Days
          </p>
          <p className="text-sm text-muted-dark">{getEnabledDaysSummary()}</p>
        </div>

        {/* Accordion */}
        <div className="space-y-2">
          {DAYS.map((day) => {
            const config = daysConfig[day.value];
            const isOpen = openItems.includes(day.value);

            return (
              <div key={day.value} className="border border-border rounded-lg">
                {/* Trigger */}
                <div
                  onClick={() => toggleAccordion(day.value)}
                  className="flex items-center gap-3 p-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={config.enabled}
                    onChange={() => handleDayToggle(day.value)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-4 h-4 accent-primary-500 cursor-pointer"
                  />

                  <div className="flex flex-col">
                    <span className="font-medium text-primary-700">
                      {day.label}
                    </span>

                    {config.enabled && (
                      <span className="text-xs text-muted-dark">
                        {config.startTime} -{' '}
                        {calculateEndTime(config.startTime, config.duration)} (
                        {config.duration}h)
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                {isOpen && (
                  <div className="px-8 pb-4 space-y-4">
                    {config.enabled ? (
                      <>
                        {/* Start Time */}
                        <div>
                          <label className="block text-sm mb-1 text-primary-700">
                            Start Time
                          </label>
                          {/* <input
                            type="time"
                            value={config.startTime}
                            onChange={(e) =>
                              handleTimeChange(day.value, e.target.value)
                            }
                            className="w-full border rounded-md p-2"
                          /> */}

                          <SelectTime
                            value={config.startTime}
                            onChange={(time) =>
                              handleTimeChange(day.value, time)
                            }
                          />
                        </div>

                        {/* Duration */}
                        <div>
                          <label className="block text-sm mb-1 text-primary-700">
                            Duration (hours)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={24}
                            value={config.duration}
                            onChange={(e) =>
                              handleDurationChange(day.value, e.target.value)
                            }
                            onBlur={(e) => {
                              let value = Number(e.target.value);
                              if (!value) value = 1;
                              if (value > 24) value = 24;

                              handleDurationChange(day.value, value);
                            }}
                            className="w-full border border-border rounded-md p-2 focues:outline-none focus:ring-2 focus:ring-primary-400"
                            inputMode="numeric"
                          />
                        </div>

                        {/* Preview */}
                        <div className="bg-muted p-3 rounded-md ">
                          <p className="text-xs font-semibold mb-1 text-primary-700">
                            Shift Preview
                          </p>
                          <p className="text-xs text-muted-dark">
                            {config.startTime} -{' '}
                            {calculateEndTime(
                              config.startTime,
                              config.duration,
                            )}{' '}
                            ({config.duration} hours)
                          </p>
                        </div>
                      </>
                    ) : (
                      <p className="text-sm text-muted-dark">
                        Enable this day to configure shift times
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={() => handleOpenChange(false)}
            className="px-4 py-2 border border-border rounded-lg text-muted-dark hover:bg-muted transition"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="px-4 py-2 bg-primary-700 text-white rounded-lg hover:bg-primary-500 transition"
          >
            Save Default Shift
          </button>
        </div>
      </div>
    </div>
  );
};

export default DefaultShiftDialog;
