/**
 * Label pills use the shared vd-tone classes rather than the raw label colour,
 * so they stay readable on both light and dark surfaces. Any label without an
 * entry here falls back to gray.
 */
export const LABEL_TONES = {
  work: 'blue',
  personal: 'green',
  finance: 'amber',
  updates: 'violet',
};

export const labelTone = (key) => LABEL_TONES[key] || 'gray';
