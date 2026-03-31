import moment from 'moment';
import React, { useEffect, useState } from 'react';
import ScheduleHeader from './components/ScheduleHeader';
import EmployeeSideBar from './components/EmployeeSideBar';
import CalendarContainer from './components/CalendarContainer';
import { momentLocalizer } from 'react-big-calendar';
import useEmployees from '../../hooks/useEmployees';
import useEmployeeSchedule from '../../hooks/useEmployeeSchedule';
import { buildScheduleEvents } from './helper/buildScheduleEvents';
import { useDispatch } from 'react-redux';
import { User, Users } from 'lucide-react';
import TeamScheduleView from './components/TeamSchedule/TeamScheduleView';
import { setDefaultShifts, setUpdatedShifts } from '../../store/scheduleSlice';

const localizer = momentLocalizer(moment);

const Schedule = () => {
  const { filteredEmployees, search, setSearch, isLoading } = useEmployees();
  const { fetchEmployeeSchedule } = useEmployeeSchedule();

  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('individual');
  const dispatch = useDispatch();

  useEffect(() => {
    const loadSchedule = async () => {
      if (!selectedEmployee) {
        setEvents([]);
        return;
      }

      const scheduleData = await fetchEmployeeSchedule(selectedEmployee.uid);

      if (!scheduleData) {
        setEvents([]);
        return;
      }
      dispatch(
        setDefaultShifts({
          employeeId: selectedEmployee.uid,
          shifts: scheduleData.defaultShifts,
        }),
      );
      dispatch(
        setUpdatedShifts({
          employeeId: selectedEmployee.uid,
          shifts: scheduleData.updatedShifts,
        }),
      );
      const calendarEvents = buildScheduleEvents({
        defaultShifts: scheduleData.defaultShifts,
        updatedShifts: scheduleData.updatedShifts,
        employee: selectedEmployee,
        currentDate,
      });

      setEvents(calendarEvents);
    };

    loadSchedule();
  }, [selectedEmployee, currentDate]);

  const eventStyleGetter = (event) => {
    const isPast =
      event.type === 'past' || moment(event.start).isBefore(moment(), 'day');

    const themes = {
      default: {
        bg: '#c7dcdc', // --color-primary-50
        border: '#234c4e', // --color-primary-700
        text: '#234c4e', // --color-primary-700
      },
      // Modified: Uses your Muted scale (Looks like a "System" change)
      modified: {
        bg: '#357074', // --color-muted
        border: '#607d8b', // --color-muted-dark
        text: '#ffffff',
      },
      // Custom: Uses your Primary 500 (Secondary Brand Color)
      custom: {
        bg: '#f2f5f1', // --color-surface
        border: '#357074', // --color-primary-500
        text: '#357074', // --color-primary-500
      },
      past: {
        bg: 'var(--color-background)',
        border: 'var(--color-border)',
        text: 'var(--color-muted-dark)',
      },
    };
    const activeTheme = isPast
      ? themes.past
      : themes[event.type] || themes.default;

    const style = {
      backgroundColor: activeTheme.bg,
      borderLeft: `4px solid ${activeTheme.border}`, // Adds a nice vertical "accent" bar
      borderTop: `1px solid ${activeTheme.border}33`, // Light top border
      borderRight: `1px solid ${activeTheme.border}33`,
      borderBottom: `1px solid ${activeTheme.border}33`,
      borderRadius: '4px',
      color: activeTheme.text,
      display: 'block',
      fontSize: '0.75rem',
      fontWeight: '600',
      padding: '2px 4px',
      height: '100%',
      boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
      opacity: isPast ? 0.6 : 1,
      pointerEvents: isPast ? 'none' : 'auto',
      cursor: isPast ? 'not-allowed' : 'pointer',
    };

    return {
      style,
    };
  };

  return (
    <div className="min-h-screen bg-background sm:px-6 sm:py-6 md:px-8 md:py-10">
      <ScheduleHeader />
      <div className="mb-8 flex justify-center sm:justify-start">
        <div className="inline-flex rounded-md p-1.5 bg-surface border border-border shadow-sm gap-1 mt-5">
          <button
            onClick={() => setViewMode('individual')}
            className={`flex items-center gap-2 px-6 py-2 rounded-sm text-sm font-semibold transition-all duration-200 ${
              viewMode === 'individual'
                ? 'bg-primary-500 text-white shadow-md'
                : 'text-muted-dark hover:bg-primary-50 hover:text-primary-700'
            }`}
          >
            <User size={18} />
            Individual Schedule
          </button>
          <button
            onClick={() => setViewMode('team')}
            className={`flex items-center gap-2 px-6 py-2 rounded-sm text-sm font-semibold transition-all duration-200 ${
              viewMode === 'team'
                ? 'bg-primary-500 text-white shadow-md'
                : 'text-muted-dark hover:bg-primary-50 hover:text-primary-700'
            }`}
          >
            <Users size={18} />
            Team Schedule
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="transition-opacity duration-300">
        {viewMode === 'individual' ? (
          <div className="flex flex-col lg:flex-row gap-6 mt-8">
            <EmployeeSideBar
              filteredEmployees={filteredEmployees}
              selectedEmployee={selectedEmployee}
              setSelectedEmployee={setSelectedEmployee}
              search={search}
              setSearch={setSearch}
              isLoading={isLoading}
            />

            <CalendarContainer
              localizer={localizer}
              events={events}
              selectedEmployee={selectedEmployee}
              eventStyleGetter={eventStyleGetter}
              currentDate={currentDate}
              setCurrentDate={setCurrentDate}
            />
          </div>
        ) : (
          <TeamScheduleView
          // localizer={localizer}
          // currentDate={currentDate}
          // setCurrentDate={setCurrentDate}
          />
        )}
      </div>
    </div>
  );
};

export default Schedule;
