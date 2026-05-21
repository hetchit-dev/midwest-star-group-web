import { useEffect, useState } from "react";
import { Calendar, Users } from "lucide-react";
import { useSelector } from "react-redux";
import { momentLocalizer } from "react-big-calendar";
import moment from "moment";
import PageHeader from "../../ui/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/Card";
import CalendarContainer from "../Schedule/components/CalendarContainer";
import TeamScheduleView from "../Schedule/components/TeamSchedule/TeamScheduleView";
import useEmployeeSchedule from "../../hooks/useEmployeeSchedule";
import { buildScheduleEvents } from "../Schedule/helper/buildScheduleEvents";

const localizer = momentLocalizer(moment);

const EmployeeSchedule = () => {
  const user = useSelector((state) => state.auth.user);
  const { fetchEmployeeSchedule } = useEmployeeSchedule();
  const [viewMode, setViewMode] = useState("personal");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [nextShift, setNextShift] = useState(null);
  const [nextShiftLabel, setNextShiftLabel] = useState("Upcoming Shift");

  useEffect(() => {
    const loadNextShift = async () => {
      if (!user?.uid) return;

      const scheduleData = await fetchEmployeeSchedule(user.uid);
      if (!scheduleData) {
        setNextShift(null);
        setNextShiftLabel("Upcoming Shift");
        return;
      }

      const now = new Date();
      const eventsThisMonth = buildScheduleEvents({
        defaultShifts: scheduleData.defaultShifts || {},
        updatedShifts: scheduleData.updatedShifts || {},
        employee: user,
        currentDate: new Date(),
      });

      const nextMonthDate = new Date();
      nextMonthDate.setMonth(nextMonthDate.getMonth() + 1);
      const eventsNextMonth = buildScheduleEvents({
        defaultShifts: scheduleData.defaultShifts || {},
        updatedShifts: scheduleData.updatedShifts || {},
        employee: user,
        currentDate: nextMonthDate,
      });

      const allEvents = [...eventsThisMonth, ...eventsNextMonth]
        .map((event) => ({
          ...event,
          start: new Date(event.start),
          end: new Date(event.end),
        }))
        .filter((event) => event.end > now)
        .sort((a, b) => a.start - b.start);

      const currentShift = allEvents.find(
        (event) => event.start <= now && event.end > now,
      );

      if (currentShift) {
        setNextShift(currentShift);
        setNextShiftLabel("Current Shift");
        return;
      }

      setNextShift(allEvents.length ? allEvents[0] : null);
      setNextShiftLabel("Upcoming Shift");
    };

    loadNextShift();
  }, [user?.uid, user, fetchEmployeeSchedule]);

  const eventStyleGetter = (event) => {
    const isPast = moment(event.start).isBefore(moment(), "day");

    const themes = {
      default: {
        bg: "#c7dcdc",
        border: "#234c4e",
        text: "#234c4e",
      },
      modified: {
        bg: "#357074",
        border: "#607d8b",
        text: "#ffffff",
      },
      custom: {
        bg: "#f2f5f1",
        border: "#357074",
        text: "#357074",
      },
      past: {
        bg: "var(--color-background)",
        border: "var(--color-border)",
        text: "var(--color-muted-dark)",
      },
    };

    const activeTheme = isPast
      ? themes.past
      : themes[event.type] || themes.default;

    return {
      style: {
        backgroundColor: activeTheme.bg,
        borderLeft: `4px solid ${activeTheme.border}`,
        borderTop: `1px solid ${activeTheme.border}33`,
        borderRight: `1px solid ${activeTheme.border}33`,
        borderBottom: `1px solid ${activeTheme.border}33`,
        borderRadius: "4px",
        color: activeTheme.text,
        display: "block",
        fontSize: "0.75rem",
        fontWeight: "600",
        padding: "2px 4px",
        height: "100%",
        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
        opacity: isPast ? 0.6 : 1,
        pointerEvents: isPast ? "none" : "auto",
        cursor: isPast ? "not-allowed" : "pointer",
      },
    };
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        title="Your Schedule"
        subtitle="View your personal schedule and team calendar"
      />

      <div className="mb-8 flex justify-center sm:justify-start">
        <div className="inline-flex rounded-md p-1.5 bg-surface border border-border shadow-sm gap-1 mt-5">
          <button
            onClick={() => setViewMode("personal")}
            className={`flex items-center gap-2 px-3 sm:px-6 py-2 rounded-sm text-sm font-semibold transition-all duration-200 ${
              viewMode === "personal"
                ? "bg-primary-500 text-white shadow-md"
                : "text-muted-dark hover:bg-primary-50 hover:text-primary-700"
            }`}
          >
            <Calendar className="w-4 h-4" />
            Your Schedule
          </button>
          <button
            onClick={() => setViewMode("team")}
            className={`flex items-center gap-2 px-3 sm:px-6 py-2 rounded-sm text-sm font-semibold transition-all duration-200 ${
              viewMode === "team"
                ? "bg-primary-500 text-white shadow-md"
                : "text-muted-dark hover:bg-primary-50 hover:text-primary-700"
            }`}
          >
            <Users className="w-4 h-4" />
            Team Schedule
          </button>
        </div>
      </div>

      {nextShift && (
        <Card className="mb-6 border-primary-200 bg-primary-50">
          <CardHeader>
            <CardTitle className="text-primary-700 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              {nextShiftLabel}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-dark mb-1">Date</p>
                <p className="text-lg font-semibold text-primary-700">
                  {nextShift.start.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-dark mb-1">Time</p>
                <p className="text-lg font-semibold text-primary-700">
                  {nextShift.start.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}{" "}
                  -{" "}
                  {nextShift.end.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-dark mb-1">Shift</p>
                <p className="text-lg font-semibold text-primary-700">
                  {nextShift.title || "Shift"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="transition-opacity duration-300">
        {viewMode === "personal" ? (
          <div className="mt-4">
            <CalendarContainer
              localizer={localizer}
              selectedEmployee={user}
              setSelectedEmployee={() => {}}
              hideBackButton
              isReadOnly
              eventStyleGetter={eventStyleGetter}
              currentDate={currentDate}
              setCurrentDate={setCurrentDate}
            />
          </div>
        ) : (
          <div className="mt-4">
            <TeamScheduleView />
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeSchedule;
