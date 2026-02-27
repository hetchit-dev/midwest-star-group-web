import React, { useState } from 'react';
import { Calendar as BigCalendar } from 'react-big-calendar';
import CustomToolbar from './CustomToolbar';
import CustomEvent from './CustomEvent';
import './calendarStyles.css';

const CalendarContainer = ({
  localizer,
  events,
  selectedEmployee,
  eventStyleGetter,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  return (
    /* Key Fix: 'flex-1' and 'min-w-0' ensure the container shrinks 
       to fit the remaining space in a flex row (next to the sidebar).
    */
    <div className="flex-1 min-w-0 bg-surface border border-border rounded-lg shadow-sm p-2 sm:p-6 overflow-hidden">
      {selectedEmployee ? (
        <div className="w-full h-[500px] sm:h-[700px] flex flex-col min-w-0">
          <div className="text-sm sm:text-lg font-bold mb-2 sm:mb-4 text-[var(--color-primary-500)] text-center truncate px-2">
            {selectedEmployee.name}'s Schedule
          </div>

          <div className="flex-1 min-h-0 w-full overflow-hidden">
            <BigCalendar
              localizer={localizer}
              events={events}
              date={currentDate}
              onNavigate={(date) => setCurrentDate(date)}
              startAccessor="start"
              endAccessor="end"
              eventPropGetter={eventStyleGetter}
              views={['month']}
              defaultView="month"
              /* Ensure the calendar container handles its own internal overflow */
              className="w-full h-full"
              components={{
                toolbar: CustomToolbar,
                event: CustomEvent,
              }}
            />
          </div>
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
