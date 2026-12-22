/**
 * Small formatting helpers shared by several pages.
 *
 * Nothing here needs a library. dayjs is already in the bundle for antd's date
 * pickers, but these run in lists of hundreds of rows, and a plain function is
 * both faster and easier to read than a plugin chain.
 */

/**
 * Background colours for initials avatars.
 *
 * Every one of them clears 4.5:1 against white text, which is the WCAG AA bar
 * for normal sized text. The antd preset palette does not: white on its cyan
 * or gold measures around 2:1.
 */
export const AVATAR_COLORS = [
  '#3e5bcf',
  '#6b4fc8',
  '#0d7a80',
  '#14794a',
  '#c2410c',
  '#b3286f',
  '#a15c07',
  '#52607a',
];

/** "Emma Wilson" becomes "EW", "Cher" becomes "C". */
export const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

/**
 * A stable colour for a name, so the same person keeps the same avatar on
 * every page without anyone storing a colour against them.
 */
export const colorFor = (name = '') => {
  // FNV-1a. The old `hash * 31 + code` reduced to almost nothing modulo 8,
  // because 31 is -1 there, so half the demo team shared one orange.
  let hash = 0x811c9dc5;
  for (const char of name) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

/** "180 minutes ago" as "3h ago". Short on purpose: it sits in narrow columns. */
export const relativeTime = (minutes) => {
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${Math.floor(minutes)}m ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 60 * 24 * 7) return `${Math.floor(minutes / (60 * 24))}d ago`;
  return `${Math.floor(minutes / (60 * 24 * 7))}w ago`;
};

/** Minutes between a timestamp and now, never negative. */
export const minutesSince = (timestamp, now = Date.now()) => Math.max(0, (now - timestamp) / 60000);

/** 1536 becomes "1.5 KB". Binary units, which is what file managers show. */
export const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  return `${value >= 10 || exponent === 0 ? Math.round(value) : value.toFixed(1)} ${units[exponent]}`;
};

/** Whole dollars with grouping, so 48520 reads as "$48,520". */
export const formatCurrency = (value, { decimals = 0 } = {}) =>
  `$${Number(value).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;

/** 12400 becomes "12.4k". For axis labels and tight stat tiles. */
export const compactNumber = (value) =>
  Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);

/**
 * Turn rows into a CSV file and hand it to the browser as a download.
 *
 * Values are always quoted, and quotes inside them doubled, which is the one
 * escaping rule CSV has. Without it a customer called `Smith, Jane` splits
 * into two columns in Excel.
 */
export const toCsv = (rows, columns) => {
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const header = columns.map((column) => escape(column.title)).join(',');
  const body = rows.map((row) => columns.map((column) => escape(row[column.key])).join(','));
  return [header, ...body].join('\r\n');
};

export const downloadCsv = (filename, rows, columns) => {
  const blob = new Blob([toCsv(rows, columns)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

/**
 * Guess a file's kind from its extension, for picking an icon and a colour.
 * Good enough for display. Never use it to decide whether a file is safe.
 */
export const fileKind = (name = '') => {
  const extension = name.includes('.') ? name.split('.').pop().toLowerCase() : '';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif', 'heic'].includes(extension))
    return 'image';
  if (extension === 'pdf') return 'pdf';
  if (['doc', 'docx', 'txt', 'md', 'rtf', 'pages', 'odt'].includes(extension)) return 'doc';
  if (['xls', 'xlsx', 'csv', 'numbers', 'ods'].includes(extension)) return 'sheet';
  if (['zip', 'rar', '7z', 'gz', 'tar'].includes(extension)) return 'archive';
  if (['fig', 'sketch', 'xd', 'psd', 'ai'].includes(extension)) return 'design';
  if (['mp4', 'mov', 'webm', 'mkv', 'avi'].includes(extension)) return 'video';
  if (['mp3', 'wav', 'flac', 'aac', 'm4a', 'ogg'].includes(extension)) return 'audio';
  return 'file';
};
