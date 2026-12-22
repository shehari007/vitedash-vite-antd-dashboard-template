<p align="center">
  <img src="src/assets/logo/logo-horizontal-light.png" alt="ViteDash" width="360" />
</p>

<h1 align="center">ViteDash: free React admin dashboard template</h1>

<p align="center">
  A modern, responsive, production ready admin dashboard template built with
  <b>React 19</b>, <b>Vite 8</b>, and <b>Ant Design 6</b>.<br />
  28 pages, working Chat, Mail, Kanban, and File Manager apps, roles, dark mode, and right to left support.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT" />
  <img src="https://img.shields.io/badge/React-19.3-61DAFB?logo=react" alt="React 19.3" />
  <img src="https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite" alt="Vite 8.4" />
  <img src="https://img.shields.io/badge/Ant%20Design-6.7-0170FE?logo=antdesign" alt="Ant Design 6.7" />
  <img src="https://img.shields.io/badge/tests-119%20passing-brightgreen" alt="119 tests passing" />
  <img src="https://img.shields.io/badge/first%20load-337%20kB%20gzip-brightgreen" alt="First load 337 kB gzipped" />
</p>

<p align="center">
  <a href="https://vitedash.msyb.dev"><b>Live demo</b></a>
  &nbsp;·&nbsp;
  <a href="#quick-start">Quick start</a>
  &nbsp;·&nbsp;
  <a href="#whats-new-in-40">What's new</a>
  &nbsp;·&nbsp;
  <a href="#guides">Guides</a>
  &nbsp;·&nbsp;
  <a href="CHANGELOG.md">Changelog</a>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-light.png" alt="The ViteDash React admin dashboard in light mode, with KPI tiles, sparklines, and a revenue chart" width="100%" />
</p>

## What's new in 4.0

- **A full redesign.** One calm design system across every page: a sidebar that
  follows the theme with every page one click away, content in a rounded panel,
  hairline borders instead of heavy shadows, and sharper type.
- **Every page reworked**, from the dashboard and the five apps to settings,
  pricing, the help center, and the error pages, and checked on desktop,
  tablet, and phone, in light, dark, and Arabic.
- **A new landing page** with a live theming playground, and sign in screens
  with one click demo accounts.
- **Real profile photos** for the demo team, bundled with the app so nothing
  loads from a third party.
- **Smaller and fixed:** the first load dropped from 346 kB to 337 kB gzipped,
  dropdowns work with reduced motion turned on, and English text reads right
  inside the Arabic layout.

