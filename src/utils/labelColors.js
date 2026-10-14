/**
 * Colours for shift labels.
 *
 * An admin picks one colour per label; the chip's border and text are derived
 * from it so any pick stays readable. The default reproduces the teal chip the
 * team schedule used before colours existed (primary-100 / 200 / 700), so a
 * label saved without a colour looks exactly as it always has.
 */

export const DEFAULT_LABEL_COLOR = '#c7dcdc';

export const LABEL_COLOR_PRESETS = [
  '#c7dcdc', // teal — matches the previous default
  '#bfdbfe', // blue
  '#a7f3d0', // green
  '#fef08a', // yellow
  '#fed7aa', // orange
  '#fecaca', // red
  '#e9d5ff', // purple
  '#fbcfe8', // pink
  '#d9d9d9', // grey
];

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Normalises any accepted hex spelling to `#rrggbb`, or null when invalid. */
export const normalizeHex = (value) => {
  if (typeof value !== 'string') return null;

  const match = value.trim().match(HEX_PATTERN);
  if (!match) return null;

  const hex =
    match[1].length === 3
      ? match[1]
          .split('')
          .map((char) => char + char)
          .join('')
      : match[1];

  return `#${hex.toLowerCase()}`;
};

const hexToHsl = (hex) => {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) return { h: 0, s: 0, l: l * 100 };

  const s = delta / (1 - Math.abs(2 * l - 1));

  let h;
  if (max === r) h = ((g - b) / delta) % 6;
  else if (max === g) h = (b - r) / delta + 2;
  else h = (r - g) / delta + 4;

  h *= 60;
  if (h < 0) h += 360;

  return { h, s: s * 100, l: l * 100 };
};

const hslToHex = (h, s, l) => {
  const sat = Math.min(100, Math.max(0, s)) / 100;
  const lum = Math.min(100, Math.max(0, l)) / 100;

  const c = (1 - Math.abs(2 * lum - 1)) * sat;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lum - c / 2;

  const sector = Math.floor(((h % 360) + 360) % 360 / 60);
  const [r, g, b] = [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ][sector];

  const toHex = (value) =>
    Math.round((value + m) * 255)
      .toString(16)
      .padStart(2, '0');

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

/** The colour stored on a label, falling back to the default. */
export const getLabelColor = (label) =>
  normalizeHex(label?.color) || DEFAULT_LABEL_COLOR;

/**
 * Inline styles for a label chip: the chosen colour as the background, a
 * slightly darker border, and text dark or white depending on how light the
 * background is — so a pale yellow and a deep navy both stay legible.
 */
export const getLabelChipStyle = (color) => {
  const base = normalizeHex(color) || DEFAULT_LABEL_COLOR;
  const { h, s, l } = hexToHsl(base);

  return {
    backgroundColor: base,
    borderColor: hslToHex(h, s, l - 12),
    color: l > 55 ? hslToHex(h, Math.min(s, 45), 20) : '#ffffff',
  };
};
