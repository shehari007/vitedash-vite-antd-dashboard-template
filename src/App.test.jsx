import { afterEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import App from './App';
import { ThemeModeProvider } from '@/context/ThemeModeContext';
import { AuthProvider } from '@/context/AuthContext';

/**
 * The smoke test.
 *
 * Unit tests cannot catch a bad import path, a component that was renamed but
 * not updated in the route table, or a provider left out of the stack. This one
 * boots the whole app the way main.jsx does and waits for a real page to
 * appear, so any of those fails here rather than in someone's browser.
 *
 * App owns its BrowserRouter, so the starting route is set on the real
 * history object before rendering.
 */
const renderApp = (path = '/') => {
  window.history.pushState({}, '', path);
  return render(
    <ThemeModeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeModeProvider>
  );
};

afterEach(() => {
  window.history.pushState({}, '', '/');
});

describe('App', () => {
  it('serves the landing page at the root, with a real h1 for search engines', async () => {
    renderApp('/');

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /free react admin dashboard template/i },
        { timeout: 5000 }
      )
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /live demo/i }).length).toBeGreaterThan(0);
  });

  it('sets a route specific title and canonical URL', async () => {
    renderApp('/dashboard/home');

    await waitFor(() => expect(document.title).toMatch(/^Admin Dashboard Demo \| ViteDash$/));
    expect(document.querySelector('link[rel="canonical"]').href).toMatch(/\/dashboard\/home$/);
    expect(document.querySelector('meta[name="robots"]').content).not.toMatch(/noindex/);
  });

  it('marks unknown routes noindex so they are not filed as soft 404s', async () => {
    renderApp('/this/does/not/exist');

    await waitFor(() =>
      expect(document.querySelector('meta[name="robots"]')?.content).toMatch(/noindex/)
    );
  });

  it('boots the dashboard shell and lazy loads the home page', async () => {
    renderApp('/dashboard/home');

    // The shell paints before the page does, because every page is a lazy chunk.
    await waitFor(
      () => {
        expect(screen.getByRole('navigation', { name: /main navigation/i })).toBeInTheDocument();
      },
      { timeout: 5000 }
    );
    // The way back to the public landing page.
    expect(screen.getByRole('button', { name: /back to website/i })).toBeInTheDocument();
  });

  it('renders the sidebar navigation from the translation files', async () => {
    renderApp('/dashboard/home');

    await waitFor(() => expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0));

    // Section headings and every top level page are always in the DOM. Only
    // the pages folded into a group (auth and error pages) wait for it to open.
    const nav = within(screen.getByRole('navigation', { name: /main navigation/i }));
    expect(nav.getByText('Overview')).toBeInTheDocument();
    expect(nav.getByText('Apps')).toBeInTheDocument();
    expect(nav.getByText('Management')).toBeInTheDocument();
    expect(nav.getByText('Page Library')).toBeInTheDocument();
    expect(nav.getByText('Products')).toBeInTheDocument();
  });

  it('shows the account card for the demo user', async () => {
    renderApp('/dashboard/home');

    await waitFor(() =>
      expect(screen.getAllByText('Muhammad Sheharyar Butt').length).toBeGreaterThan(0)
    );
  });
});
