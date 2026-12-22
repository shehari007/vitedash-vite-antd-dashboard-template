import { Link } from 'react-router-dom';
import {
  AppstoreOutlined,
  BellOutlined,
  BuildOutlined,
  CalendarOutlined,
  CreditCardOutlined,
  ExceptionOutlined,
  ExportOutlined,
  FileOutlined,
  FileTextOutlined,
  FolderOutlined,
  FormOutlined,
  GlobalOutlined,
  HistoryOutlined,
  KeyOutlined,
  LineChartOutlined,
  MailOutlined,
  MessageOutlined,
  PieChartOutlined,
  ProjectOutlined,
  QuestionCircleOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  ShoppingOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { ROLES } from '@/context/auth-context';
import { NOTIFICATIONS } from '@/data/workspace';

/* ---------------------------------------------------------------------------
 * The navigation tree
 *
 * This file holds the structure only: keys, icons, roles, and translation keys.
 * The visible text comes from src/i18n/locales/*.json, and the antd menu items
 * are assembled by buildNavItems() further down. Keeping the two apart is what
 * lets the sidebar switch language without the tree being rebuilt by hand.
 *
 * Sections are headings. Inside a section, a page is a direct link with its own
 * icon, one click away. Only the template galleries (auth and error pages),
 * which nobody visits daily, fold into a group.
 *
 * To add a page:
 *   1. add `{ to: '/dashboard/reports', labelKey: 'nav.items.reports', Icon: FileOutlined }`
 *      to a section's items
 *   2. add "reports" to nav.items in every locale file
 *   3. add the route in src/App.jsx
 *   4. optionally, add a title and description to src/config/seo.js
 *
 * `roles` is optional. When present, only those roles see the entry, and the
 * matching route guard in src/App.jsx enforces the same rule for anyone who
 * types the URL directly. A menu that hides a page is a convenience, never a
 * security boundary.
 *
 * `badge` is a count shown at the end of the row. The chat and mail numbers
 * are static here because the demo data is; in a real app read them from the
 * same service the page uses.
 * ------------------------------------------------------------------------- */
const unreadNotifications = NOTIFICATIONS.filter((item) => !item.read).length;

const NAV_TREE = [
  {
    key: 'sec-overview',
    labelKey: 'nav.groups.overview',
    items: [
      { to: '/dashboard/home', labelKey: 'nav.items.dashboard', Icon: AppstoreOutlined },
      { to: '/dashboard/analytics', labelKey: 'nav.items.analytics', Icon: LineChartOutlined },
      { to: '/dashboard/charts', labelKey: 'nav.items.charts', Icon: PieChartOutlined },
    ],
  },
  {
    key: 'sec-apps',
    labelKey: 'nav.groups.apps',
    items: [
      { to: '/dashboard/chat', labelKey: 'nav.items.chat', Icon: MessageOutlined, badge: 6 },
      { to: '/dashboard/mail', labelKey: 'nav.items.mail', Icon: MailOutlined, badge: 3 },
      { to: '/dashboard/calendar', labelKey: 'nav.items.calendar', Icon: CalendarOutlined },
      { to: '/dashboard/kanban', labelKey: 'nav.items.kanban', Icon: ProjectOutlined },
      { to: '/dashboard/files', labelKey: 'nav.items.files', Icon: FolderOutlined },
    ],
  },
  {
    key: 'sec-management',
    labelKey: 'nav.groups.management',
    items: [
      { to: '/dashboard/users', labelKey: 'nav.items.users', Icon: TeamOutlined },
      {
        to: '/dashboard/roles',
        labelKey: 'nav.items.roles',
        Icon: SafetyCertificateOutlined,
        roles: [ROLES.ADMIN],
      },
      { to: '/dashboard/tables', labelKey: 'nav.items.projects', Icon: BuildOutlined },
      { to: '/dashboard/products', labelKey: 'nav.items.products', Icon: ShoppingOutlined },
      { to: '/dashboard/invoices', labelKey: 'nav.items.invoices', Icon: FileTextOutlined },
    ],
  },
  {
    key: 'sec-library',
    labelKey: 'nav.sections.library',
    items: [
      { to: '/', labelKey: 'nav.items.landing', Icon: GlobalOutlined, external: true },
      { to: '/dashboard/forms', labelKey: 'nav.items.forms', Icon: FormOutlined },
      { to: '/dashboard/pricing', labelKey: 'nav.items.pricing', Icon: CreditCardOutlined },
      { to: '/dashboard/faq', labelKey: 'nav.items.faq', Icon: QuestionCircleOutlined },
      { to: '/dashboard/blank', labelKey: 'nav.items.blank', Icon: FileOutlined },
      {
        key: 'auth-pages',
        labelKey: 'nav.groups.authPages',
        Icon: KeyOutlined,
        items: [
          { to: '/signin', labelKey: 'nav.items.signIn', external: true },
          { to: '/signup', labelKey: 'nav.items.signUp', external: true },
          { to: '/forgot-password', labelKey: 'nav.items.forgotPassword', external: true },
          { to: '/lock', labelKey: 'nav.items.lock', external: true },
        ],
      },
      {
        key: 'error-pages',
        labelKey: 'nav.groups.errorPages',
        Icon: ExceptionOutlined,
        items: [
          { to: '/dashboard/errors/400', labelKey: 'nav.items.error400' },
          { to: '/dashboard/errors/403', labelKey: 'nav.items.error403' },
          { to: '/dashboard/errors/404', labelKey: 'nav.items.error404' },
          { to: '/dashboard/errors/500', labelKey: 'nav.items.error500' },
          { to: '/maintenance', labelKey: 'nav.items.maintenance', external: true },
        ],
      },
    ],
  },
  {
    key: 'sec-account',
    labelKey: 'nav.sections.account',
    items: [
      { to: '/dashboard/profile', labelKey: 'nav.items.profile', Icon: UserOutlined },
      { to: '/dashboard/settings', labelKey: 'nav.items.settings', Icon: SettingOutlined },
      {
        to: '/dashboard/notifications',
        labelKey: 'nav.items.notifications',
        Icon: BellOutlined,
        badge: unreadNotifications,
      },
      { to: '/dashboard/activity', labelKey: 'nav.items.activity', Icon: HistoryOutlined },
    ],
  },
];

const isGroup = (entry) => Array.isArray(entry.items);

/** Every foldable group, so the derived lookups below stay readable. */
const ALL_GROUPS = NAV_TREE.flatMap((section) =>
  section.items.filter(isGroup).map((group) => ({
    ...group,
    sectionKey: section.key,
    sectionLabelKey: section.labelKey,
  }))
);

/** Every routable leaf with its ancestry attached. */
const ALL_LEAVES = NAV_TREE.flatMap((section) =>
  section.items.flatMap((entry) =>
    isGroup(entry)
      ? entry.items.map((item) => ({
          ...item,
          groupKey: entry.key,
          groupLabelKey: entry.labelKey,
          sectionLabelKey: section.labelKey,
        }))
      : [{ ...entry, sectionLabelKey: section.labelKey }]
  )
);

export const ROOT_KEYS = ALL_GROUPS.map((group) => group.key);

/** Internal routes only, longest first, for prefix matching. */
const LEAF_KEYS = ALL_LEAVES.filter((leaf) => !leaf.external)
  .map((leaf) => leaf.to)
  .sort((a, b) => b.length - a.length);

/**
 * Resolve a pathname to a menu key by longest prefix match.
 *
 * A `pathname.split('/').pop()` would be lossy: a trailing slash yields '',
 * /dashboard highlights nothing, and any two routes sharing a leaf name both
 * highlight.
 */
export const getSelectedKey = (pathname) => {
  const path = pathname.replace(/\/+$/, '') || '/dashboard';
  return LEAF_KEYS.find((key) => path === key || path.startsWith(`${key}/`));
};

/**
 * Open key path to a leaf. Sections are not open keys, only groups are, so a
 * page that sits directly in a section resolves to an empty path.
 */
export const findOpenPath = (targetKey) => {
  const leaf = ALL_LEAVES.find((item) => item.to === targetKey);
  if (!leaf) return null;
  return leaf.groupKey ? [leaf.groupKey] : [];
};

/** Section titles for the collapsed flyout panels, translated on demand. */
export const getSectionLabels = (t) =>
  Object.fromEntries(ALL_GROUPS.map((group) => [group.key, t(group.labelKey)]));

/** Breadcrumb trail for the current route: section, group if any, then page. */
export const getBreadcrumbTrail = (pathname, t) => {
  const selected = getSelectedKey(pathname);
  const leaf = ALL_LEAVES.find((item) => item.to === selected);
  if (!leaf) return [];
  return [
    { key: 'section', label: t(leaf.sectionLabelKey) },
    leaf.groupLabelKey && { key: 'group', label: t(leaf.groupLabelKey) },
    { key: 'page', label: t(leaf.labelKey), to: leaf.to },
  ].filter(Boolean);
};

/** Flat list for the command palette and the header search. */
export const getSearchablePages = (t, hasRole) =>
  ALL_LEAVES.filter((leaf) => !hasRole || hasRole(leaf.roles)).map((leaf) => ({
    key: leaf.to,
    to: leaf.to,
    external: Boolean(leaf.external),
    label: t(leaf.labelKey),
    group: t(leaf.groupLabelKey || leaf.sectionLabelKey),
    Icon: leaf.Icon,
  }));

const navIcon = (Icon) => (Icon ? <Icon /> : undefined);

const countBadge = (count) =>
  count > 0 ? (
    <span className="app-nav__badge" aria-hidden="true">
      {count > 99 ? '99+' : count}
    </span>
  ) : undefined;

/** One menu row for a routable leaf. */
const buildLeaf = (item, t) => {
  const label = t(item.labelKey);

  if (item.external) {
    /* Auth and standalone pages are full page shells outside /dashboard, so
       navigating in place would strand a demo user with no way back. They
       open in a new tab on purpose. The marker goes in antd's `extra` slot,
       which is flush end via margin-inline-start: auto, so it can never be
       clipped by the label's ellipsis box. */
    return {
      key: `ext:${item.to}`,
      icon: navIcon(item.Icon),
      label: (
        <a
          href={item.to}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('nav.newTab', { label })}
        >
          {label}
        </a>
      ),
      extra: <ExportOutlined className="app-nav__ext" />,
    };
  }

  return {
    key: item.to,
    icon: navIcon(item.Icon),
    // Collapsed, the count has nowhere to go, so this class draws a dot on
    // the icon instead (see .app-nav__has-badge in index.css).
    className: item.badge > 0 ? 'app-nav__has-badge' : undefined,
    label: (
      <Link to={item.to}>
        {label}
        {item.badge > 0 && <span className="vd-visually-hidden">, {item.badge}</span>}
      </Link>
    ),
    extra: countBadge(item.badge),
  };
};

/**
 * Build the antd Menu items.
 *
 * `activeRootKey` marks the group owning the current route. Collapsed, a
 * group's children live in a portaled flyout, so neither `:has()` nor anything
 * else in the rail's own subtree can see which section is active, and antd
 * styles `ant-menu-submenu-selected` with a text colour only. Deriving the
 * class here keeps the collapsed active state independent of rc-menu's
 * internal path registration.
 */
export const buildNavItems = (t, { activeRootKey, hasRole } = {}) =>
  NAV_TREE.map((section) => {
    const allowed = (item) => !hasRole || hasRole(item.roles);

    const children = section.items
      .map((entry) => {
        if (!isGroup(entry)) return allowed(entry) ? buildLeaf(entry, t) : null;

        const items = entry.items.filter(allowed);
        if (items.length === 0) return null;
        return {
          key: entry.key,
          label: t(entry.labelKey),
          icon: navIcon(entry.Icon),
          className: entry.key === activeRootKey ? 'app-nav__group--active' : undefined,
          children: items.map((item) => buildLeaf(item, t)),
        };
      })
      .filter(Boolean);

    return {
      type: 'group',
      key: section.key,
      label: t(section.labelKey),
      children,
    };
  }).filter((section) => section.children.length > 0);
