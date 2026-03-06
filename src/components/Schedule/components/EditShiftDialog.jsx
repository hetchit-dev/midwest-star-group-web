import { Trash2 } from 'lucide-react';
import moment from 'moment';
import React, { useState } from 'react';

const EditShiftDialog = ({
  open,
  onOpenChange,
  shift,
  employee,
  onSave,
  onDelete,
}) => {
  const [startTime, setStartTime] = useState(
    shift ? moment(shift.startTime).format('HH:mm') : '',
  );
  const [duration, setDuration] = useState(shift ? String(shift.duration) : '');

  const calculateEndTime = () => {
    if (!startTime) return 'N/A';

    const [hours, minutes] = startTime.split(':').map(Number);
    const dur = Number(duration);

    if (isNaN(hours) || isNaN(minutes) || isNaN(dur)) return 'N/A';

    const endHour = hours + dur;
    const displayHour =
      endHour > 12 ? endHour - 12 : endHour === 0 ? 12 : endHour;
    const period = endHour >= 12 ? 'PM' : 'AM';

    return `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
  };
  const handleSave = () => {
    onSave({
      startTime,
      duration: Number(duration),
    });
  };

  const getShiftTypeLabel = () => {
    if (shift.type === 'custom') return 'Custom Shift';
    if (shift.isModified) return 'Modified Default Shift';
    return 'Default Shift';
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-50">
      <div className="bg-surface w-full max-w-lg rounded-lg p-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-primary-700">
            Edit Shift - {employee.name}
          </h2>
          <p className="text-sm text-muted-dark">
            Make changes to the shift details.
          </p>
        </div>

        <div className="space-y-6">
          {/* Shift Info */}
          <div
            className={`p-4 rounded-md ${
              shift.type === 'custom'
                ? 'bg-primary-50'
                : shift.isModified
                  ? 'bg-muted'
                  : 'bg-background'
            }`}
          >
            <p className="text-sm font-medium text-primary-700 mb-1">
              {getShiftTypeLabel()}
            </p>

            <p className="text-sm text-muted-dark">
              {moment(shift.startTime).format('dddd, MMMM D, YYYY')}
            </p>
          </div>

          {/* Start Time */}
          <div>
            <label className="block mb-2 text-sm text-primary-700">
              Start Time
            </label>

            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full border border-border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block mb-2 text-sm text-primary-700">
              Duration (hours)
            </label>

            <input
              type="number"
              min="1"
              max="24"
              value={duration}
              onChange={(e) => setDuration(e.target.value.replace(/^0+/, ''))}
              className="w-full border border-border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Updated Shift */}
          <div className="p-4 rounded-md bg-primary-50">
            <p className="text-sm font-medium text-primary-700 mb-2">
              Updated Shift
            </p>

            <div className="text-sm text-muted-dark space-y-1">
              <p>
                <span className="font-medium">Time:</span> {startTime} -{' '}
                {calculateEndTime()}
              </p>

              <p>
                <span className="font-medium">Duration:</span> {duration} hours
              </p>

              {shift.type === 'default' && !shift.isModified && (
                <p className="text-xs mt-2 text-muted-dark">
                  Note: This will mark the shift as modified
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between mt-6">
          <button
            onClick={onDelete}
            className="flex items-center gap-2 border border-danger text-danger px-4 py-2 rounded-md hover:bg-red-50"
          >
            <Trash2 size={16} />
            Delete Shift
          </button>

          <div className="flex gap-3">
            <button
              onClick={() => onOpenChange(false)}
              className="border border-border text-muted-dark px-4 py-2 rounded-md hover:bg-muted"
            >
              Cancel
            </button>

            <button
              onClick={handleSave}
              className="bg-primary-700 text-white px-4 py-2 rounded-md hover:bg-primary-500"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditShiftDialog;
