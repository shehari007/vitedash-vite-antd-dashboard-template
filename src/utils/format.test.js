import { describe, expect, it } from 'vitest';
import {
  AVATAR_COLORS,
  colorFor,
  compactNumber,
  fileKind,
  formatBytes,
  formatCurrency,
  initials,
  relativeTime,
  toCsv,
} from './format';

/** WCAG relative luminance, so the avatar contrast claim is checked, not asserted. */
const luminance = (hex) => {
  const channel = (value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const int = Number.parseInt(hex.slice(1), 16);
  return (
    0.2126 * channel((int >> 16) & 255) +
    0.7152 * channel((int >> 8) & 255) +
    0.0722 * channel(int & 255)
  );
};

describe('initials and colorFor', () => {
  it('takes the first letter of the first two words', () => {
    expect(initials('Emma Wilson')).toBe('EW');
    expect(initials('  cher  ')).toBe('C');
    expect(initials('Mary Jane Watson')).toBe('MJ');
    expect(initials('')).toBe('');
  });

  it('gives the same person the same colour every time', () => {
    expect(colorFor('Emma Wilson')).toBe(colorFor('Emma Wilson'));
    expect(AVATAR_COLORS).toContain(colorFor('Anyone'));
  });

  it('only uses colours that clear 4.5:1 against white initials', () => {
    AVATAR_COLORS.forEach((color) => {
      const ratio = 1.05 / (luminance(color) + 0.05);
      expect(ratio, color).toBeGreaterThanOrEqual(4.5);
    });
  });
});

describe('number formatting', () => {
  it('formats bytes in binary units', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(42 * 1024 * 1024)).toBe('42 MB');
  });

  it('formats money and compact numbers', () => {
    expect(formatCurrency(48520)).toBe('$48,520');
    expect(formatCurrency(9.5, { decimals: 2 })).toBe('$9.50');
    expect(compactNumber(12400)).toBe('12.4K');
  });

  it('describes elapsed minutes briefly', () => {
    expect(relativeTime(0)).toBe('just now');
    expect(relativeTime(45)).toBe('45m ago');
    expect(relativeTime(180)).toBe('3h ago');
    expect(relativeTime(2 * 24 * 60)).toBe('2d ago');
    expect(relativeTime(21 * 24 * 60)).toBe('3w ago');
  });
});

describe('toCsv', () => {
  it('quotes every value and escapes embedded quotes', () => {
    const csv = toCsv(
      [{ name: 'Smith, Jane', note: 'Said "hi"' }],
      [
        { key: 'name', title: 'Name' },
        { key: 'note', title: 'Note' },
      ]
    );
    expect(csv).toBe('"Name","Note"\r\n"Smith, Jane","Said ""hi"""');
  });
});

describe('fileKind', () => {
  it('maps common extensions, case insensitively', () => {
    expect(fileKind('Report.PDF')).toBe('pdf');
    expect(fileKind('photo.jpeg')).toBe('image');
    expect(fileKind('budget.xlsx')).toBe('sheet');
    expect(fileKind('backup.tar')).toBe('archive');
    expect(fileKind('README')).toBe('file');
  });
});
