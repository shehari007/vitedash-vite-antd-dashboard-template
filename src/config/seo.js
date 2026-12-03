import { APP_NAME } from './appInfo';

/**
 * Search engine metadata, per route.
 *
 * The app is one index.html, so without this every URL would share the same
 * title and description, and every route would declare the home page as its
 * canonical, which tells Google the other pages are duplicates and keeps them
 * out of the index. RouteMeta reads this table on every navigation and updates
 * the head to match.
 *
 * Copy is English on purpose: it is written for search results, which are the
 * one place a translated title does not help a visitor find the page.
 *
 * Set VITE_SITE_URL in .env to your production origin. Without it the canonical
 * URL falls back to whatever origin the page was loaded from, which is right in
 * production and harmless in development.
 */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || (typeof window === 'undefined' ? '' : window.location.origin)
).replace(/\/+$/, '');

export const DEFAULT_TITLE = 'Free React + Ant Design Admin Dashboard Template | ViteDash';

export const DEFAULT_DESCRIPTION =
  'Free open source React admin dashboard template with Vite and Ant Design 6. Chat, mail, kanban, file manager, charts, dark mode, RTL, i18n, and role based access.';

/** `title` is the page name only. The app name is appended for you. */
export const ROUTE_META = {
  '/': { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, standalone: true },
  '/dashboard/home': {
    title: 'Admin Dashboard Demo',
    description:
      'Live demo of a React admin dashboard with revenue and order KPIs, sales charts, recent orders, goals, and team activity, built with Ant Design 6.',
  },
  '/dashboard/analytics': {
    title: 'Analytics Dashboard',
    description:
      'React analytics dashboard example with traffic sources, device split, a conversion funnel, and top pages, built from Ant Design components.',
  },
  '/dashboard/charts': {
    title: 'React Chart Examples',
    description:
      'Area, bar, line, pie, radar, and funnel charts built with Recharts and themed from Ant Design tokens, with dark mode tooltips.',
  },
  '/dashboard/calendar': {
    title: 'Calendar App',
    description:
      'Team calendar for React on the Ant Design Calendar, with events by day, an upcoming list, and an add event dialog.',
  },
  '/dashboard/chat': {
    title: 'Chat App UI',
    description:
      'React chat app template with direct and group conversations, reactions, replies, a typing indicator, attachments, and a contact details panel.',
  },
  '/dashboard/mail': {
    title: 'Email Inbox UI',
    description:
      'React email client template with folders, labels, stars, bulk actions, a reading pane, and a compose dialog, built with Ant Design.',
  },
  '/dashboard/kanban': {
    title: 'Kanban Board',
    description:
      'Drag and drop Kanban board for React with priorities, assignees, filters, and a new task dialog, without a drag and drop library.',
  },
  '/dashboard/files': {
    title: 'File Manager',
    description:
      'React file manager template with storage usage, folders, grid and list views, uploads, rename, star, and delete.',
  },
  '/dashboard/users': {
    title: 'User Management',
    description:
      'User management table for React admin panels with search, role and status filters, and row actions.',
  },
  '/dashboard/roles': {
    title: 'Roles and Permissions',
    description:
      'Role based access control for React: a permission matrix, route guards, and a sidebar that hides pages a role cannot open.',
  },
  '/dashboard/tables': {
    title: 'Projects Table',
    description:
      'Advanced Ant Design table with avatars, tags, ratings, progress bars, sorting, and filters for React admin dashboards.',
  },
  '/dashboard/products': {
    title: 'Products',
    description:
      'Product catalogue with server style search, filters, sorting, paging, and real loading, empty, and error states.',
  },
  '/dashboard/invoices': {
    title: 'Invoices',
    description:
      'Invoice list and detail drawer for a React billing dashboard, with statuses, totals, and line items.',
  },
  '/dashboard/notifications': {
    title: 'Notifications',
    description: 'Notification centre with read and unread filters and mark all as read.',
  },
  '/dashboard/activity': {
    title: 'Activity Log',
    description: 'Audit trail with actor and severity filters and a timeline view.',
  },
  '/dashboard/forms': {
    title: 'Form Examples',
    description:
      'Ant Design form examples for React: validation, advanced inputs, and a multi step wizard.',
  },
  '/dashboard/pricing': {
    title: 'Pricing Page',
    description:
      'Pricing page template with plan cards, a monthly and yearly toggle, and a feature comparison table.',
  },
  '/dashboard/faq': {
    title: 'Help Center',
    description: 'Searchable FAQ and help center template with categories and a contact form.',
  },
  '/dashboard/profile': {
    title: 'User Profile',
    description:
      'User profile template with a cover, avatar upload, profile completion, projects, connections, activity, and an edit form.',
  },
  '/dashboard/settings': {
    title: 'Settings',
    description:
      'Account settings with general, appearance, security, and notification preferences, including a live theme switcher.',
  },
  '/dashboard/blank': {
    title: 'Blank Page',
    description: 'An empty page inside the full ViteDash layout, ready for your own content.',
  },
  '/signin': {
    title: 'Sign In Page',
    description: 'React sign in page template with validation, remember me, and demo accounts.',
  },
  '/signup': {
    title: 'Sign Up Page',
    description:
      'React sign up page template with validation and a confirm password rule, built with Ant Design.',
  },
  '/forgot-password': {
    title: 'Forgot Password Page',
    description: 'Password reset request page with a success state, built with Ant Design.',
  },
  '/lock': { title: 'Lock Screen', noindex: true },
  '/maintenance': { title: 'Maintenance', noindex: true },
};

/** Paths that exist but should never appear in search results. */
const NOINDEX_PREFIXES = ['/dashboard/errors/'];

/**
 * Everything the head needs for one path.
 *
 * `fallbackTitle` is used for a route that has no entry above, typically a
 * page you added yourself, so it still gets a sensible tab title.
 * `known` tells the function whether the path matched a real page. Unknown
 * paths render a 404 with a 200 status, because this is a client side app, so
 * marking them noindex is what stops Google filing them as soft 404s.
 */
export const getRouteMeta = (pathname, { fallbackTitle, known = true } = {}) => {
  const path = pathname.replace(/\/+$/, '') || '/';
  const entry = ROUTE_META[path];
  const name = entry?.title || fallbackTitle;

  let title = DEFAULT_TITLE;
  if (entry?.standalone) title = entry.title;
  else if (name) title = `${name} | ${APP_NAME}`;

  const noindex =
    Boolean(entry?.noindex) ||
    NOINDEX_PREFIXES.some((prefix) => path.startsWith(prefix)) ||
    (!entry && !known);

  return {
    title,
    description: entry?.description || DEFAULT_DESCRIPTION,
    canonical: `${SITE_URL}${path === '/' ? '/' : path}`,
    noindex,
  };
};
