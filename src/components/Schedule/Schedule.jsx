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
import TourLauncher from '../Tour/TourLauncher';
import { CUSTOM_SHIFT_STEPS } from '../Tour/steps/customShiftSteps';
import { DEFAULT_SHIFT_STEPS } from '../Tour/steps/defaultShiftSteps';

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
      event.type === 'past' || new Date() >= new Date(event.end);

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
      borderLeft: `4px solid ${activeTheme.border}`,
      borderTop: `1px solid ${activeTheme.border}33`,
      borderRight: `1px solid ${activeTheme.border}33`,
      borderBottom: `1px solid ${activeTheme.border}33`,
      borderRadius: '4px',
      color: activeTheme.text,
      display: 'block',
      fontSize: '0.75rem',
      fontWeight: '600',
      boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
      opacity: isPast ? 0.6 : 1,
      pointerEvents: isPast ? 'none' : 'auto',
      cursor: isPast ? 'not-allowed' : 'pointer',
      overflow: 'hidden',
    };

    return {
      style,
    };
  };

  return (
    <div className="min-h-screen bg-background">
      <ScheduleHeader />

      <TourLauncher
        tours={[
          {
            id: 'custom',
            label: 'Help me add a custom shift',
            steps: CUSTOM_SHIFT_STEPS,
            // Both walkthroughs start on the individual view, where shifts live.
            onStart: () => setViewMode('individual'),
          },
          {
            id: 'default',
            label: 'Help me add a default shift',
            steps: DEFAULT_SHIFT_STEPS,
            onStart: () => setViewMode('individual'),
          },
        ]}
      />

      <div className="mb-8 flex justify-center sm:justify-start">
        <div className="inline-flex rounded-md p-1.5 bg-surface border border-border shadow-sm gap-1 mt-5">
          <button
            data-tour="schedule-view-individual"
            onClick={() => setViewMode('individual')}
            className={`flex items-center gap-2 px-3 sm:px-6 py-2 rounded-sm text-sm font-semibold transition-all duration-200 ${
              viewMode === 'individual'
                ? 'bg-primary-500 text-white shadow-md'
                : 'text-muted-dark hover:bg-primary-50 hover:text-primary-700'
            }`}
          >
            <User size={18} />
            <span className="hidden sm:inline">Individual</span>
            <span className="sm:hidden">My</span>
            <span> Schedule</span>
          </button>
          <button
            onClick={() => setViewMode('team')}
            className={`flex items-center gap-2 px-3 sm:px-6 py-2 rounded-sm text-sm font-semibold transition-all duration-200 ${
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
            {/* Sidebar — hidden on mobile when employee is selected */}
            <div className={selectedEmployee ? 'hidden lg:block' : 'block'}>
              <EmployeeSideBar
                filteredEmployees={filteredEmployees}
                selectedEmployee={selectedEmployee}
                setSelectedEmployee={setSelectedEmployee}
                search={search}
                setSearch={setSearch}
                isLoading={isLoading}
              />
            </div>

            <CalendarContainer
              localizer={localizer}
              events={events}
              selectedEmployee={selectedEmployee}
              setSelectedEmployee={setSelectedEmployee}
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
