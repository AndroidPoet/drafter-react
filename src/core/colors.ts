/**
 * The Drafter palette, shared with the Compose, SwiftUI, Flutter and React
 * Native ports so a chart looks the same on every platform. On the web every
 * colour is a CSS colour string, so `var(--brand)` and `currentColor` work too.
 */
export const DrafterColors = {
  blue: '#4c8df6',
  teal: '#2fc4c0',
  violet: '#7c6bf2',
  amber: '#f6b24c',
  green: '#49c17a',
  coral: '#f2766b',
  pink: '#ec6b9a',
  indigo: '#5b6bf0',
} as const;

/** The ordered categorical sequence used when a mark doesn't pick a colour. */
export const drafterPalette: readonly string[] = [
  DrafterColors.blue,
  DrafterColors.teal,
  DrafterColors.violet,
  DrafterColors.amber,
  DrafterColors.green,
  DrafterColors.coral,
  DrafterColors.pink,
  DrafterColors.indigo,
];

/** Pick the i-th palette colour, wrapping around. */
export function paletteAt(i: number): string {
  return drafterPalette[i % drafterPalette.length] as string;
}

/**
 * Theme colours, resolved in CSS so light/dark never needs JavaScript. Override
 * them from any ancestor with `--drafter-grid`, `--drafter-label` and
 * `--drafter-surface`.
 */
export const theme = {
  grid: 'var(--_dg)',
  label: 'var(--_dl)',
  surface: 'var(--_ds)',
} as const;
