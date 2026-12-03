import { describe, expect, it } from 'vitest';
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, ROUTE_META, getRouteMeta } from './seo';
import { getSearchablePages } from '@/layout/navConfig';

const t = (key) => key;

describe('getRouteMeta', () => {
  it('uses the full standalone title on the landing page', () => {
    const meta = getRouteMeta('/');
    expect(meta.title).toBe(DEFAULT_TITLE);
    expect(meta.canonical).toMatch(/\/$/);
    expect(meta.noindex).toBe(false);
  });

  it('appends the app name to a page title', () => {
    expect(getRouteMeta('/dashboard/chat').title).toBe('Chat App UI | ViteDash');
  });

  it('ignores a trailing slash, so both spellings share one canonical', () => {
    expect(getRouteMeta('/dashboard/mail/').canonical).toBe(
      getRouteMeta('/dashboard/mail').canonical
    );
  });

  it('falls back to the nav label for a route with no entry', () => {
    const meta = getRouteMeta('/dashboard/reports', { fallbackTitle: 'Reports' });
    expect(meta.title).toBe('Reports | ViteDash');
    expect(meta.description).toBe(DEFAULT_DESCRIPTION);
  });

  it('keeps error pages, the lock screen, and unknown routes out of the index', () => {
    expect(getRouteMeta('/dashboard/errors/500').noindex).toBe(true);
    expect(getRouteMeta('/lock').noindex).toBe(true);
    expect(getRouteMeta('/nope', { known: false }).noindex).toBe(true);
  });

  it('keeps every description short enough to show in full in search results', () => {
    Object.entries(ROUTE_META).forEach(([path, entry]) => {
      if (entry.description) expect(entry.description.length, path).toBeLessThanOrEqual(165);
    });
  });

  it('has an entry for every internal page in the navigation', () => {
    const missing = getSearchablePages(t)
      .filter((page) => !page.external && !page.to.startsWith('/dashboard/errors/'))
      .filter((page) => !ROUTE_META[page.to])
      .map((page) => page.to);
    expect(missing).toEqual([]);
  });
});
