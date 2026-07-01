import React, { useState } from 'react';
import SelectTime from '../../Dashboard/components/SelectTime';
import moment from 'moment';

const getNowRounded = () => {
  const now = new Date();
  const totalMins = now.getHours() * 60 + now.getMinutes();
  const roundedMins = Math.ceil(totalMins / 15) * 15;
  const h = Math.floor(roundedMins / 60) % 24;
  const m = roundedMins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const getTodayStr = () => new Date().toLocaleDateString('en-CA');

const CustomShiftDialog = ({ open, onOpenChange, employee, onSave }) => {
  const [date, setDate] = useState(getTodayStr());
  const [startTime, setStartTime] = useState(getNowRounded());
  const [duration, setDuration] = useState(8);

  const isToday = date === getTodayStr();

  const calculateEndTime = () => {
    if (!startTime) return '';
    const [hours, minutes] = startTime.split(':').map(Number);
    const endHour = hours + duration;

    const hour12 = endHour % 12 === 0 ? 12 : endHour % 12;
    const period = endHour % 24 >= 12 ? 'PM' : 'AM';

    return `${hour12}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const handleDateChange = (e) => {
    const selected = e.target.value;
    const today = getTodayStr();
    if (selected < today) return;
    setDate(selected);
    // If switching to today and current start is in the past, snap forward
    if (selected === today) {
      const nowRounded = getNowRounded();
      if (startTime < nowRounded) setStartTime(nowRounded);
    }
  };

  const handleSave = () => {
    const today = getTodayStr();

    if (!date) {
      alert('Please select a date');
      return;
    }

    if (date < today) {
      alert('You cannot add shifts to past dates.');
      return;
    }

    if (date === today && startTime < getNowRounded()) {
      alert('Start time cannot be in the past.');
      return;
    }

    const formattedStart = moment(startTime, 'HH:mm').format('hh:mm A');
    const formattedEnd = calculateEndTime();

    onSave({
      date,
      startTime: formattedStart,
      endTime: formattedEnd,
      duration: Number(duration),
    });

    onOpenChange(false);
    setDate(getTodayStr());
    setStartTime(getNowRounded());
    setDuration(8);
  };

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
            Add Custom Shift for {employee?.firstname} {employee?.lastname}
          </h2>
          <p className="text-sm text-muted-dark mt-1">
            Create a one-time shift override for a specific date.
          </p>
        </div>

        <div className="space-y-6">
          {/* Date */}
          <div>
            <label className="block mb-2 font-medium text-primary-700">
              Select Date
            </label>
            <input
              type="date"
              value={date}
              min={getTodayStr()}
              onChange={handleDateChange}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>

          {/* Start Time */}
          <div className="space-y-1">
            <label className="block text-sm font-bold uppercase tracking-wide text-primary-700">
              Start Time
            </label>
            <SelectTime
              value={startTime}
              onChange={setStartTime}
              minTime={isToday ? getNowRounded() : undefined}
            />
          </div>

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
              Shift Preview
            </p>

            <div className="space-y-1 text-sm text-muted-dark">
              <p>
                <span className="font-medium">Date:</span>{' '}
                {date
                  ? moment(date).format('dddd, MMMM D, YYYY')
                  : 'Not Selected'}
              </p>

              <p>
                <span className="font-medium">Time:</span>{' '}
                {startTime ? moment(startTime, 'HH:mm').format('h:mm A') : ''} –{' '}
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
              onClick={handleSave}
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
