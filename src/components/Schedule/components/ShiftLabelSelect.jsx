import { Check } from 'lucide-react';

/**
 * Multi-select for shift labels. Selections are stored on the shift itself as
 * `[{ id, title }]`, so a shift keeps rendering its labels even after the
 * label is renamed or deleted in the Shift Labels admin screen.
 */
const ShiftLabelSelect = ({ shiftLabels = [], value = [], onChange, loading = false }) => {
  const selectedIds = value.map((label) => label.id);

  const toggle = (shiftLabel) => {
    const isSelected = selectedIds.includes(shiftLabel.id);
    onChange(
      isSelected
        ? value.filter((label) => label.id !== shiftLabel.id)
        : [...value, { id: shiftLabel.id, title: shiftLabel.title }],
    );
  };

  if (loading) {
    return <p className="text-xs text-muted-dark">Loading labels...</p>;
  }

  if (shiftLabels.length === 0) {
    return (
      <p className="text-xs italic text-muted-dark">
        No shift labels yet — add them under Shift Labels.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {shiftLabels.map((shiftLabel) => {
        const isSelected = selectedIds.includes(shiftLabel.id);

        return (
          <button
            key={shiftLabel.id}
            type="button"
            onClick={() => toggle(shiftLabel)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              isSelected
                ? 'bg-primary-600 border-primary-600 text-white'
                : 'bg-surface border-border text-primary-700 hover:bg-primary-50'
            }`}
          >
            {isSelected && <Check className="w-3 h-3 shrink-0" />}
            {shiftLabel.title}
          </button>
        );
      })}
    </div>
  );
};

export default ShiftLabelSelect;
