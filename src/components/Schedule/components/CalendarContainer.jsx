import React, { useEffect, useMemo, useState } from "react";
import { Calendar as BigCalendar } from "react-big-calendar";
import CustomToolbar from "./CustomToolbar";
import CustomEvent from "./CustomEvent";
import "./calendarStyles.css";
import { ArrowLeft, Plus } from "lucide-react";
import DefaultShiftDialog from "./DefaultShiftDialog";
import CustomShiftDialog from "./CustomShiftDialog";
import EditShiftDialog from "./EditShiftDialog";
import useEmployeeSchedule from "../../../hooks/useEmployeeSchedule";
import { useDispatch, useSelector } from "react-redux";
import {
  setDefaultShifts,
  setEvents,
  setUpdatedShifts,
} from "../../../store/scheduleSlice";
import { buildScheduleEvents } from "../helper/buildScheduleEvents";
import moment from "moment";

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

  const rawDefaultShifts = useSelector(
    (state) => state.schedule.defaultShiftsByEmployee[selectedEmployee?.uid],
  );

  const currentDefaultShifts = rawDefaultShifts || {};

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

  useEffect(() => {
    const load = async () => {
      const employeeId = selectedEmployee?.uid;
      if (!employeeId) return;

      const viewMoment = moment(currentDate);
      const month = viewMoment.month();
      const year = viewMoment.year();

      const isPastMonth = viewMoment.isBefore(moment(), "month");

      if (isPastMonth) {
        const response = await fetchEmployeePastSchedule(
          employeeId,
          [month + 1],
          year,
        );

        const mappedPastEvents = response.map((snap) => ({
          title:
            snap.shiftDetails.name ||
            (snap.source === "default" ? "DefaultShift" : "Modified Shift"),
          start: new Date(
            `${snap.date}T${moment(snap.shiftDetails.start, "hh:mm A").format("HH:mm")}`,
          ).toISOString(),
          end: new Date(
            `${snap.date}T${moment(snap.shiftDetails.end, "hh:mm A").format("HH:mm")}`,
          ).toISOString(),
          type: "past",
          shift: snap.shiftDetails,
          employee: selectedEmployee,
        }));

        dispatch(setEvents(mappedPastEvents));
      } else {
        const data = await fetchEmployeeSchedule(employeeId);
        if (data) {
          const defShifts = data.defaultShifts || {};
          const updShifts = data.updatedShifts || {};

          const currentEvents = buildScheduleEvents({
            defaultShifts: defShifts,
            updatedShifts: updShifts,
            employee: selectedEmployee,
            currentDate: currentDate,
          });
          // 1. Sync Rules to Redux
          dispatch(
            setDefaultShifts({
              employeeId: employeeId,
              shifts: defShifts,
            }),
          );

          dispatch(
            setUpdatedShifts({
              employeeId: employeeId,
              shifts: updShifts,
            }),
          );

          dispatch(setEvents(currentEvents));
        } else {
          dispatch(setEvents([]));
        }
      }
    };

    load();
  }, [
    selectedEmployee?.uid,
    currentDate.getMonth(),
    currentDate.getFullYear(),
  ]);

  const handleSaveDefaultShift = async (newShifts) => {
    if (!selectedEmployee) return;

    // 1. Update the Database
    const success = await addUpdateDefaultSchedule(
      selectedEmployee.uid,
      newShifts,
    );

    if (success) {
      dispatch(
        setDefaultShifts({
          employeeId: selectedEmployee.uid,
          shifts: newShifts,
        }),
      );

      const currentUpdatedShifts = allUpdatedShifts[selectedEmployee.uid] || {};

      const refreshedEvents = buildScheduleEvents({
        defaultShifts: newShifts,
        updatedShifts: currentUpdatedShifts,
        employee: selectedEmployee,
        currentDate: currentDate,
      });

      dispatch(setEvents(refreshedEvents));

      setDefaultShiftOpen(false);
    }
  };

  const handleEventClick = (event) => {
    if (isReadOnly) return;
    const isPast = moment(event.start).isBefore(moment(), "day");
    if (isPast) return;

    setSelectedShift(event);
    setEditShiftOpen(true);
  };

  const handleSaveEditShift = async (updatedDetails) => {
    if (!selectedEmployee?.uid || !selectedShift) return;
    const dateKey = moment(selectedShift.start).format("YYYY-MM-DD");
    const newShiftData = {
      start: updatedDetails.formattedStart,
      end: updatedDetails.formattedEnd,
      duration: updatedDetails.duration,
      name: selectedShift.type === "custom" ? "Custom Shift" : "Modified Shift",
    };
    const newUpdatedShifts = { ...allUpdatedShifts[selectedEmployee.uid] };
    newUpdatedShifts[dateKey] = [newShiftData];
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

    const dateKey = moment(shiftToDelete.start).format("YYYY-MM-DD");
    const newUpdatedShifts = { ...allUpdatedShifts[selectedEmployee.uid] };

    if (shiftToDelete.type === "modified" || shiftToDelete.type === "custom") {
      delete newUpdatedShifts[dateKey];
    } else {
      newUpdatedShifts[dateKey] = [];
    }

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

  const handleSaveCustomShift = async (customData) => {
    if (!selectedEmployee?.uid) return;

    const { date, startTime, endTime, duration } = customData;

    const newShift = {
      start: startTime,
      end: endTime,
      duration: duration,
      name: "Custom Shift",
      type: "custom",
    };

    const currentUpdatedShifts = { ...allUpdatedShifts[selectedEmployee?.uid] };

    currentUpdatedShifts[date] = [newShift];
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
                  ? "Your Schedule"
                  : `${selectedEmployee.firstname} ${selectedEmployee.lastname}'s Schedule`}
              </p>
              {!isReadOnly && (
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => setDefaultShiftOpen(true)}
                    className="flex items-center justify-center gap-1.5 h-9 px-3 rounded-md bg-primary-500 text-white hover:bg-primary-600 text-xs sm:text-sm transition-colors shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" />
                    Default Shift
                  </button>
                  <button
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
              views={["month"]}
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
          />

          <CustomShiftDialog
            open={customShiftOpen}
            onOpenChange={setCustomShiftOpen}
            employee={selectedEmployee}
            onSave={handleSaveCustomShift}
          />

          <EditShiftDialog
            key={
              selectedShift
                ? `${selectedShift.start}-${selectedShift.type}`
                : "edit-dialog"
            }
            open={editShiftOpen}
            onOpenChange={setEditShiftOpen}
            shift={selectedShift}
            employee={selectedEmployee}
            onSave={handleSaveEditShift}
            onDelete={handleDeleteShift}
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
