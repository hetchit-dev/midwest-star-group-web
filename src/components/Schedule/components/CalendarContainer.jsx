import React, { useEffect, useMemo, useState } from 'react';
import { Calendar as BigCalendar } from 'react-big-calendar';
import CustomToolbar from './CustomToolbar';
import CustomEvent from './CustomEvent';
import './calendarStyles.css';
import { ArrowLeft, Plus } from 'lucide-react';
import DefaultShiftDialog from './DefaultShiftDialog';
import CustomShiftDialog from './CustomShiftDialog';
import EditShiftDialog from './EditShiftDialog';
import useEmployeeSchedule from '../../../hooks/useEmployeeSchedule';
import useShiftLabels from '../../../hooks/useShiftLabels';
import { useDispatch, useSelector } from 'react-redux';
import {
  setDefaultShifts,
  setEvents,
  setUpdatedShifts,
} from '../../../store/scheduleSlice';
import { buildScheduleEvents } from '../helper/buildScheduleEvents';
import { DAY_NAMES, getDefaultShiftForDay } from '../helper/getDefaultShiftForDay';
import {
  applyTimeStringToDate,
  getWeekStartKey,
  rollOvernightEnd,
  toDateKey,
} from '../../../utils/dateUtils';
import moment from 'moment';

const isEventLive = (event) => {
  const now = new Date();
  return now >= new Date(event.start) && now < new Date(event.end);
};


/**
 * Turns one `user-past-schedule` snapshot into calendar events.
 *
 * `shiftDetails` holds a single shift when the snapshot came from a default,
 * but an array when it came from `updatedShifts` — that day can hold several.
 * Both shapes are handled here, along with overnight shifts, which need their
 * end rolled to the next day the same way live shifts do.
 */
const mapArchivedSnapshot = (snap, employee) => {
  const [year, month, day] = String(snap?.date || '')
    .split('-')
    .map(Number);
  if (!year || !month || !day) return [];

  const date = new Date(year, month - 1, day);
  const details = Array.isArray(snap.shiftDetails)
    ? snap.shiftDetails
    : [snap.shiftDetails];

  return details
    .filter((shift) => shift?.start && shift?.end)
    .map((shift) => {
      const start = applyTimeStringToDate(date, shift.start);
      const end = rollOvernightEnd(
        start,
        applyTimeStringToDate(date, shift.end),
      );

      return {
        title:
          shift.name || (snap.source === 'default' ? 'Shift' : 'Modified Shift'),
        start: start.toISOString(),
        end: end.toISOString(),
        type: 'past',
        shift,
        employee,
      };
    });
};

