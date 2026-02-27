import moment from 'moment';
import React, { useCallback, useMemo, useState } from 'react';
import { mockEmployees, mockShifts } from '../../data/mockData';
import ScheduleHeader from './components/ScheduleHeader';
import EmployeeSideBar from './components/EmployeeSideBar';
import CalendarContainer from './components/CalendarContainer';
import { momentLocalizer } from 'react-big-calendar';
const localizer = momentLocalizer(moment);
const Schedule = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [shifts, setShifts] = useState(mockShifts);

  const filteredEmployees = useMemo(() => {
    return mockEmployees.filter(
      (employee) =>
        employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.position.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [searchTerm]);

  const events = useMemo(() => {
    if (!selectedEmployee) return [];
    return shifts
      .filter((s) => s.employeeId === selectedEmployee.id)
      .map((shift) => ({
        title: 'Shift',
        start: shift.startTime,
        end: shift.endTime,
        shift,
        employee: selectedEmployee,
      }));
  }, [selectedEmployee, shifts]);

  const eventStyleGetter = useCallback((event) => {
    let bg = 'bg-primary-500';
    if (event.shift.type === 'custom') bg = 'bg-primary-400';
    if (event.shift.isModified) bg = 'bg-primary-700';

    return {
      className: `${bg} text-white rounded-md px-1`,
    };
  }, []);

  return (
    <div className="min-h-screen bg-background sm:px-6 sm:py-6 md:px-8 md:py-10">
      <ScheduleHeader />

      <div className="flex flex-col lg:flex-row gap-6 mt-8">
        <EmployeeSideBar
          employees={filteredEmployees}
          selectedEmployee={selectedEmployee}
          setSelectedEmployee={setSelectedEmployee}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        <CalendarContainer
          localizer={localizer}
          events={events}
          selectedEmployee={selectedEmployee}
          eventStyleGetter={eventStyleGetter}
        />
      </div>
    </div>
  );
};

export default Schedule;
