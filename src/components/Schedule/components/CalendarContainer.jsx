import React, { useState } from 'react';
import { Calendar as BigCalendar } from 'react-big-calendar';
import CustomToolbar from './CustomToolbar';
import CustomEvent from './CustomEvent';
import './calendarStyles.css';
import { Plus } from 'lucide-react';
import DefaultShiftDialog from './DefaultShiftDialog';
import CustomShiftDialog from './CustomShiftDialog';
import EditShiftDialog from './EditShiftDialog';

const CalendarContainer = ({
  localizer,
  events,
  selectedEmployee,
  eventStyleGetter,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [defaultShiftOpen, setDefaultShiftOpen] = useState(false);
  const [customShiftOpen, setCustomShiftOpen] = useState(false);
  const [editShiftOpen, setEditShiftOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState(null);
  const handleEventClick = (shiftDetails) => {
    setSelectedShift(shiftDetails.shift);
    setEditShiftOpen(true);
  };
  return (
    <div className="flex-1 min-w-0 bg-surface border border-border rounded-lg shadow-sm p-2 sm:p-6 overflow-hidden">
      {selectedEmployee ? (
        <div className="w-full h-[500px] sm:h-[700px] flex flex-col min-w-0">
          <div className="text-sm sm:text-lg font-bold mb-2 sm:mb-4 text-[var(--color-primary-500)] text-center truncate px-2 flex justify-between">
            <div>{selectedEmployee.name}'s Schedule</div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => setDefaultShiftOpen(true)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 rounded-sm bg-primary-500 text-white hover:bg-primary-600 text-sm"
              >
                <Plus className="w-4 h-4" />
                Default
              </button>

              <button
                onClick={() => setCustomShiftOpen(true)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 rounded-sm bg-primary-50 text-primary-700 hover:bg-primary-300 text-sm"
              >
                <Plus className="w-4 h-4" />
                Custom
              </button>
            </div>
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
              className="w-full h-full"
              onSelectEvent={handleEventClick}
              components={{
                toolbar: CustomToolbar,
                event: CustomEvent,
              }}
            />
          </div>
          <>
            <DefaultShiftDialog
              open={defaultShiftOpen}
              onOpenChange={setDefaultShiftOpen}
              employee={selectedEmployee}
              // onSave={handleSaveDefaultShift}
            />
            <CustomShiftDialog
              open={customShiftOpen}
              onOpenChange={setCustomShiftOpen}
              employee={selectedEmployee}
              // onSave={handleSaveCustomShift}
            />
            <EditShiftDialog
              key={selectedShift?.id}
              open={editShiftOpen}
              onOpenChange={setEditShiftOpen}
              shift={selectedShift}
              employee={selectedEmployee}
              // onSave
              // onDelete
            />
          </>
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
