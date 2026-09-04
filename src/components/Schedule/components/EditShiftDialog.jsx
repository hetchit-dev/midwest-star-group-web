/* eslint-disable react-hooks/set-state-in-effect */
import { ShieldAlert, Trash2 } from 'lucide-react';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import SelectTime from '../../Dashboard/components/SelectTime';
import { addHoursTo12h } from '../../../utils/dateUtils';
import ShiftLabelSelect from './ShiftLabelSelect';

const EditShiftDialog = ({
  open,
  onOpenChange,
  shift,
  employee,
  onSave,
  onDelete,
  isLive = false,
  shiftLabels = [],
  labelsLoading = false,
}) => {
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState('');
  const [labels, setLabels] = useState([]);

  useEffect(() => {
    if (open && shift) {
      setLabels(Array.isArray(shift.shift?.labels) ? shift.shift.labels : []);
      const startMoment = moment(shift.start);
      const endMoment = moment(shift.end);

      setStartTime(startMoment.format('HH:mm'));

      let dur = shift.shift?.duration;
      if (!dur && startMoment.isValid() && endMoment.isValid()) {
        dur = endMoment.diff(startMoment, 'hours', true);
        if (dur < 0) {
          dur += 24;
        }
      }

      setDuration(String(Math.round(dur || 8)));
    }
  }, [open, shift]);

  const formatStartTime = () => {
    if (!startTime) return 'N/A';
    return moment(startTime, 'HH:mm').format('h:mm A');
  };

  const calculateEndTime = () =>
    startTime ? addHoursTo12h(startTime, duration) : 'N/A';

  const handleSave = () => {
    const formattedStart = moment(startTime, 'HH:mm').format('h:mm A');
    const formattedEnd = calculateEndTime();
    onSave({
      ...shift,
      formattedStart,
      formattedEnd,
      duration: Math.abs(Number(duration)),
      labels,
    });
  };

  const getShiftTypeLabel = () => {
    if (!shift) return '';
    if (shift.type === 'modified') return 'Modified Default Shift';
    if (shift.type === 'custom') return 'Custom Shift';
    return 'Default Shift';
  };

  if (!open || !shift || !employee) return null;
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-50">
      <div className="bg-surface w-full max-w-lg rounded-lg p-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-primary-700">
            Edit Shift - {employee?.firstname} {employee?.lastname}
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
                : shift.type === 'modified'
                  ? 'bg-muted'
                  : 'bg-background'
            }`}
          >
            <p className="text-sm font-medium text-primary-700 mb-1">
              {getShiftTypeLabel()}
            </p>

            <p className="text-sm text-muted-dark">
              {moment(shift.start).format('dddd, MMMM D, YYYY')}
            </p>
          </div>

          {/* Start Time */}
          <div>
            <label className="block mb-2 text-sm text-primary-700">
              Start Time
            </label>

            <SelectTime value={startTime || '09:00'} onChange={setStartTime} />
          </div>

          {/* Duration */}
          <div>
            <label className="block mb-2 text-sm text-primary-700">
              Duration (hrs)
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

          {/* Labels */}
          <div>
            <label className="block mb-2 text-sm text-primary-700">
              Labels
            </label>

            <ShiftLabelSelect
              shiftLabels={shiftLabels}
              value={labels}
              onChange={setLabels}
              loading={labelsLoading}
            />
          </div>

          {/* Updated Shift */}
          <div className="p-4 rounded-md bg-primary-50">
            <p className="text-sm font-medium text-primary-700 mb-2">
              Shift Preview
            </p>

            <div className="text-sm text-muted-dark space-y-1">
              <p>
                <span className="font-medium">Time:</span> {formatStartTime()} -{' '}
                {calculateEndTime()}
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

              {shift.type === 'default' && !shift.isModified && (
                <p className="text-xs mt-2 text-muted-dark">
                  Note: This will mark the shift as modified
                </p>
              )}
            </div>
          </div>
        </div>

        {isLive && (
          <div className="mt-6 flex items-start gap-2 px-4 py-3 rounded-lg bg-amber-50 border border-amber-300 text-sm text-amber-800">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              This shift is currently live and cannot be edited or deleted while
              it is ongoing.
            </span>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-between mt-4">
          <button
            onClick={() => onDelete(shift)}
            disabled={isLive}
            className={`flex items-center gap-2 border border-danger text-danger px-4 py-2 rounded-md transition-opacity ${
              isLive ? 'opacity-40 cursor-not-allowed' : 'hover:bg-red-50'
            }`}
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
              disabled={isLive}
              className={`bg-primary-700 text-white px-4 py-2 rounded-md transition-opacity ${
                isLive
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:bg-primary-500'
              }`}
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
