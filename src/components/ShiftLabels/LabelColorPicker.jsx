import { Check } from 'lucide-react';
import { colors } from '../../constants/colors';
import {
  LABEL_COLOR_PRESETS,
  getLabelChipStyle,
  normalizeHex,
} from '../../utils/labelColors';

/**
 * Picks the colour a shift label renders in. Offers a row of presets plus a
 * free colour input, and previews the chip exactly as the schedule draws it.
 */
const LabelColorPicker = ({ value, onChange, previewTitle }) => {
  const selected = normalizeHex(value);
  const chipStyle = getLabelChipStyle(value);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {LABEL_COLOR_PRESETS.map((preset) => {
          const isSelected = selected === preset;

          return (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              title={preset}
              aria-label={`Use colour ${preset}`}
              className="w-8 h-8 rounded-full border flex items-center justify-center transition-transform hover:scale-110"
              style={{
                backgroundColor: preset,
                borderColor: isSelected ? colors.primary : colors.slateGrayLight,
                borderWidth: isSelected ? 2 : 1,
              }}
            >
              {isSelected && (
                <Check className="w-4 h-4" style={{ color: colors.primary }} />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <label
          className="flex items-center gap-2 text-xs"
          style={{ color: colors.slateGrayDark }}
        >
          Custom
          <input
            type="color"
            value={selected || chipStyle.backgroundColor}
            onChange={(e) => onChange(e.target.value)}
            className="w-9 h-9 rounded cursor-pointer border p-0.5 bg-transparent"
            style={{ borderColor: colors.slateGrayLight }}
          />
        </label>

        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: colors.slateGrayDark }}>
            Preview
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded font-medium border"
            style={chipStyle}
          >
            {previewTitle?.trim() || 'Label'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default LabelColorPicker;
