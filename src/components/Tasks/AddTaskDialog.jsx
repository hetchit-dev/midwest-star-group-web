import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { colors } from '../../constants/colors';
import ShiftLabelSelect from '../Schedule/components/ShiftLabelSelect';

export function AddTaskDialog({
  open,
  onOpenChange,
  onSave,
  loading,
  shiftLabels = [],
  labelsLoading = false,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [labels, setLabels] = useState([]);

  useEffect(() => {
    if (open) {
      setTitle('');
      setDescription('');
      setLabels([]);
    }
  }, [open]);

  const handleSave = () => {
    if (!title.trim()) {
      alert('Please enter a task title');
      return;
    }
    onSave({ title: title.trim(), description: description.trim(), labels });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 p-4">
      <div
        className="w-full max-w-lg rounded-xl shadow-xl"
        style={{ backgroundColor: colors.white }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 pt-6 pb-4 border-b"
          style={{ borderColor: colors.slateGrayLight }}
        >
          <div>
            <h2 className="text-lg font-semibold" style={{ color: colors.primary }}>
              Add New Task
            </h2>
            <p className="text-sm mt-0.5" style={{ color: colors.slateGrayDark }}>
              Create a new task that every employee sees on their dashboard.
            </p>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="p-1.5 rounded-lg hover:bg-gray-100"
            style={{ color: colors.slateGrayMedium }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
              Title *
            </label>
            <input
              type="text"
              data-tour="add-task-title"
              placeholder="e.g., Check tire pressure"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500"
              style={{ border: `1px solid ${colors.slateGrayLight}` }}
            />
          </div>

          <div>
            <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
              Description
            </label>
            <textarea
              placeholder="Describe what needs to be done..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              style={{ border: `1px solid ${colors.slateGrayLight}` }}
            />
          </div>

          <div>
            <label className="block mb-1.5 text-sm font-medium" style={{ color: colors.primary }}>
              Shift Labels
            </label>
            <ShiftLabelSelect
              shiftLabels={shiftLabels}
              value={labels}
              onChange={setLabels}
              loading={labelsLoading}
            />
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex justify-end gap-3 px-6 py-4 border-t"
          style={{ borderColor: colors.slateGrayLight }}
        >
          <button
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 rounded-md text-sm border hover:bg-gray-50"
            style={{ borderColor: colors.slateGrayLight, color: colors.slateGrayDark }}
          >
            Cancel
          </button>
          <button
            data-tour="add-task-save"
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 rounded-md text-sm text-white hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: colors.secondary }}
          >
            {loading ? 'Saving...' : 'Add Task'}
          </button>
        </div>
      </div>
    </div>
  );
}