const CalendarContainer = ({
  localizer,
  selectedEmployee,
  setSelectedEmployee,
  eventStyleGetter,
  currentDate,
  setCurrentDate,
  hideBackButton = false,
  isReadOnly = false,
}) => {
  const [defaultShiftOpen, setDefaultShiftOpen] = useState(false);
  const [customShiftOpen, setCustomShiftOpen] = useState(false);
  const [editShiftOpen, setEditShiftOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState(null);

  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.auth.user);
  const {
    fetchEmployeeSchedule,
    addUpdateDefaultSchedule,
    addUpdateEmployeeSchedule,
    fetchEmployeePastSchedule,
  } = useEmployeeSchedule();
  const { shiftLabels, isLoading: labelsLoading } = useShiftLabels();

  const rawDefaultShifts = useSelector(
    (state) => state.schedule.defaultShiftsByEmployee[selectedEmployee?.uid],
  );

  const currentDefaultShifts = useMemo(
    () => rawDefaultShifts || {},
    [rawDefaultShifts],
  );

  const rawEvents = useSelector((state) => state.schedule.events);

  const calendarEvents = useMemo(() => {
    return rawEvents.map((event) => ({
      ...event,
      start: new Date(event.start),
      end: new Date(event.end),
    }));
  }, [rawEvents]);

  const allUpdatedShifts = useSelector(
    (state) => state.schedule.updatedShiftsByEmployee,
  );

  const todayHasLiveShift = useMemo(() => {
    if (!selectedEmployee?.uid) return false;
    const now = new Date();
    const todayStr = toDateKey(now);
    const updShifts = allUpdatedShifts[selectedEmployee.uid] || {};

    let shiftsToCheck = [];
    if (Object.prototype.hasOwnProperty.call(updShifts, todayStr)) {
      const arr = updShifts[todayStr];
      if (!Array.isArray(arr) || arr.length === 0) return false;
      shiftsToCheck = arr;
    } else {
      const def = getDefaultShiftForDay(currentDefaultShifts, now);
      if (Array.isArray(def) && def.length > 0) shiftsToCheck = def;
      else if (def?.start && def?.end) shiftsToCheck = [def];
    }

    return shiftsToCheck.some((shift) => {
      if (!shift?.start || !shift?.end) return false;
      const start = applyTimeStringToDate(now, shift.start);
      const end = rollOvernightEnd(start, applyTimeStringToDate(now, shift.end));
      return now >= start && now < end;
    });
  }, [selectedEmployee, allUpdatedShifts, currentDefaultShifts]);

  const getShiftsForDate = (dateStr) => {
    if (!selectedEmployee?.uid || !dateStr) return [];
    const [y, m, d] = dateStr.split('-').map(Number);
    const targetDate = new Date(y, m - 1, d);
    const updShifts = allUpdatedShifts[selectedEmployee.uid] || {};

    const events = buildScheduleEvents({
      defaultShifts: currentDefaultShifts,
      updatedShifts: updShifts,
      employee: selectedEmployee,
      currentDate: targetDate,
    });

    return events.filter((e) => toDateKey(new Date(e.start)) === dateStr);
  };

  useEffect(() => {
    const load = async () => {
      const employeeId = selectedEmployee?.uid;
      if (!employeeId) return;

      const viewMoment = moment(currentDate);
      const month = viewMoment.month();
      const year = viewMoment.year();
      const isPastMonth = viewMoment.isBefore(moment(), 'month');

      // The live schedule is the source for every month. A past month used to
      // read only from `user-past-schedule`, so a month with no archived
      // snapshots came up empty even though the shifts were still on the
      // schedule — which is why the team view showed them and this one did not.
      const data = await fetchEmployeeSchedule(employeeId);
      const defShifts = data?.defaultShifts || {};
      const updShifts = data?.updatedShifts || {};

      dispatch(setDefaultShifts({ employeeId, shifts: defShifts }));
      dispatch(setUpdatedShifts({ employeeId, shifts: updShifts }));

      const liveEvents = buildScheduleEvents({
        defaultShifts: defShifts,
        updatedShifts: updShifts,
        employee: selectedEmployee,
        currentDate,
      });

      if (!isPastMonth) {
        dispatch(setEvents(liveEvents));
        return;
      }

      // For a past month the archive is the record of what actually happened,
      // so it wins for the dates it covers; the live schedule fills the rest.
      const archived = await fetchEmployeePastSchedule(
        employeeId,
        [month + 1],
        year,
      );

      const archivedEvents = (archived || []).flatMap((snap) =>
        mapArchivedSnapshot(snap, selectedEmployee),
      );
      const archivedDates = new Set(
        archivedEvents.map((event) => toDateKey(new Date(event.start))),
      );

      dispatch(
        setEvents([
          ...archivedEvents,
          ...liveEvents.filter(
            (event) => !archivedDates.has(toDateKey(new Date(event.start))),
          ),
        ]),
      );
    };

    load();
  }, [
    selectedEmployee?.uid,
    currentDate.getMonth(),
    currentDate.getFullYear(),
  ]);

  // `shiftsByWeek` maps every week key the dialog configured to its shifts, so
  // one save can cover a range of weeks. `focusWeekKey` is the first of them and
  // only decides which week the calendar jumps to afterwards.
  const handleSaveDefaultShift = async (
    shiftsByWeek,
    focusWeekKey = getWeekStartKey(new Date()),
  ) => {
    if (!selectedEmployee) return;

    const updatedDefaultShifts = {
      ...currentDefaultShifts,
      ...shiftsByWeek,
    };

    // 1. Update the Database
    const success = await addUpdateDefaultSchedule(
      selectedEmployee.uid,
      updatedDefaultShifts,
    );

    if (success) {
      dispatch(
        setDefaultShifts({
          employeeId: selectedEmployee.uid,
          shifts: updatedDefaultShifts,
        }),
      );

      // A per-date override would keep winning over the default just written,
      // which is exactly what left the dialog and the calendar disagreeing. So
      // for every day this save wrote, drop that date's `modified` override and
      // any cancellation, while keeping `custom` extra shifts on the date.
      const previousUpdatedShifts = allUpdatedShifts[selectedEmployee.uid] || {};
      const currentUpdatedShifts = { ...previousUpdatedShifts };
      let updatedShiftsChanged = false;

      Object.entries(shiftsByWeek).forEach(([writtenWeekKey, dayMap]) => {
        Object.keys(dayMap).forEach((dayName) => {
          const dayIndex = DAY_NAMES.indexOf(dayName);
          if (dayIndex < 0) return;

          const date = new Date(`${writtenWeekKey}T00:00:00`);
          date.setDate(date.getDate() + dayIndex);
          const dateKey = toDateKey(date);

          const existing = currentUpdatedShifts[dateKey];
          if (!Array.isArray(existing)) return;

          // An empty array reads as "cancelled" — writing a default for the
          // day is meant to bring it back, so the marker goes.
          if (existing.length === 0) {
            delete currentUpdatedShifts[dateKey];
            updatedShiftsChanged = true;
            return;
          }

          const customOnly = existing.filter((shift) => shift.type === 'custom');
          if (customOnly.length === existing.length) return;

          if (customOnly.length > 0) currentUpdatedShifts[dateKey] = customOnly;
          else delete currentUpdatedShifts[dateKey];
          updatedShiftsChanged = true;
        });
      });

      if (updatedShiftsChanged) {
        await addUpdateEmployeeSchedule(
          selectedEmployee.uid,
          currentUpdatedShifts,
        );
        dispatch(
          setUpdatedShifts({
            employeeId: selectedEmployee.uid,
            shifts: currentUpdatedShifts,
          }),
        );
      }

      // The saved week can sit outside the month on screen — jump the
      // calendar there so the admin sees what was just saved.
      const weekStartDate = new Date(`${focusWeekKey}T00:00:00`);
      const isOtherMonth =
        weekStartDate.getMonth() !== currentDate.getMonth() ||
        weekStartDate.getFullYear() !== currentDate.getFullYear();
      const viewDate = isOtherMonth ? weekStartDate : currentDate;

      const refreshedEvents = buildScheduleEvents({
        defaultShifts: updatedDefaultShifts,
        updatedShifts: currentUpdatedShifts,
        employee: selectedEmployee,
        currentDate: viewDate,
      });

      dispatch(setEvents(refreshedEvents));
      if (isOtherMonth) setCurrentDate(weekStartDate);

      setDefaultShiftOpen(false);
    }
  };

  const handleEventClick = (event) => {
    if (isReadOnly) return;
    if (new Date() >= new Date(event.end)) return; // shift ended (any day) — no editing
    if (isEventLive(event)) return; // shift is currently live — no editing
    setSelectedShift(event);
    setEditShiftOpen(true);
  };

  const handleSaveEditShift = async (updatedDetails) => {
    if (!selectedEmployee?.uid || !selectedShift) return;
    if (new Date() >= new Date(selectedShift.end)) return; // shift ended
    if (isEventLive(selectedShift)) return; // shift is live
    const dateKey = moment(selectedShift.start).format('YYYY-MM-DD');
    const newShiftData = {
      start: updatedDetails.formattedStart,
      end: updatedDetails.formattedEnd,
      duration: updatedDetails.duration,
      name: selectedShift.type === 'custom' ? 'Custom Shift' : 'Modified Shift',
      type: selectedShift.type === 'custom' ? 'custom' : 'modified',
      labels: updatedDetails.labels || [],
    };
    const newUpdatedShifts = { ...allUpdatedShifts[selectedEmployee.uid] };
    const dayShifts = newUpdatedShifts[dateKey] || [];
    // Replace only the edited shift — a day can hold multiple appended
    // shifts, so overwriting the whole array would drop the others.
    newUpdatedShifts[dateKey] = dayShifts.some((s) => s === selectedShift.shift)
      ? dayShifts.map((s) => (s === selectedShift.shift ? newShiftData : s))
      : [...dayShifts, newShiftData];
    const success = await addUpdateEmployeeSchedule(
      selectedEmployee.uid,
      newUpdatedShifts,
    );

    if (success) {
      dispatch(
        setUpdatedShifts({
          employeeId: selectedEmployee.uid,
          shifts: newUpdatedShifts,
        }),
      );

      const refreshedEvents = buildScheduleEvents({
        defaultShifts: currentDefaultShifts,
        updatedShifts: newUpdatedShifts,
        employee: selectedEmployee,
        currentDate: currentDate,
      });
      dispatch(setEvents(refreshedEvents));
      setEditShiftOpen(false);
    }
  };

  const handleDeleteShift = async (shiftToDelete) => {
    if (!selectedEmployee?.uid) return;
    if (new Date() >= new Date(shiftToDelete.end)) return; // shift ended
    if (isEventLive(shiftToDelete)) return; // shift is live

    if (shiftToDelete.type === 'modified' || shiftToDelete.type === 'custom') {
      const dateKey = moment(shiftToDelete.start).format('YYYY-MM-DD');
      const newUpdatedShifts = { ...allUpdatedShifts[selectedEmployee.uid] };

      // Remove only this shift — a day can hold multiple appended shifts,
      // so clearing the whole entry would drop the others.
      const dayShifts = newUpdatedShifts[dateKey] || [];
      const remaining = dayShifts.filter((s) => s !== shiftToDelete.shift);
      if (remaining.length > 0) {
        newUpdatedShifts[dateKey] = remaining;
      } else {
        delete newUpdatedShifts[dateKey];
      }

      // A 'modified' shift overrides that day's week-scoped default —
      // deleting it should remove the shift entirely, not fall back to
      // showing the original default underneath.
      let newDefaultShifts = currentDefaultShifts;
      if (shiftToDelete.type === 'modified') {
        const shiftWeekKey = getWeekStartKey(shiftToDelete.start);
        const dayName = DAY_NAMES[new Date(shiftToDelete.start).getDay()];
        const weekConfig = { ...(currentDefaultShifts[shiftWeekKey] || {}) };
        delete weekConfig[dayName];
        newDefaultShifts = { ...currentDefaultShifts, [shiftWeekKey]: weekConfig };
      }

      const [updatedSuccess, defaultSuccess] = await Promise.all([
        addUpdateEmployeeSchedule(selectedEmployee.uid, newUpdatedShifts),
        shiftToDelete.type === 'modified'
          ? addUpdateDefaultSchedule(selectedEmployee.uid, newDefaultShifts)
          : Promise.resolve(true),
      ]);

      if (updatedSuccess && defaultSuccess) {
        dispatch(
          setUpdatedShifts({
            employeeId: selectedEmployee.uid,
            shifts: newUpdatedShifts,
          }),
        );
        if (shiftToDelete.type === 'modified') {
          dispatch(
            setDefaultShifts({
              employeeId: selectedEmployee.uid,
              shifts: newDefaultShifts,
            }),
          );
        }

        const refreshedEvents = buildScheduleEvents({
          defaultShifts: newDefaultShifts,
          updatedShifts: newUpdatedShifts,
          employee: selectedEmployee,
          currentDate: currentDate,
        });
        dispatch(setEvents(refreshedEvents));
        setEditShiftOpen(false);
      }
      return;
    }

    // Default shift: defaults are now scoped per week, so removing this
    // occurrence just means unsetting the day in that week's config —
    // no separate "cancelled" marker needed.
    const shiftWeekKey = getWeekStartKey(shiftToDelete.start);
    const dayName = DAY_NAMES[new Date(shiftToDelete.start).getDay()];
    const weekConfig = { ...(currentDefaultShifts[shiftWeekKey] || {}) };
    delete weekConfig[dayName];

    const updatedDefaultShifts = {
      ...currentDefaultShifts,
      [shiftWeekKey]: weekConfig,
    };

    const success = await addUpdateDefaultSchedule(
      selectedEmployee.uid,
      updatedDefaultShifts,
    );

    if (success) {
      dispatch(
        setDefaultShifts({
          employeeId: selectedEmployee.uid,
          shifts: updatedDefaultShifts,
        }),
      );

      const refreshedEvents = buildScheduleEvents({
        defaultShifts: updatedDefaultShifts,
        updatedShifts: allUpdatedShifts[selectedEmployee.uid] || {},
        employee: selectedEmployee,
        currentDate: currentDate,
      });
      dispatch(setEvents(refreshedEvents));
      setEditShiftOpen(false);
    }
  };

  const handleSaveCustomShift = async (customData) => {
    if (!selectedEmployee?.uid) return;
    if (todayHasLiveShift && customData.date === toDateKey(new Date())) return;

    const { date, startTime, endTime, duration, labels } = customData;

    const newShift = {
      start: startTime,
      end: endTime,
      duration: duration,
      name: 'Custom Shift',
      type: 'custom',
      labels: labels || [],
    };

    const currentUpdatedShifts = { ...allUpdatedShifts[selectedEmployee?.uid] };

    // Append — don't replace, so earlier shifts for the same day remain visible
    const existingShifts = currentUpdatedShifts[date] || [];
    currentUpdatedShifts[date] = [...existingShifts, newShift];
    const success = await addUpdateEmployeeSchedule(
      selectedEmployee?.uid,
      currentUpdatedShifts,
    );

    if (success) {
      dispatch(
        setUpdatedShifts({
          employeeId: selectedEmployee?.uid,
          shifts: currentUpdatedShifts,
        }),
      );

      const refreshedEvents = buildScheduleEvents({
        defaultShifts: currentDefaultShifts || {},
        updatedShifts: currentUpdatedShifts,
        employee: selectedEmployee,
        currentDate: currentDate,
      });

      dispatch(setEvents(refreshedEvents));
      setCustomShiftOpen(false);
    }
  };

  return (
    <div className="flex-1 min-w-0 bg-surface border border-border rounded-lg shadow-sm p-2 sm:p-6 overflow-hidden">
      {selectedEmployee ? (
        <div className="w-full h-[75vh] sm:h-[80vh] lg:h-[750px] flex flex-col min-w-0">
          {/* Header Section */}
          <div className="mb-2 sm:mb-4 px-1">
            {/* Back button — mobile only */}
            {!hideBackButton && (
              <button
                onClick={() => setSelectedEmployee(null)}
                className="flex lg:hidden items-center gap-1.5 text-sm text-primary-500 mb-2 -ml-1"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Employees
              </button>
            )}

            <div className="flex items-center justify-between gap-2">
              <p className="text-sm sm:text-base font-bold text-primary-600 min-w-0 break-words">
                {authUser && selectedEmployee?.uid === authUser.uid
                  ? 'Your Schedule'
                  : `${selectedEmployee.firstname} ${selectedEmployee.lastname}'s Schedule`}
              </p>
              {!isReadOnly && (
                <div className="flex gap-2 shrink-0">
                  <button
                    data-tour="schedule-default-shift-button"
                    onClick={() => setDefaultShiftOpen(true)}
                    className="flex items-center justify-center gap-1.5 h-9 px-3 rounded-md bg-primary-500 text-white hover:bg-primary-600 text-xs sm:text-sm transition-colors shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" />
                    Default Shift
                  </button>
                  <button
                    data-tour="schedule-custom-shift-button"
                    onClick={() => setCustomShiftOpen(true)}
                    className="flex items-center justify-center gap-1.5 h-9 px-3 rounded-md bg-primary-50 text-primary-700 hover:bg-primary-100 text-xs sm:text-sm transition-colors shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" />
                    Custom Shift
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Calendar Section */}
          <div className="flex-1 min-h-0 w-full overflow-hidden">
            <BigCalendar
              localizer={localizer}
              events={calendarEvents}
              date={currentDate}
              onNavigate={(date) => setCurrentDate(date)}
              startAccessor="start"
              endAccessor="end"
              eventPropGetter={eventStyleGetter}
              views={['month']}
              defaultView="month"
              className="w-full h-full"
              onSelectEvent={handleEventClick}
              components={{
                toolbar: CustomToolbar,
                event: CustomEvent,
              }}
            />
          </div>

          {/* Dialogs */}
          <DefaultShiftDialog
            key={selectedEmployee?.uid}
            open={defaultShiftOpen}
            onOpenChange={setDefaultShiftOpen}
            employee={selectedEmployee}
            onSave={handleSaveDefaultShift}
            shiftLabels={shiftLabels}
            labelsLoading={labelsLoading}
          />

          <CustomShiftDialog
            open={customShiftOpen}
            onOpenChange={setCustomShiftOpen}
            employee={selectedEmployee}
            onSave={handleSaveCustomShift}
            todayIsLocked={todayHasLiveShift}
            getShiftsForDate={getShiftsForDate}
            shiftLabels={shiftLabels}
            labelsLoading={labelsLoading}
          />

          <EditShiftDialog
            key={
              selectedShift
                ? `${selectedShift.start}-${selectedShift.type}`
                : 'edit-dialog'
            }
            open={editShiftOpen}
            onOpenChange={setEditShiftOpen}
            shift={selectedShift}
            employee={selectedEmployee}
            onSave={handleSaveEditShift}
            onDelete={handleDeleteShift}
            isLive={selectedShift ? isEventLive(selectedShift) : false}
            shiftLabels={shiftLabels}
            labelsLoading={labelsLoading}
          />
        </div>
      ) : (
        <div className="flex items-center justify-center h-[300px] sm:h-[400px] bg-muted rounded-lg border-2 border-dashed border-border m-2">
          <p className="text-muted-dark p-5 text-center text-sm sm:text-base italic">
            Please select an employee to view schedule
          </p>
        </div>
      )}
    </div>
  );
};

export default CalendarContainer;
