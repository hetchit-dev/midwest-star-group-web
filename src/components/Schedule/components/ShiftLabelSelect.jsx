import { Check } from 'lucide-react';
import { getLabelChipStyle, getLabelColor } from '../../../utils/labelColors';

/**
 * Multi-select for shift labels. Selections are stored on the shift itself as
 * `[{ id, title, color }]`, so a shift keeps rendering its labels even after
 * the label is renamed, recoloured or deleted in the Shift Labels admin
 * screen. Where the label still exists, the schedule prefers the catalog's
 * current colour over this snapshot.
 */
const ShiftLabelSelect = ({ shiftLabels = [], value = [], onChange, loading = false }) => {
  const selectedIds = value.map((label) => label.id);

  const toggle = (shiftLabel) => {
    const isSelected = selectedIds.includes(shiftLabel.id);
    onChange(
      isSelected
        ? value.filter((label) => label.id !== shiftLabel.id)
        : [
            ...value,
            {
              id: shiftLabel.id,
              title: shiftLabel.title,
              color: getLabelColor(shiftLabel),
            },
          ],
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
              isSelected ? 'bg-primary-600 border-primary-600 text-white' : ''
            }`}
            style={isSelected ? undefined : getLabelChipStyle(getLabelColor(shiftLabel))}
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