The full list, including the breaking changes, is in the
[changelog](CHANGELOG.md#400).

## Screenshots

<p align="center">
  <img src="docs/screenshots/chat.png" alt="The Chat app with group channels, reactions, replies, and read receipts" width="49%" />
  <img src="docs/screenshots/mail.png" alt="The Mail app in dark mode with folders, labels, and a reading pane" width="49%" />
</p>

<p align="center">
  <em>Chat with channels, reactions, replies, and attachments. Mail with folders, labels, bulk actions, and compose.</em>
</p>

<p align="center">
  <img src="docs/screenshots/kanban.png" alt="The Kanban board with drag and drop, priorities, assignees, and due dates" width="49%" />
  <img src="docs/screenshots/files.png" alt="The File Manager in dark mode with a storage meter and folders" width="49%" />
</p>

<p align="center">
  <em>Kanban with native drag and drop and a keyboard friendly move menu. A file manager with real uploads that never leave the browser.</em>
</p>

<p align="center">
  <img src="docs/screenshots/profile.png" alt="The Profile page with a cover, avatar upload, and profile strength checklist" width="49%" />
  <img src="docs/screenshots/dashboard-dark.png" alt="The dashboard in dark mode" width="49%" />
</p>

<p align="center">
  <em>The profile page, and the dashboard in dark mode. Light and dark are the same components, re-themed by Ant Design's algorithm.</em>
</p>

<p align="center">
  <img src="docs/screenshots/charts.png" alt="The Charts page, with Recharts following the dark theme" width="49%" />
  <img src="docs/screenshots/command-palette.png" alt="The command palette, opened with Ctrl+K" width="49%" />
</p>

<p align="center">
  <em>Charts that follow the active theme, including the tooltip. Ctrl+K searches every page you have access to.</em>
</p>

<p align="center">
  <img src="docs/screenshots/rtl.png" alt="The dashboard in Arabic, with the whole layout mirrored right to left" width="65%" />
  <img src="docs/screenshots/mobile.png" alt="The navigation drawer on a mobile viewport" width="19%" />
</p>

<p align="center">
  <em>Arabic mirrors the entire layout, sidebar included. On mobile the rail becomes a drawer.</em>
</p>

<details>
<summary><b>More screenshots:</b> the landing page, products, and the theme customizer</summary>
<br />
<p align="center">
  <img src="docs/screenshots/landing.png" alt="The public landing page" width="49%" />
  <img src="docs/screenshots/products.png" alt="The Products page, showing the service layer with filters and paging" width="49%" />
</p>
<p align="center">
  <img src="docs/screenshots/customizer.png" alt="The theme customizer drawer" width="49%" />
</p>
</details>

## Why this template

Most free React admin templates give you pages. This one also gives you the
plumbing every admin app needs on day two:

- **It loads fast.** Every route is code split. First load is 337 kB gzipped,
  and the chart library only downloads on pages that draw charts.
- **It has roles.** Route guards, a sidebar that hides what the current user
  cannot open, and a permission matrix page to show how it fits together.
- **It has a data layer.** Mock services shaped exactly like a real API, so
  swapping in `fetch` changes one file and no components.
- **Its apps actually work.** Send a chat message and get a reply, archive an
  email, drag a card across the board, upload a file and download it again.
- **It speaks three languages,** including a right to left one, and the whole
  layout mirrors properly.
- **It is built to be found.** Every route has its own title, description, and
  canonical URL, and the root is a real landing page rather than a redirect.
- **It is tested.** 119 tests, and `npm run check` runs lint, format, and tests
  in one command.
- **It stays readable.** Plain JavaScript and JSX, no TypeScript, no state
  management library, no build magic. If this is your first React project you
  can read every file in it.

## Features

**Apps**

- **Chat:** direct messages and group channels, pinned and muted conversations,
  search across message text, reactions, replies, edit and delete, typing
  indicator, read receipts, emoji, file and image attachments, and a details
  panel
- **Mail:** folders, labels, stars, search, bulk select, archive, spam, trash,
  a reading pane, and compose with reply and forward
- **Kanban:** native drag and drop with no library, a "Move to" menu for
  keyboard and touch users, priorities, assignees, due dates, and work in
  progress limits
- **File Manager:** storage by file type, folders, starred files, list and grid
  views, uploads, rename, share link, and delete
- **Calendar:** add and delete events, a day agenda, and the next two weeks

**Layout and navigation**

- Three navigation states: a full sidebar on desktop, a persistent icon rail on
  tablet, and a drawer on mobile
- A sidebar built on one geometric rule so collapsing is pure clipping with no
  icon drift. See [The 40px axis](#the-40px-axis)
- Every page one click away, each with its own icon, with unread counts on
  Chat, Mail, and Notifications that become dots when the rail is collapsed
- Content in a rounded panel inset from the sidebar canvas, with a sticky
  header holding the breadcrumb, search, a Create menu, and a notifications panel
- Automatic breadcrumbs derived from the navigation tree
- Command palette on Ctrl+K or Cmd+K, searching every page you are allowed to see

**Theming**

- Light and dark mode through Ant Design's `ConfigProvider` algorithm, not CSS
  overrides, so every component re-themes itself
- A customizer drawer for the primary colour, corner radius, and density
- Token driven `--vd-*` CSS variables, so custom hover and focus styles follow
  the theme too
- Every choice persists to localStorage and starts from your OS preference
- Full `prefers-reduced-motion` support, in CSS and in antd's motion token

**Application**

- Sign in, sign up, forgot password, and a lock screen
- Role based access control with route guards and role aware navigation
- Service layer with loading, error, and empty states on every screen
- Charts that follow the active theme, including the tooltip
- English, Spanish, and Arabic, with right to left layout
- Error boundaries so one broken page cannot blank the app

**SEO**

- A public landing page at `/` with real, crawlable copy
- Per route title, description, canonical URL, and robots tag
- JSON-LD structured data, Open Graph and Twitter cards, and a full sitemap
- `noindex` on error pages and unknown URLs, so they are not filed as soft 404s

**Engineering**

- 28 pages, all built from Ant Design components
- Vitest and Testing Library, with `@testing-library/jest-dom`
- ESLint including accessibility rules, plus Prettier
- Bundle analysis with `npm run analyze`
- Deploy configs for Vercel, Netlify, and Docker with nginx

## Quick start

You need **Node 22.22 or newer**, or **Node 24.15 or newer**. Node 24 is pinned
in `.nvmrc` if you use `nvm`.

```bash
git clone https://github.com/shehari007/vitedash-vite-antd-dashboard-template.git
cd vitedash-vite-antd-dashboard-template
npm install
cp .env.example .env
npm run dev
```

Open <http://localhost:5173> for the landing page, or go straight to
<http://localhost:5173/dashboard/home>. No sign in is needed, because
`VITE_REQUIRE_AUTH` defaults to false.

To start a fresh project without the git history:

```bash
npx degit shehari007/vitedash-vite-antd-dashboard-template my-dashboard
```

### Scripts

| Script                  | What it does                                |
| ----------------------- | ------------------------------------------- |
| `npm run dev`           | Start the dev server on port 5173           |
| `npm run build`         | Production build into `dist/`               |
| `npm run preview`       | Serve the production build locally          |
| `npm run lint`          | ESLint, including accessibility rules       |
| `npm run lint:fix`      | ESLint with autofix                         |
| `npm run format`        | Rewrite files with Prettier                 |
| `npm test`              | Run the tests once                          |
| `npm run test:watch`    | Run the tests in watch mode                 |
| `npm run test:coverage` | Tests with a coverage report                |
| `npm run analyze`       | Build plus a bundle treemap in `stats.html` |
| `npm run check`         | Lint, format check, and tests together      |

## Project structure

```
src/
├── assets/logo/          Brand assets
├── components/           Shared building blocks used across pages
│   ├── charts/            ChartCard, themed tooltip, useChartTheme
│   ├── CommandPalette.jsx Ctrl+K search over the navigation tree
│   ├── EmptyState.jsx     "Nothing here yet"
│   ├── ErrorBoundary.jsx  Catches render errors, class component by necessity
│   ├── ErrorState.jsx     Inline "this request failed"
│   ├── PageHeader.jsx     Title, subtitle, optional icon, actions
│   ├── PageLoader.jsx     Suspense fallback
│   ├── RequireRole.jsx    Route level role gate
│   ├── RouteMeta.jsx      Title, description, canonical, robots per route
│   ├── SectionLabel.jsx   Quiet uppercase heading
│   ├── Sparkline.jsx      Dependency free SVG trend line
│   ├── StatCard.jsx       Metric tile with a trend and optional sparkline
│   ├── ThemeCustomizer.jsx Live theme controls
│   └── UserAvatar.jsx     Initials avatar with a presence dot
├── config/
│   ├── appInfo.js         App name, version, links, env flags
│   └── seo.js             Search metadata for every route
├── context/              App wide state
│   ├── AuthContext.jsx    Session, sign in and out, lock, hasRole
│   ├── auth-context.js    Context object, roles, demo users
│   ├── useAuth.js         Hook
│   ├── ThemeModeContext.jsx ConfigProvider, tokens, CSS variables, direction
│   ├── theme-mode-context.js Context object, sidebar geometry, presets
│   └── useThemeMode.js    Hook
├── data/                 Mock fixtures. Delete once your API is live
├── hooks/                useAsync, useDebouncedValue
├── i18n/                 i18next setup and locale JSON
├── layout/               The application shell
│   ├── DashboardLayout.jsx Auth gate, error boundary, Suspense
│   ├── MainLayout.jsx      Responsive state and collapse persistence
│   ├── AuthLayout.jsx      Split screen for the auth pages
│   ├── LayoutHeader.jsx    Header, breadcrumb, search, create, toggles, account
│   ├── HeaderNotifications.jsx The bell and its notifications panel
│   ├── LayoutSidebar.jsx   Sider on desktop and tablet, Drawer on mobile
│   ├── LayoutMenu.jsx      Renders the tree and the collapsed flyouts
│   ├── LayoutLogo.jsx      Mark and wordmark, immobile during collapse
│   ├── LayoutUserCard.jsx  Account card and menu at the foot of the rail
│   ├── StatusLayout.jsx    Frame for the standalone 404 and maintenance pages
│   ├── LayoutFooter.jsx    Footer
│   └── navConfig.jsx       The navigation tree and everything derived from it
├── pages/                One folder per page. Apps keep their logic in a
│                         tested model file (chatModel.js, mailModel.js,
│                         kanbanModel.js) and their styles in a CSS file
│                         that ships with the page's own chunk
├── services/             The API boundary. Replace these with real calls
├── test/                 Vitest setup and render helpers
├── utils/format.js       Bytes, currency, relative time, CSV, file types
├── App.jsx               Routes, with every page lazily imported
├── main.jsx              Entry point and provider stack
└── index.css             Base styles, the sidebar, and shared page patterns
```

## Guides

### Adding a page

Five small steps:

**1.** Create `src/pages/reports/Reports.jsx`:

```jsx
import PageHeader from '@/components/PageHeader';
import { Card } from 'antd';

const Reports = () => (
  <>
    <PageHeader title="Reports" subtitle="Everything worth knowing" />
    <Card>Your content</Card>
  </>
);

export default Reports;
```

**2.** Add the lazy import and the route in `src/App.jsx`:

```jsx
const Reports = lazy(() => import('@/pages/reports/Reports'));
// ...
<Route path="reports" element={<Reports />} />;
```

**3.** Add it to a section in `src/layout/navConfig.jsx`, with an icon:

```jsx
{ to: '/dashboard/reports', labelKey: 'nav.items.reports', Icon: FileOutlined },
```

**4.** Add `"reports": "Reports"` under `nav.items` in **every** file in
`src/i18n/locales/`.

**5.** Optionally, add a title and description to `ROUTE_META` in
`src/config/seo.js`. Without one the page still gets a tab title from its nav
label.

The breadcrumb, the sidebar entry, and the command palette all pick it up
automatically.

To restrict it to a role, add `roles: ['admin']` to the nav entry and wrap the
route:

```jsx
<Route element={<RequireRole roles={[ROLES.ADMIN]} />}>
  <Route path="reports" element={<Reports />} />
</Route>
```

### Theming

Theming goes through Ant Design's `ConfigProvider`. There are no dark mode CSS
classes anywhere in this project.

Read or change the theme from any component:

```jsx
import { useThemeMode } from '@/context/useThemeMode';

const { mode, isDark, toggleMode, primaryColor, setPrimaryColor, direction } = useThemeMode();
```

To change the defaults, edit the `token` and `components` objects in
`src/context/ThemeModeContext.jsx`. To add a colour to the customizer, add one
row to `PRIMARY_PRESETS` in `src/context/theme-mode-context.js` and it appears as
a swatch.

For plain CSS, such as a hover state that an inline style cannot express, use
the `--vd-*` custom properties. `ThemeModeContext` writes them from the live
token, so they follow light, dark, and the customizer:

```css
.my-row:hover {
  background: var(--vd-fill-hover);
  border-color: var(--vd-primary-border);
}
```

The shell is three surfaces: the canvas the sidebar sits on, the rounded content
panel, and the cards on the panel. Their colours live in `SURFACES` in
`src/context/theme-mode-context.js` for light and dark, and are mirrored as
`--vd-canvas` and `--vd-panel` in `src/index.css`. The sidebar follows the
theme: its menu is transparent over the canvas, and the selected row is lifted
to card colour like a tab.

The brand device is the stage: a flat block in the primary colour with one
slanted edge, the angle of the strokes in the logo. It appears on the landing
page, the sign in showcase, and the profile cover, and follows the customizer.

Profile photos for the demo team live in `public/avatars` and are mapped by name
in `src/data/avatars.js`. Pass `src` to `UserAvatar` from your own user records
and delete the map.

For soft tinted chips, such as icon tiles and status pills, use the
`vd-tone--blue`, `green`, `amber`, `red`, `violet`, `cyan`, `pink`, and `gray`
classes. Each picks a readable background and text pair for the active mode.

### Authentication and roles

Sign in with any of these, and any password:

| Email                 | Role   | What they see                               |
| --------------------- | ------ | ------------------------------------------- |
| `admin@vitedash.dev`  | admin  | Everything, including Roles and Permissions |
| `editor@vitedash.dev` | editor | Everything except Roles and Permissions     |
| `viewer@vitedash.dev` | viewer | Same as editor in this demo                 |

Any other email signs in as a viewer, so the demo never dead ends on a typo.
The Profile page follows whoever is signed in.

To require sign in, set `VITE_REQUIRE_AUTH=true` in `.env`. Every `/dashboard`
route then redirects to `/signin`, and the page the visitor originally wanted is
remembered and restored afterwards.

Replace the fake implementation in `src/services/authService.js` with real
calls. The shapes it returns are what the rest of the app already expects:

```js
export const signIn = async ({ email, password }) => {
  const response = await apiClient.post('/auth/login', { email, password });
  return { user: response.user, token: response.token };
};
```

Two things to keep in mind. The role checks here run in the browser, so they
stop honest users from wandering into the wrong page but stop nobody with the
developer tools open. Enforce the same rules on your server. And a token in
localStorage is readable by any script on the page, so prefer an httpOnly cookie
in production. There is more detail in [SECURITY.md](SECURITY.md).

### Connecting a real API

Everything that touches data lives in `src/services/`. Each function returns
mock data after a short delay, in the same shape a real endpoint would.

```js
// src/services/catalogService.js, before
export const getProducts = async (params) => {
  await delay(500);
  return { items, total, page, pageSize };
};

// after
import { apiClient } from './apiClient';

export const getProducts = (params) => apiClient.get(`/products?${new URLSearchParams(params)}`);
```

Nothing in `src/pages/` changes, because the pages use the `useAsync` hook and
never know where the data came from:

```jsx
const load = useCallback(() => getProducts({ search, page }), [search, page]);
const { data, loading, error, refresh } = useAsync(load);
```

Wrap the function in `useCallback`. Without it a new function on every render
makes the hook refetch forever.

`src/services/apiClient.js` is a small `fetch` wrapper with a base URL, JSON
handling, an auth header, and failed responses turned into thrown errors. Set
`VITE_API_BASE_URL` in `.env` to point it somewhere.

The Products page is the one to copy for a list screen. It has search with
debouncing, a category filter, sorting, paging, an empty state, and a switch
that makes the request fail on purpose so you can see the error path.

The Chat page is the one to copy for anything real time. All of its state goes
through one reducer in `chatModel.js`, so a websocket only has to dispatch the
same `receive` action the demo's simulated replies use.

### SEO

The app is a single `index.html`, so without help every URL would share one
title and declare the home page as its canonical, which tells Google the other
pages are duplicates. ViteDash handles that in three places:

- **`src/config/seo.js`** holds a title and description for each route.
  `RouteMeta` reads it on every navigation and updates the title, description,
  canonical URL, Open Graph tags, and robots tag. Error pages, the lock screen,
  and unknown URLs get `noindex`.
- **`index.html`** carries the defaults that crawlers without JavaScript see:
  Open Graph and Twitter cards, JSON-LD structured data, and a `noscript`
  fallback with real copy.
- **`public/sitemap.xml` and `public/robots.txt`** list the public routes.

Before you deploy your own copy, set `VITE_SITE_URL` in `.env` and replace
`vitedash.msyb.dev` in `index.html`, `public/sitemap.xml`, and
`public/robots.txt` with your domain.

### The landing page

`/` renders a public landing page, `src/pages/landing/Landing.jsx`, so the root
URL has content a search engine can index. For an internal tool that should
open straight into the app, replace its route in `src/App.jsx` with:

```jsx
<Route path="/" element={<Navigate to="/dashboard/home" replace />} />
```

From inside the dashboard, the house icon in the header and the Back to website
entry in the account menu lead back to it. If you swap the route for the
redirect above, those links simply land on the dashboard home.

The page imports its own stylesheet, so deleting it removes its CSS too.

### Internationalisation and right to left

Three languages ship: English, Spanish, and Arabic. Switch with the globe icon
in the header, or from Settings.

Use a translation in any component:

```jsx
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
<h1>{t('page.products.title')}</h1>;
```

To add a language, copy `src/i18n/locales/en.json`, translate the values, then
import it in `src/i18n/index.js` and add a row to `LANGUAGES`:

```js
{ code: 'fr', label: 'Français', shortLabel: 'FR', dir: 'ltr' }
```

Setting `dir: 'rtl'` is all that right to left needs. It flows into Ant Design's
`ConfigProvider`, which mirrors every component, and onto `<html dir>`, which
flips the CSS logical properties the layout is written with. Text people type,
such as chat messages and email bodies, uses `dir="auto"`, so English inside the
Arabic layout still reads left to right.

The application shell, the auth pages, and every page title are translated. The
demo body copy stays in English, because translating placeholder content into
three languages would be a lot of noise for very little value. Use `t()` for
your own content as you replace it.

### Command palette

Press **Ctrl+K**, or **Cmd+K** on macOS. It searches every page in the
navigation tree, filtered by the current role, plus a few actions. Arrow keys
move, Enter opens, Escape closes.

New pages are indexed automatically. There is nothing to register.

### Environment variables

Copy `.env.example` to `.env`. Every variable exposed to the browser must start
with `VITE_`.

| Variable            | Default                | What it does                                |
| ------------------- | ---------------------- | ------------------------------------------- |
| `VITE_API_BASE_URL` | empty                  | Base URL for `apiClient`                    |
| `VITE_APP_VERSION`  | `package.json` version | Overrides the version in the footer         |
| `VITE_REQUIRE_AUTH` | `false`                | Set to `true` to gate every dashboard route |
| `VITE_SITE_URL`     | the current origin     | Production origin used for canonical URLs   |

Anything prefixed `VITE_` is compiled into the JavaScript bundle and is public.
Real secrets belong on your server, never here.

## Pages

| Page                  | Route                                 | Notes                                                         |
| --------------------- | ------------------------------------- | ------------------------------------------------------------- |
| Landing               | `/`                                   | Public landing page with a feature tour and FAQ               |
| Dashboard             | `/dashboard/home`                     | Sparkline KPIs, revenue chart, channels, orders, goals, tasks |
| Analytics             | `/dashboard/analytics`                | Traffic sources, device breakdown, funnel, top pages          |
| Charts                | `/dashboard/charts`                   | Recharts examples that follow the active theme                |
| Chat                  | `/dashboard/chat`                     | Channels, reactions, replies, attachments, details panel      |
| Mail                  | `/dashboard/mail`                     | Folders, labels, bulk actions, reading pane, compose          |
| Calendar              | `/dashboard/calendar`                 | Add and delete events, day agenda, next two weeks             |
| Kanban Board          | `/dashboard/kanban`                   | Drag and drop, priorities, assignees, work in progress limits |
| File Manager          | `/dashboard/files`                    | Storage meter, folders, list and grid views, uploads          |
| Users                 | `/dashboard/users`                    | Searchable, filterable user table                             |
| Roles and Permissions | `/dashboard/roles`                    | Permission matrix. Admin only                                 |
| Projects              | `/dashboard/tables`                   | Rich table with avatars, ratings, and progress                |
| Products              | `/dashboard/products`                 | Service layer, paging, filters, real error states             |
| Invoices              | `/dashboard/invoices`                 | Billing table with a detail drawer                            |
| Forms                 | `/dashboard/forms`                    | Basic, advanced fields, and a multi step wizard               |
| Pricing               | `/dashboard/pricing`                  | Plan cards, comparison table, selection modal                 |
| Help Center           | `/dashboard/faq`                      | Searchable FAQ with categories and a contact form             |
| Blank Page            | `/dashboard/blank`                    | Starting point for new pages                                  |
| Profile               | `/dashboard/profile`                  | Avatar upload, strength checklist, heatmap, projects          |
| Settings              | `/dashboard/settings`                 | General, appearance, security, notifications                  |
| Notifications         | `/dashboard/notifications`            | Notification centre with read and unread                      |
| Activity Log          | `/dashboard/activity`                 | Audit trail with filters and a timeline                       |
| Error Pages           | `/dashboard/errors/{400,403,404,500}` | Ready made error states                                       |
| Sign In               | `/signin`                             | With demo accounts                                            |
| Sign Up               | `/signup`                             | With validation and a confirm password rule                   |
| Forgot Password       | `/forgot-password`                    | With a success state                                          |
| Lock Screen           | `/lock`                               | Keeps the session, blocks the app                             |
| Maintenance           | `/maintenance`                        | Standalone page for planned downtime                          |

## Deployment

The build output in `dist/` is static files. Any host will serve it, as long as
unknown URLs fall back to `index.html`, which is what makes a refresh on
`/dashboard/products` work instead of 404ing.

**Vercel.** Import the repository. `vercel.json` already has the rewrite and the
cache headers.

**Netlify.** Import the repository. `netlify.toml` sets the build command, the
publish directory, the SPA redirect, and the headers.

**Docker.**

```bash
docker build -t vitedash .
docker run -p 8080:80 vitedash
```

A two stage build: Node compiles, then nginx serves. The final image is about
50 MB and contains none of your source code. The nginx config in `nginx.conf`
handles the SPA fallback, gzip, and caching.

**Anything else.** Run `npm run build` and upload `dist/`. Configure the host to
serve `index.html` for any path that is not a real file.

## Performance

Every page is its own chunk, and so is every page's stylesheet. Measured on the
4.0.0 build with Vite 8.4:

|                          | 4.0.0                                    |
| ------------------------ | ---------------------------------------- |
| First load, gzipped      | **337 kB**                               |
| First load, uncompressed | 1,047 kB in one entry chunk              |
| Chart library            | only on pages that draw charts           |
| Total JavaScript         | 2,643 kB across 99 chunks                |
| Before code splitting    | 1,620 kB in one file, in 2.1 and earlier |

Vite 8.4 emits everything the first paint needs as a single entry chunk, where
8.2 split the same code into 36 small files. The gzipped size barely moved,
which is the number worth watching.

There is a comment in `vite.config.js` explaining why there is no
`manualChunks` configuration. In short: grouping all of antd into one chunk
sounds right and raises the first load from 337 kB to 538 kB gzipped. Run
`npm run analyze` before adding one back.

## Accessibility

- Visible keyboard focus everywhere, including the sidebar, where antd's own
  ring targets a selector that never matches because the label is wrapped in a
  link
- Every icon only button is labelled
- Kanban works without a mouse: every card has a "Move to" menu
- Chat and Mail rows are real buttons, and the chat history is a live region
- Avatar colours are chosen to clear 4.5:1 against white, and a test checks it
- `aria-expanded` and `aria-controls` on the navigation toggle
- The command palette is a proper listbox with arrow key navigation
- `prefers-reduced-motion` honoured in both CSS and antd's `motion` token, since
  CSS alone cannot stop antd's JavaScript driven animations
- `eslint-plugin-jsx-a11y` runs as part of `npm run lint`, so the claims above
  are checked rather than asserted

## Testing

```bash
npm test
npm run test:coverage
```

119 tests across route matching, role filtering, the auth provider, the service
layer, `useAsync` race conditions, the chat reducer, mail filtering, Kanban
moves, the SEO table, the formatters, and the shared components, plus an end to
end pass through the Chat page. `src/test/setup.js` stubs the browser APIs jsdom
lacks, and `src/test/utils.jsx` exports `renderWithProviders` for anything that
needs the full provider stack.

## The 40px axis

The rail's geometry is built on one number: the horizontal centre of every icon,
identical whether the sidebar is 256px or 80px wide. Collapsing therefore clips
the labels away instead of re-laying out the menu.

Ant Design positions menu icons by two unrelated formulas:

```text
expanded  = itemMarginInline + inlineIndent + iconSize / 2
collapsed = collapsedWidth / 2
```

The constants in `src/context/theme-mode-context.js` are solved so both equal 40:

```text
8 + 24 + 8  ===  80 / 2  ===  40
```

Change any one of them and the icons will jump on collapse unless you re-solve
the identity. Two things to know if you do:

- `inlineIndent` is a Menu **prop**, not a theme token. rc-menu writes
  `padding-left` as an inline style attribute, which beats every class rule, so
  `itemPaddingInline` cannot move the expanded icon.
- Keep `collapsedIconSize >= iconSize`. Ant Design's collapsed rule overrides the
  icon's `font-size` but not its `min-width`, so a larger `iconSize` would widen
  the glyph box past what the centring calculation assumes.

There is a test in `src/context/theme-mode-context.test.js` that fails if the
identity is broken.

## Tech stack

| Technology                               | Version | Role              |
| ---------------------------------------- | ------- | ----------------- |
| [React](https://react.dev/)              | 19.3    | UI library        |
| [Vite](https://vite.dev/)                | 8.4     | Build tool        |
| [Ant Design](https://ant.design/)        | 6.7     | Component library |
| [React Router](https://reactrouter.com/) | 7.18    | Routing           |
| [Recharts](https://recharts.org/)        | 3.11    | Charts            |
| [i18next](https://www.i18next.com/)      | 27      | Translations      |
| [Vitest](https://vitest.dev/)            | 5.1     | Tests             |

## Contributing

Contributions are welcome, and small pull requests get merged fastest. Read
[CONTRIBUTING.md](CONTRIBUTING.md) first, and [RELEASING.md](RELEASING.md) if
you are cutting a version. Then:

1. Fork the project
2. Create your branch (`git checkout -b feature/thing`)
3. Make the change and run `npm run check`
4. Commit and push
5. Open a pull request

## License

MIT. Use it for personal projects, client work, and commercial products. See
[LICENSE](LICENSE).

## Author

Muhammad Sheharyar Butt

- GitHub: [@shehari007](https://github.com/shehari007)
- Email: [shehariyar@gmail.com](mailto:shehariyar@gmail.com)

## Acknowledgments

- [Ant Design](https://ant.design/) for the component library
- [Vite](https://vite.dev/) for the tooling
- [React](https://react.dev/) for the library everything is built on

<p align="center">
  Made with care by <a href="https://github.com/shehari007">Muhammad Sheharyar Butt</a>
</p>

<p align="center">
  If ViteDash saves you a week, a star helps other people find it.
</p>
