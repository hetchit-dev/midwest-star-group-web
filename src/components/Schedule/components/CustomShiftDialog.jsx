import React, { useState } from 'react';
import SelectTime from '../../Dashboard/components/SelectTime';

const CustomShiftDialog = ({
  open,
  onOpenChange,
  employee,
  // onSave,
}) => {
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [duration, setDuration] = useState(8);

  const calculateEndTime = () => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const endHour = hours + duration;

    const displayHour = endHour % 12 === 0 ? 12 : endHour % 12;
    const period = endHour >= 12 ? 'PM' : 'AM';

    return `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  //  const handleSave = () => {
  //   if (!date) {
  //     alert("Please select a date");
  //     return;
  //   }
  //   let h = parseInt(hour);

  // if (period === "PM" && h !== 12) h += 12;
  // if (period === "AM" && h === 12) h = 0;

  // const startTime = `${h.toString().padStart(2, "0")}:${minute}`;
  //   onSave({
  //     date: new Date(date),
  //     startTime,
  //     duration,
  //   });

  //   onOpenChange(false);
  // };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-surface w-full max-w-lg rounded-xl shadow-xl border border-border p-6 relative">
        {/* Close Button */}
        <button
          onClick={() => onOpenChange(false)}
          className="absolute top-3 right-3 text-muted-dark hover:text-primary-700 text-xl"
        >
          ×
        </button>

        {/* Header */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-primary-700">
            Add Custom Shift for {employee.name}
          </h2>
          <p className="text-sm text-muted-dark mt-1">
            Add a custom shift with specific date, start time, and duration.
          </p>
        </div>

        <div className="space-y-6">
          {/* Date */}
          <div>
            <label className="block mb-2 font-medium text-primary-700">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>

          <SelectTime value={startTime} onChange={setStartTime} />

          {/* Duration */}
          <div>
            <label className="block mb-2 font-medium text-primary-700">
              Duration (hours)
            </label>
            <input
              type="number"
              min={1}
              max={24}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>

          {/* Shift Summary */}
          <div className="p-4 rounded-lg bg-primary-50 border border-primary-100">
            <p className="text-sm font-semibold text-primary-700 mb-2">
              Shift Summary
            </p>

            <div className="space-y-1 text-sm text-muted-dark">
              <p>
                <span className="font-medium">Date:</span>{' '}
                {date
                  ? new Date(date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : 'Not selected'}
              </p>

              <p>
                <span className="font-medium">Time:</span> {startTime} -{' '}
                {calculateEndTime()}
              </p>

              <p>
                <span className="font-medium">Duration:</span> {duration} hours
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 rounded-md border border-border text-muted-dark hover:bg-muted"
            >
              Cancel
            </button>

            <button
              // onClick={handleSave}
              className="px-4 py-2 rounded-md bg-primary-200 text-primary-700 hover:bg-primary-300"
            >
              Add Custom Shift
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomShiftDialog;
