import { CheckCircle2, X } from 'lucide-react';
import { colors } from '../../constants/colors';

/**
 * Confirms marking a task as done. Completing records the employee against the
 * task, so it is worth a deliberate second step rather than a single click.
 */
export function CompleteTaskDialog({ open, onOpenChange, task, onConfirm, loading }) {
  if (!open || !task) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 p-4">
      <div
        className="w-full max-w-md rounded-xl shadow-xl"
        style={{ backgroundColor: colors.white }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 pt-6 pb-4 border-b"
          style={{ borderColor: colors.slateGrayLight }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center w-9 h-9 rounded-full"
              style={{ backgroundColor: colors.successBackground }}
            >
              <CheckCircle2 className="w-5 h-5" style={{ color: colors.success }} />
            </div>
            <h2 className="text-lg font-semibold" style={{ color: colors.primary }}>
              Complete Task
            </h2>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-60"
            style={{ color: colors.slateGrayMedium }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <p className="text-sm" style={{ color: colors.slateGrayDark }}>
            Mark{' '}
            <span className="font-semibold" style={{ color: colors.primary }}>
              "{task.title}"
            </span>{' '}
            as completed? Your name will be recorded against it and it will move
            to the completed list for everyone.
          </p>
        </div>

        {/* Footer */}
        <div
          className="flex justify-end gap-3 px-6 py-4 border-t"
          style={{ borderColor: colors.slateGrayLight }}
        >
          <button
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className="px-4 py-2 rounded-md text-sm border hover:bg-gray-50 disabled:opacity-60"
            style={{ borderColor: colors.slateGrayLight, color: colors.slateGrayDark }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 rounded-md text-sm text-white hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: colors.success }}
          >
            {loading ? 'Completing...' : 'Mark as Completed'}
          </button>
        </div>
      </div>
    </div>
  );
}
