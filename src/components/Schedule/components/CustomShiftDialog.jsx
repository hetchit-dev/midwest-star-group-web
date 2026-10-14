import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import SelectTime from '../../Dashboard/components/SelectTime';
import SelectDate from '../../Dashboard/components/SelectDate';
import moment from 'moment';
import { addHoursTo12h, getNowRounded, toDateKey } from '../../../utils/dateUtils';
import ShiftLabelSelect from './ShiftLabelSelect';

const getTodayStr = () => toDateKey(new Date());

const CustomShiftDialog = ({
  open,
  onOpenChange,
  employee,
  onSave,
  todayIsLocked = false,
  getShiftsForDate,
  shiftLabels = [],
  labelsLoading = false,
}) => {
  const [date, setDate] = useState(getTodayStr());
  const [startTime, setStartTime] = useState(getNowRounded());
  const [duration, setDuration] = useState(8);
  const [labels, setLabels] = useState([]);
  const [overlapError, setOverlapError] = useState('');

  const isToday = date === getTodayStr();
  const isDateLocked = todayIsLocked && isToday;

  const handleDateChange = (selected) => {
    const today = getTodayStr();
    if (selected < today) return;
    setOverlapError('');
    setDate(selected);
    // If switching to today and current start is in the past, snap forward
    if (selected === today) {
      const nowRounded = getNowRounded();
      if (startTime < nowRounded) setStartTime(nowRounded);
    }
  };

  const handleSave = () => {
    setOverlapError('');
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

    if (typeof getShiftsForDate === 'function') {
      const [y, m, d] = date.split('-').map(Number);
      const [hh, mm] = startTime.split(':').map(Number);
      const newStart = new Date(y, m - 1, d, hh, mm, 0, 0);
      const newEnd = new Date(newStart.getTime() + Number(duration) * 60 * 60 * 1000);

      const overlaps = getShiftsForDate(date).some((existing) => {
        const existingStart = new Date(existing.start);
        const existingEnd = new Date(existing.end);
        return newStart < existingEnd && newEnd > existingStart;
      });

      if (overlaps) {
        setOverlapError(
          'This shift overlaps with an existing shift for this employee. Please choose a different time.',
        );
        return;
      }
    }

    const formattedStart = moment(startTime, 'HH:mm').format('h:mm A');
    const formattedEnd = addHoursTo12h(startTime, duration);

    onSave({
      date,
      startTime: formattedStart,
      endTime: formattedEnd,
      duration: Number(duration),
      labels,
    });

    onOpenChange(false);
    setDate(getTodayStr());
    setStartTime(getNowRounded());
    setDuration(8);
    setLabels([]);
  };

  const handleClose = () => {
    setOverlapError('');
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-surface w-full max-w-lg rounded-xl shadow-xl border border-border p-6 relative">
        {/* Close Button */}
        <button
          onClick={handleClose}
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
          <div data-tour="custom-shift-date">
            <label className="block mb-2 font-medium text-primary-700">
              Select Date
            </label>
            <SelectDate value={date} onChange={handleDateChange} min={getTodayStr()} />
          </div>

          {/* Start Time */}
          <div data-tour="custom-shift-time" className="space-y-1">
            <label className="block text-sm font-bold uppercase tracking-wide text-primary-700">
              Start Time
            </label>
            <SelectTime
              value={startTime}
              onChange={(value) => {
                setOverlapError('');
                setStartTime(value);
              }}
              minTime={isToday ? getNowRounded() : undefined}
            />
          </div>

          {/* Duration */}
          <div data-tour="custom-shift-duration">
            <label className="block mb-2 font-medium text-primary-700">
              Duration (hours)
            </label>
            <input
              type="number"
              min={1}
              max={24}
              value={duration}
              onChange={(e) => {
                setOverlapError('');
                setDuration(Number(e.target.value));
              }}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>

          {/* Labels */}
          <div data-tour="custom-shift-labels">
            <label className="block mb-2 font-medium text-primary-700">
              Labels
            </label>
            <ShiftLabelSelect
              shiftLabels={shiftLabels}
              value={labels}
              onChange={setLabels}
              loading={labelsLoading}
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
                {addHoursTo12h(startTime, duration)}
              </p>

              <p>
                <span className="font-medium">Duration:</span> {duration} hours
              </p>

              <p>
                <span className="font-medium">Labels:</span>{' '}
                {labels.length > 0
                  ? labels.map((label) => label.title).join(', ')
                  : 'None selected'}
              </p>
            </div>
          </div>

          {/* Live-shift lock notice */}
          {isDateLocked && (
            <div className="px-4 py-2.5 rounded-lg bg-amber-50 border border-amber-300 text-sm text-amber-800 font-medium">
              A shift is currently live for this employee. Custom shifts cannot be added for today while a shift is ongoing.
            </div>
          )}

          {/* Overlap error */}
          {overlapError && (
            <div className="flex items-center gap-3 p-3 rounded-md bg-red-50 border border-danger">
              <AlertCircle className="w-5 h-5 text-danger shrink-0" />
              <p className="text-sm text-danger">{overlapError}</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={handleClose}
              className="px-4 py-2 rounded-md border border-border text-muted-dark hover:bg-muted"
            >
              Cancel
            </button>

            <button
              data-tour="custom-shift-save"
              onClick={handleSave}
              disabled={isDateLocked}
              className={`px-4 py-2 rounded-md bg-primary-200 text-primary-700 transition-opacity ${
                isDateLocked ? 'opacity-40 cursor-not-allowed' : 'hover:bg-primary-300'
              }`}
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
