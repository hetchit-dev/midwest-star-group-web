/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import moment from 'moment';
import SelectTime from '../../Dashboard/components/SelectTime';
import { AlertCircle, History } from 'lucide-react';
import { getWeekStartKey } from '../../../utils/dateUtils';
import { getDefaultShiftForDay } from '../helper/getDefaultShiftForDay';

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

const amPmTo24h = (timeStr) => {
  if (!timeStr || !timeStr.includes(' ')) return '09:00';
  const [time, period] = timeStr.split(' ');
  let [h, m] = time.split(':').map(Number);
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const parseShiftTime = (dateStr, timeStr) => {
  if (!timeStr || !timeStr.includes(' ')) return null;
  const [time, period] = timeStr.split(' ');
  const [h, m] = time.split(':').map(Number);
  let hours = h;
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  const [y, mo, d] = dateStr.split('-').map(Number);
  const date = new Date(y, mo - 1, d);
  date.setHours(hours, m, 0, 0);
  return date;
};

const getISODate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const getShiftStartDateTime = (date, startTime24h) => {
  const [h, m] = startTime24h.split(':').map(Number);
  const d = new Date(date);
  d.setHours(h, m, 0, 0);
  return d;
};

const getNowRounded = () => {
  const now = new Date();
  const totalMins = now.getHours() * 60 + now.getMinutes();
  const roundedMins = Math.ceil(totalMins / 15) * 15;
  const h = Math.floor(roundedMins / 60) % 24;
  const m = roundedMins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const DefaultShiftDialog = ({ open, employee, onOpenChange, onSave }) => {
  const rawShifts = useSelector(
    (state) => state.schedule.defaultShiftsByEmployee[employee?.uid],
  );
  const updatedShifts = useSelector(
    (state) =>
      state.schedule.updatedShiftsByEmployee[employee?.uid] ?? EMPTY_SHIFTS,
  );

  const reduxShifts = rawShifts || EMPTY_SHIFTS;

  const weekKey = getWeekStartKey(new Date());
  const weekStart = new Date(`${weekKey}T00:00:00`);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);

  const getDateForDayValue = (value) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + value);
    return d;
  };
  const isPastDayValue = (value) => getDateForDayValue(value) < todayMidnight;
  const isTodayDayValue = (value) =>
    getDateForDayValue(value).getTime() === todayMidnight.getTime();

  const buildDefaultConfig = () =>
    Object.fromEntries(
      DAYS.map((d) => [
        d.value,
        {
          enabled: false,
          startTime: isTodayDayValue(d.value) ? getNowRounded() : '09:00',
          duration: 8,
        },
      ]),
    );

  const savedThisWeekShifts = reduxShifts[weekKey] || EMPTY_SHIFTS;

  const priorWeekKey = Object.keys(reduxShifts)
    .filter((key) => key < weekKey)
    .sort()
    .pop();

  const isPrefilledFromPreviousWeek =
    Object.keys(savedThisWeekShifts).length === 0 && !!priorWeekKey;

  const formSourceShifts = isPrefilledFromPreviousWeek
    ? reduxShifts[priorWeekKey]
    : savedThisWeekShifts;

  const getOngoingDays = () => {
    const ongoing = new Set();
    const now = new Date();

    const isOngoingShift = (dateISO, startStr, endStr) => {
      const start = parseShiftTime(dateISO, startStr);
      let end = parseShiftTime(dateISO, endStr);
      if (!start || !end) return false;
      // If end <= start the shift crosses midnight — push end to next day
      if (end <= start) end = new Date(end.getTime() + 24 * 60 * 60 * 1000);
      return now >= start && now <= end;
    };

    const checkDay = (date) => {
      const dateISO = getISODate(date);
      const weekday = date.getDay();
      const dayUpdated = updatedShifts[dateISO];
      if (dayUpdated && dayUpdated.length > 0) {
        if (dayUpdated.some((s) => isOngoingShift(dateISO, s.start, s.end)))
          ongoing.add(weekday);
      } else {
        const defaultShift = getDefaultShiftForDay(reduxShifts, date);
        if (
          defaultShift &&
          isOngoingShift(dateISO, defaultShift.start, defaultShift.end)
        )
          ongoing.add(weekday);
      }
    };

    // Check today
    checkDay(new Date(now));

    // Check yesterday — catches overnight shifts that started yesterday and haven't ended yet
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    checkDay(yesterday);

    return ongoing;
  };

  const convertReduxToConfig = (shifts) => {
    const config = buildDefaultConfig();
    Object.entries(shifts).forEach(([dayName, shift]) => {
      const dayIndex = WEEKDAY_MAP[dayName];
      if (dayIndex !== undefined && shift) {
        config[dayIndex] = {
          enabled: true,
          startTime: amPmTo24h(shift.start),
          duration: Number(shift.duration) || 8,
        };
      }
    });
    return config;
  };

  const [daysConfig, setDaysConfig] = useState(() =>
    convertReduxToConfig(formSourceShifts),
  );
  const [openItems, setOpenItems] = useState([]);
  const [formError, setFormError] = useState('');
  const [touchedDays, setTouchedDays] = useState(() => new Set());
  const errorRef = useRef(null);

  // --- THE FIX: Sync state when dialog opens or data changes ---
  useEffect(() => {
    if (open) {
      setDaysConfig(convertReduxToConfig(formSourceShifts));
      setFormError('');
      setTouchedDays(new Set());
    }
  }, [open, employee?.uid, JSON.stringify(formSourceShifts)]);

  useEffect(() => {
    if (formError) {
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [formError]);

  const getEnabledDaysSummary = () => {
    return (
      DAYS.filter((day) => daysConfig[day.value].enabled)
        .map((day) => day.label)
        .join(', ') || 'None selected'
    );
  };

  const updateConfig = (day, updates) => {
    setFormError('');
    setTouchedDays((prev) => new Set(prev).add(day));
    setDaysConfig((prev) => ({
      ...prev,
      [day]: { ...prev[day], ...updates },
    }));
  };

  const handleClose = () => {
    setFormError('');
    onOpenChange(false);
  };

  const toggleAccordion = (day) => {
    setOpenItems((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleSave = () => {
    setFormError('');
    const shiftsToSave = {};
    const enabledDays = Object.entries(daysConfig).filter(
      ([, conf]) => conf.enabled,
    );

    if (enabledDays.length === 0) {
      setFormError('Please select at least one day.');
      return;
    }

    const staleTodayEntry = enabledDays.find(
      ([dayIndex, config]) =>
        isTodayDayValue(Number(dayIndex)) &&
        touchedDays.has(Number(dayIndex)) &&
        !ongoingDays.has(Number(dayIndex)) &&
        config.startTime < getNowRounded(),
    );
    if (staleTodayEntry) {
      setFormError('Start time for today cannot be in the past.');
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

  const ongoingDays = getOngoingDays();

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-surface w-full max-w-[600px] max-h-[90vh] overflow-y-auto rounded-xl shadow-lg p-6 text-left">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-primary-700">
            Set Default Shift for {employee?.firstname} {employee?.lastname}
          </h2>
          <p className="text-sm text-muted-dark">
            Configure the default shift for each day this week (
            {moment(weekStart).format('MMM D')} –{' '}
            {moment(weekEnd).format('MMM D, YYYY')}). It only applies to this
            week — next week starts blank unless set again.
          </p>
        </div>

        {isPrefilledFromPreviousWeek && (
          <div className="flex items-start gap-2 p-3 mb-4 rounded-lg bg-primary-50 border border-primary-100">
            <History className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
            <p className="text-xs text-primary-700">
              Nothing is saved for this week yet — showing last week's schedule
              as a starting point. Click Save to apply it to this week.
            </p>
          </div>
        )}

        {ongoingDays.size > 0 && (
          <div className="flex items-start gap-2 p-3 mb-4 rounded-lg bg-amber-50 border border-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700">
              Days with an ongoing shift cannot be modified until the shift
              ends.
            </p>
          </div>
        )}

        {formError && (
          <div
            ref={errorRef}
            className="flex items-center gap-3 p-3 mb-4 rounded-lg bg-red-50 border border-danger"
          >
            <AlertCircle className="w-5 h-5 text-danger shrink-0" />
            <p className="text-sm text-danger">{formError}</p>
          </div>
        )}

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
            const dayDate = getDateForDayValue(value);
            const isOngoing = ongoingDays.has(value);
            const isPast = isPastDayValue(value);
            const isToday = isTodayDayValue(value);
            const hasTodayShiftStarted =
              isToday &&
              config.enabled &&
              new Date() >= getShiftStartDateTime(dayDate, config.startTime);
            const isDisabled = isOngoing || isPast || hasTodayShiftStarted;
            const disabledLabel = isOngoing
              ? 'Shift in progress'
              : 'Already passed';

            return (
              <div
                key={value}
                className={`border rounded-lg overflow-hidden ${isDisabled ? 'border-amber-200 bg-amber-50/50' : 'border-border bg-white'}`}
              >
                <div
                  className={`flex items-center gap-3 p-4 ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-gray-50'}`}
                  onClick={() => !isDisabled && toggleAccordion(value)}
                >
                  <input
                    type="checkbox"
                    checked={config.enabled}
                    disabled={isDisabled}
                    onChange={() =>
                      !isDisabled &&
                      updateConfig(value, { enabled: !config.enabled })
                    }
                    onClick={(e) => e.stopPropagation()}
                    className="w-5 h-5 accent-primary-500 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-semibold ${isDisabled ? 'text-amber-700' : config.enabled ? 'text-primary-700' : 'text-muted-dark'}`}
                      >
                        {label}
                      </span>
                      <span className="text-xs text-muted-dark font-normal">
                        {moment(dayDate).format('MMM D')}
                      </span>
                      {isToday && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 font-semibold uppercase tracking-wide">
                          Today
                        </span>
                      )}
                      {isDisabled && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium border border-amber-200">
                          {disabledLabel}
                        </span>
                      )}
                    </div>
                    {config.enabled && !isDisabled && (
                      <div className="text-xs text-muted-dark">
                        {formatToAMPM(config.startTime)} -{' '}
                        {formatToAMPM(config.startTime, config.duration)} (
                        {config.duration}h)
                      </div>
                    )}
                  </div>
                </div>

                {isOpen && !isDisabled && (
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
                            minTime={isToday ? getNowRounded() : undefined}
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
            onClick={handleClose}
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
