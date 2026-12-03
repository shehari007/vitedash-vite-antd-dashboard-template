import dayjs from 'dayjs';

/**
 * Pure helpers for the Mail page. The component keeps the list in state and
 * every view of it (a folder, a label, a search) is derived here, so a filter
 * can never drift out of sync with the data underneath it.
 */

export const FOLDERS = ['inbox', 'starred', 'sent', 'drafts', 'archive', 'spam', 'trash'];

export const hydrateMail = (mails, now = Date.now()) =>
  mails.map(({ minutesAgo = 0, ...mail }) => ({ ...mail, sentAt: now - minutesAgo * 60000 }));

const matches = (mail, term) =>
  !term ||
  [
    mail.from.name,
    mail.from.email,
    mail.subject,
    ...mail.body,
    ...(mail.to || []).map((to) => to.name),
  ]
    .join(' ')
    .toLowerCase()
    .includes(term);

/**
 * The messages to list. "Starred" is a view across folders rather than a place
 * a message lives, so it excludes trash and spam, which is what Gmail does.
 */
export const filterMail = (mails, { folder = 'inbox', label = null, query = '' } = {}) => {
  const term = query.trim().toLowerCase();
  return mails
    .filter((mail) => {
      if (label) return mail.labels.includes(label) && !['trash', 'spam'].includes(mail.folder);
      if (folder === 'starred') return mail.starred && !['trash', 'spam'].includes(mail.folder);
      return mail.folder === folder;
    })
    .filter((mail) => matches(mail, term))
    .sort((a, b) => b.sentAt - a.sentAt);
};

/** The numbers beside each folder: unread for inbox and spam, totals elsewhere. */
export const folderCounts = (mails) => ({
  inbox: mails.filter((mail) => mail.folder === 'inbox' && !mail.read).length,
  starred: mails.filter((mail) => mail.starred && !['trash', 'spam'].includes(mail.folder)).length,
  drafts: mails.filter((mail) => mail.folder === 'drafts').length,
  spam: mails.filter((mail) => mail.folder === 'spam' && !mail.read).length,
});

/** Apply a change to every message whose id is in `ids`. */
export const updateMany = (mails, ids, patch) => {
  const set = new Set(ids);
  return mails.map((mail) =>
    set.has(mail.id) ? { ...mail, ...(typeof patch === 'function' ? patch(mail) : patch) } : mail
  );
};

/**
 * Moving to trash is a move. Deleting from trash removes the message for good,
 * which is the only irreversible action on the page, so the page confirms it.
 */
export const moveMail = (mails, ids, folder) => {
  const set = new Set(ids);
  if (folder === 'delete') return mails.filter((mail) => !set.has(mail.id));
  return updateMany(mails, ids, { folder });
};

export const mailTime = (timestamp, now = Date.now()) => {
  const day = dayjs(timestamp);
  const today = dayjs(now);
  if (day.isSame(today, 'day')) return day.format('HH:mm');
  if (day.isSame(today, 'year')) return day.format('MMM D');
  return day.format('MM/DD/YY');
};

/** A loose but practical email check for the compose form. */
export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
