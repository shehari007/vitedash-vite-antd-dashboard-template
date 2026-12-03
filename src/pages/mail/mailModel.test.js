import { describe, expect, it } from 'vitest';
import { filterMail, folderCounts, hydrateMail, isEmail, moveMail, updateMany } from './mailModel';

const NOW = new Date('2026-12-03T12:00:00').getTime();

const mail = (overrides) => ({
  from: { name: 'Emma Wilson', email: 'emma@vitedash.dev' },
  subject: 'Hello',
  body: ['Body text'],
  labels: [],
  read: true,
  starred: false,
  folder: 'inbox',
  minutesAgo: 10,
  ...overrides,
});

const box = () =>
  hydrateMail(
    [
      mail({ id: 'a', read: false, labels: ['work'], minutesAgo: 5 }),
      mail({ id: 'b', starred: true, minutesAgo: 50, subject: 'Quarterly invoice' }),
      mail({ id: 'c', folder: 'trash', starred: true, labels: ['work'] }),
      mail({ id: 'd', folder: 'spam', read: false }),
      mail({ id: 'e', folder: 'drafts' }),
    ],
    NOW
  );

describe('filterMail', () => {
  it('lists a folder newest first', () => {
    expect(filterMail(box(), { folder: 'inbox' }).map((item) => item.id)).toEqual(['a', 'b']);
  });

  it('treats starred as a view that skips trash and spam', () => {
    expect(filterMail(box(), { folder: 'starred' }).map((item) => item.id)).toEqual(['b']);
  });

  it('filters by label across folders, again skipping trash', () => {
    expect(filterMail(box(), { label: 'work' }).map((item) => item.id)).toEqual(['a']);
  });

  it('searches subject and body', () => {
    expect(filterMail(box(), { folder: 'inbox', query: 'INVOICE' }).map((item) => item.id)).toEqual(
      ['b']
    );
  });
});

describe('folderCounts', () => {
  it('counts unread in the inbox and spam, totals elsewhere', () => {
    expect(folderCounts(box())).toEqual({ inbox: 1, starred: 1, drafts: 1, spam: 1 });
  });
});

describe('moving and updating', () => {
  it('moves messages between folders', () => {
    const moved = moveMail(box(), ['a', 'b'], 'archive');
    expect(moved.filter((item) => item.folder === 'archive').map((item) => item.id)).toEqual([
      'a',
      'b',
    ]);
  });

  it('deletes for good only when asked to', () => {
    expect(moveMail(box(), ['c'], 'delete').some((item) => item.id === 'c')).toBe(false);
  });

  it('accepts a function patch for toggles', () => {
    const toggled = updateMany(box(), ['a'], (item) => ({ starred: !item.starred }));
    expect(toggled.find((item) => item.id === 'a').starred).toBe(true);
  });
});

describe('isEmail', () => {
  it('accepts ordinary addresses and rejects obvious mistakes', () => {
    expect(isEmail('emma@vitedash.dev')).toBe(true);
    expect(isEmail(' emma@vitedash.dev ')).toBe(true);
    expect(isEmail('emma@')).toBe(false);
    expect(isEmail('emma vitedash.dev')).toBe(false);
  });
});
