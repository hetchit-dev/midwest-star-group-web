import { useEffect, useState } from "react";
import { Calendar, Users } from "lucide-react";
import { useSelector } from "react-redux";
import PageHeader from "../../ui/PageHeader";
import TeamScheduleView from "../Schedule/components/TeamSchedule/TeamScheduleView";
import useEmployeeSchedule from "../../hooks/useEmployeeSchedule";
import { buildScheduleEvents } from "../Schedule/helper/buildScheduleEvents";
import EmployeeCalendar from "./EmployeeCalendar";

const EmployeeSchedule = () => {
  const user = useSelector((state) => state.auth.user);
  const { fetchEmployeeSchedule } = useEmployeeSchedule();

  const [viewMode, setViewMode] = useState("personal");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const load = async () => {
      if (!user?.uid) return;

      const scheduleData = await fetchEmployeeSchedule(user.uid);
      if (!scheduleData) {
        setEvents([]);
        return;
      }

      const buildArgs = (date) => ({
        defaultShifts: scheduleData.defaultShifts || {},
        updatedShifts: scheduleData.updatedShifts || {},
        employee: user,
        currentDate: date,
      });

      const prevMonth = new Date(currentDate);
      prevMonth.setMonth(prevMonth.getMonth() - 1);
      const nextMonth = new Date(currentDate);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      const allEvents = [
        ...buildScheduleEvents(buildArgs(prevMonth)),
        ...buildScheduleEvents(buildArgs(currentDate)),
        ...buildScheduleEvents(buildArgs(nextMonth)),
      ].map((e) => ({ ...e, start: new Date(e.start), end: new Date(e.end) }));

      setEvents(allEvents);
    };

    load();
  }, [user?.uid, currentDate.getMonth(), currentDate.getFullYear()]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        title="Your Schedule"
        subtitle="View your personal schedule and team calendar"
      />

      <div className="mb-6 flex justify-center sm:justify-start">
        <div className="inline-flex rounded-md p-1.5 bg-surface border border-border shadow-sm gap-1">
          <button
            onClick={() => setViewMode("personal")}
            className={`flex items-center gap-2 px-4 sm:px-6 py-2 rounded-sm text-sm font-semibold transition-all duration-200 ${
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
            className={`flex items-center gap-2 px-4 sm:px-6 py-2 rounded-sm text-sm font-semibold transition-all duration-200 ${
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

      {viewMode === "personal" ? (
        <EmployeeCalendar
          events={events}
          currentDate={currentDate}
          onNavigate={setCurrentDate}
        />
      ) : (
        <TeamScheduleView />
      )}
    </div>
  );
};

export default EmployeeSchedule;
