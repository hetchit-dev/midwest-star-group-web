import { Tag, X } from 'lucide-react';

/**
 * Filters a task list by label. Selecting several labels widens the result —
 * a task shows if it carries any of them. Shared by the admin Tasks screen and
 * the employee dashboard so both filter the same way.
 */
const TaskLabelFilter = ({ labels = [], selectedIds = [], onChange, compact = false }) => {
  if (labels.length === 0) return null;

  const toggle = (id) =>
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((labelId) => labelId !== id)
        : [...selectedIds, id],
    );

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compact ? '' : 'mb-4'}`}>
      {!compact && (
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-dark mr-1">
          <Tag className="w-3.5 h-3.5" />
          Labels
        </span>
      )}

      {labels.map((label) => {
        const isSelected = selectedIds.includes(label.id);

        return (
          <button
            key={label.id}
            type="button"
            onClick={() => toggle(label.id)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
              isSelected
                ? 'bg-primary-600 border-primary-600 text-white'
                : 'bg-surface border-border text-primary-700 hover:bg-primary-50'
            }`}
          >
            {label.title}
          </button>
        );
      })}

      {selectedIds.length > 0 && (
        <button
          type="button"
          onClick={() => onChange([])}
          className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-muted-dark hover:text-primary-700"
        >
          <X className="w-3 h-3" />
          Clear
        </button>
      )}
    </div>
  );
};

export default TaskLabelFilter;
