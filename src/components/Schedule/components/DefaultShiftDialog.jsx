/* eslint-disable react-hooks/set-state-in-effect */
import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import moment from 'moment';
import SelectTime from '../../Dashboard/components/SelectTime';
import { AlertCircle } from 'lucide-react';
import {
  addHoursTo12h,
  applyTimeStringToDate,
  getNowRounded,
  getWeekStartKey,
  rollOvernightEnd,
} from '../../../utils/dateUtils';
import { getDefaultShiftForDay } from '../helper/getDefaultShiftForDay';
import SelectWeek from './SelectWeek';
import ShiftLabelSelect from './ShiftLabelSelect';

const DAYS = [
  { label: 'Sunday', value: 0 },
  { label: 'Monday', value: 1 },
  { label: 'Tuesday', value: 2 },
  { label: 'Wednesday', value: 3 },
  { label: 'Thursday', value: 4 },
  { label: 'Friday', value: 5 },
  { label: 'Saturday', value: 6 },
];

const EMPTY_SHIFTS = {};

const amPmTo24h = (timeStr) => {
  if (!timeStr || !timeStr.includes(' ')) return '09:00';
  const [time, period] = timeStr.split(' ');
  let [h, m] = time.split(':').map(Number);
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const getISODate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const DefaultShiftDialog = ({
  open,
  employee,
  onOpenChange,
  onSave,
  shiftLabels = [],
  labelsLoading = false,
}) => {
  const rawShifts = useSelector(
    (state) => state.schedule.defaultShiftsByEmployee[employee?.uid],
  );
  const updatedShifts = useSelector(
    (state) =>
      state.schedule.updatedShiftsByEmployee[employee?.uid] ?? EMPTY_SHIFTS,
  );

  const reduxShifts = rawShifts || EMPTY_SHIFTS;

  const currentWeekKey = getWeekStartKey(new Date());
  const [weekKey, setWeekKey] = useState(currentWeekKey);
  const isCurrentWeek = weekKey === currentWeekKey;

  const weekStart = new Date(`${weekKey}T00:00:00`);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);

  const getDateForDayValue = (value, key = weekKey) => {
    const d = new Date(`${key}T00:00:00`);
    d.setDate(d.getDate() + value);
    return d;
  };
  const isPastDayValue = (value, key = weekKey) =>
    getDateForDayValue(value, key) < todayMidnight;
  const isTodayDayValue = (value, key = weekKey) =>
    getDateForDayValue(value, key).getTime() === todayMidnight.getTime();

  const buildDefaultConfig = (key = weekKey) =>
    Object.fromEntries(
      DAYS.map((d) => [
        d.value,
        {
          enabled: false,
          startTime: isTodayDayValue(d.value, key) ? getNowRounded() : '09:00',
          duration: 8,
          labels: [],
        },
      ]),
    );

  // Only what is actually saved for the selected week prefills the form —
  // an earlier week's schedule is never carried over.
  const savedShiftsForWeek = (key) => reduxShifts[key] || EMPTY_SHIFTS;

  const getOngoingDays = () => {
    const ongoing = new Set();
    // Only the current week can hold a shift that is running right now.
    if (!isCurrentWeek) return ongoing;
    const now = new Date();

    const isOngoingShift = (date, startStr, endStr) => {
      if (!startStr || !endStr) return false;
      const start = applyTimeStringToDate(date, startStr);
      const end = rollOvernightEnd(start, applyTimeStringToDate(date, endStr));
      return now >= start && now <= end;
    };

    const checkDay = (date) => {
      const dateISO = getISODate(date);
      const weekday = date.getDay();
      const dayUpdated = updatedShifts[dateISO];
      if (dayUpdated && dayUpdated.length > 0) {
        if (dayUpdated.some((s) => isOngoingShift(date, s.start, s.end)))
          ongoing.add(weekday);
      } else {
        const defaultShift = getDefaultShiftForDay(reduxShifts, date);
        if (
          defaultShift &&
          isOngoingShift(date, defaultShift.start, defaultShift.end)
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

  // Labels are stored on the shift as [{ id, title }]. Older writes may hold a
  // bare id or title string, so those are resolved against the label catalog —
  // otherwise a saved label would silently fail to show as selected.
  const normalizeLabels = (labels) => {
    if (!Array.isArray(labels)) return [];
    return labels
      .map((label) => {
        if (label && typeof label === 'object' && label.id)
          return { id: label.id, title: label.title };
        const match = shiftLabels.find(
          (l) => l.id === label || l.title === label,
        );
        return match ? { id: match.id, title: match.title } : null;
      })
      .filter(Boolean);
  };

  /**
   * Builds the form state for one week from what is actually on the calendar.
   *
   * A week's default entry and a per-date override in `updatedShifts` both
   * target the very same date — `defaultShifts` is keyed by week start, so its
   * Tuesday entry only ever applies to that one Tuesday. When a day has been
   * edited from the calendar, that edit is what the admin sees, so it is what
   * the dialog shows; otherwise the week default is used.
   */
  const buildWeekConfig = (key = weekKey) => {
    const config = buildDefaultConfig(key);
    const saved = savedShiftsForWeek(key);

    DAYS.forEach(({ label, value }) => {
      const override = updatedShifts[getISODate(getDateForDayValue(value, key))];

      // An empty array is a cancellation — that day has no shift at all.
      if (Array.isArray(override) && override.length === 0) return;

      // `custom` entries are extra shifts appended to the day, not a
      // replacement for its default, so they are not what this row edits.
      const modified = Array.isArray(override)
        ? override.find((shift) => shift.type !== 'custom')
        : null;

      const shift = modified || saved[label];
      if (!shift) return;

      config[value] = {
        enabled: true,
        startTime: amPmTo24h(shift.start),
        duration: Number(shift.duration) || 8,
        labels: normalizeLabels(shift.labels),
      };
    });

    return config;
  };

  // Every week the admin has edited in this session, keyed by week start.
  // Switching weeks keeps the edits, so several weeks can each get their own
  // schedule and all be saved together.
  const [configsByWeek, setConfigsByWeek] = useState({});
  const [editedWeeks, setEditedWeeks] = useState(() => new Set());
  const [openItems, setOpenItems] = useState([]);
  const [formError, setFormError] = useState('');
  // Entries are `${weekKey}|${dayValue}` so a day is tracked per week.
  const [touchedDays, setTouchedDays] = useState(() => new Set());
  const errorRef = useRef(null);

  const configForWeek = (key) => configsByWeek[key] || buildWeekConfig(key);

  const daysConfig = configForWeek(weekKey);

  // Reopening the dialog always starts on the current week with a clean slate.
  useEffect(() => {
    if (open) {
      setWeekKey(getWeekStartKey(new Date()));
    }
  }, [open, employee?.uid]);

  // --- THE FIX: Sync state when dialog opens, the week changes or data changes ---
  useEffect(() => {
    if (open) {
      setConfigsByWeek({});
      setEditedWeeks(new Set());
      setFormError('');
      setTouchedDays(new Set());
      setOpenItems([]);
    }
  }, [open, employee?.uid]);

  // Collapse the accordion when moving to another week.
  useEffect(() => {
    setOpenItems([]);
    setFormError('');
  }, [weekKey]);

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
    setTouchedDays((prev) => new Set(prev).add(`${weekKey}|${day}`));
    setEditedWeeks((prev) => new Set(prev).add(weekKey));
    setConfigsByWeek((prev) => {
      const base = prev[weekKey] || daysConfig;
      return {
        ...prev,
        [weekKey]: { ...base, [day]: { ...base[day], ...updates } },
      };
    });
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

    const weeksToSave = Array.from(editedWeeks).sort();
    if (weeksToSave.length === 0) {
      setFormError('Nothing to save yet — configure at least one week.');
      return;
    }

    // A start time already behind us is only a problem for today itself.
    for (const key of weeksToSave) {
      const config = configForWeek(key);
      const stale = Object.entries(config).find(
        ([dayIndex, dayConfig]) =>
          dayConfig.enabled &&
          key === currentWeekKey &&
          isTodayDayValue(Number(dayIndex), key) &&
          touchedDays.has(`${key}|${Number(dayIndex)}`) &&
          !ongoingDays.has(Number(dayIndex)) &&
          dayConfig.startTime < getNowRounded(),
      );
      if (stale) {
        setWeekKey(key);
        setFormError('Start time for today cannot be in the past.');
        return;
      }
    }

    const shiftsByWeek = {};
    let totalEnabled = 0;

    weeksToSave.forEach((key) => {
      const config = configForWeek(key);
      const saved = savedShiftsForWeek(key);
      const weekShifts = {};

      Object.entries(config).forEach(([dayIndex, dayConfig]) => {
        if (!dayConfig.enabled) return;
        const day = Number(dayIndex);
        const dayLabel = DAYS[day].label;
        // Never write a brand-new shift into a day that has already gone by,
        // but keep one that was already saved there.
        if (isPastDayValue(day, key) && !saved[dayLabel]) return;

        weekShifts[dayLabel] = {
          start: addHoursTo12h(dayConfig.startTime),
          end: addHoursTo12h(dayConfig.startTime, dayConfig.duration),
          duration: Number(dayConfig.duration),
          labels: dayConfig.labels || [],
        };
        totalEnabled += 1;
      });

      shiftsByWeek[key] = weekShifts;
    });

    if (totalEnabled === 0) {
      setFormError('Please select at least one day.');
      return;
    }

    onSave(shiftsByWeek, weeksToSave[0]);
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
            Pick a week, then configure the default shift for each of its days.
            Your changes are kept as you move between weeks, so you can give
            several weeks their own schedule and save them all at once.
          </p>
        </div>

        {/* Week selection */}
        <div data-tour="default-shift-week" className="mb-4">
          <label className="block mb-1.5 text-xs font-bold text-primary-600 uppercase">
            Week
          </label>
          <SelectWeek
            value={weekKey}
            onChange={setWeekKey}
            minWeekKey={currentWeekKey}
          />
          <p className="text-xs text-muted-dark mt-1.5">
            Setting defaults for {moment(weekStart).format('dddd, MMM D')} –{' '}
            {moment(weekEnd).format('dddd, MMM D, YYYY')}.
          </p>
        </div>

        {/* Weeks configured in this session — each keeps its own schedule and
            they are all written on save. */}
        {editedWeeks.size > 0 && (
          <div
            data-tour="default-shift-weeks-pending"
            className="mb-6 p-3 rounded-lg bg-primary-50 border border-primary-100"
          >
            <p className="text-xs font-semibold text-primary-700 mb-2">
              {editedWeeks.size === 1
                ? '1 week ready to save'
                : `${editedWeeks.size} weeks ready to save`}
              {' — switch weeks to set a different schedule for each.'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(editedWeeks)
                .sort()
                .map((key) => {
                  const start = new Date(`${key}T00:00:00`);
                  const isActive = key === weekKey;
                  const count = Object.values(configForWeek(key)).filter(
                    (c) => c.enabled,
                  ).length;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setWeekKey(key)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                        isActive
                          ? 'bg-primary-600 border-primary-600 text-white'
                          : 'bg-surface border-primary-200 text-primary-700 hover:bg-primary-100'
                      }`}
                    >
                      {moment(start).format('MMM D')} · {count}{' '}
                      {count === 1 ? 'day' : 'days'}
                    </button>
                  );
                })}
            </div>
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

        <div data-tour="default-shift-days" className="space-y-3">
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
              new Date() >= applyTimeStringToDate(dayDate, config.startTime);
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
                        {addHoursTo12h(config.startTime)} -{' '}
                        {addHoursTo12h(config.startTime, config.duration)} (
                        {config.duration}h)
                        {config.labels?.length > 0 && (
                          <span className="text-primary-600">
                            {' '}
                            · {config.labels.map((l) => l.title).join(', ')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {isOpen && !isDisabled && (
                  <div
                    data-tour="default-shift-day-config"
                    className="px-12 pb-5 space-y-4 border-t border-border/50 pt-4 bg-muted/5"
                  >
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
                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-primary-600 uppercase">
                            Labels
                          </label>
                          <ShiftLabelSelect
                            shiftLabels={shiftLabels}
                            value={config.labels || []}
                            onChange={(labels) => updateConfig(value, { labels })}
                            loading={labelsLoading}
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
            data-tour="default-shift-save"
            onClick={handleSave}
            className="px-5 py-2 bg-primary-700 text-white rounded-lg hover:bg-primary-800 transition shadow-sm"
          >
            {editedWeeks.size > 1
              ? `Save ${editedWeeks.size} Weeks`
              : 'Save Default Shift'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DefaultShiftDialog;
