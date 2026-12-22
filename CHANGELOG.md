# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [4.0.0]

A full visual redesign. Every page, the app shell, the landing page, and the
auth screens were reworked into one calmer, more modern design system, and the
sidebar now puts every page one click away. Behaviour, routes, and services are
unchanged unless listed below.

### Breaking

- **`PageHeader` no longer renders a breadcrumb,** because the breadcrumb moved
  into the header bar. Its `breadcrumb` prop was removed; delete it where you
  pass it. `PageHeader` now renders an `h1`.
- **The default primary colour is Cobalt (`#3e63dd`)** instead of antd blue.
  Visitors with a saved colour keep it, and Blue is still a preset in the
  customizer. To keep the old default, set `primaryColor: '#1677ff'` in
  `DEFAULT_THEME` in `src/context/theme-mode-context.js`.
- **The sidebar follows the theme** instead of staying navy, and its pages are
  direct links rather than folded groups. If you added entries to
  `src/layout/navConfig.jsx`, move them from a group's `items` into a section's
  `items` and give each one an `Icon`.

### Changed

- **New design system.** Three surfaces (the canvas the sidebar sits on, a
  rounded content panel, and cards on the panel), hairline borders instead of
  heavy shadows, Inter with optical sizing for sharper headings, a refined
  status palette, and soft tinted chips through new `vd-tone--*` classes that
  read in both light and dark mode. The default primary colour is now Cobalt
  (`#3e63dd`); the old blue is still a preset.
- **Sidebar.** It follows the theme instead of staying navy, and every page is
  a direct link with its own icon. Only the auth and error page galleries fold
  into groups. Chat, Mail, and Notifications show unread counts, which become
  dots when the rail is collapsed. The account card at the foot opens the full
  account menu.
- **Header.** The breadcrumb moved into the header bar, next to a search field
  with a shortcut hint, a Create menu, icon toggles, and a notifications panel
  with mark all as read.
- **`PageHeader`** takes an optional `icon` for a tile beside the title.
- **`StatCard`, `ChartCard`, `EmptyState`, and `ErrorState`** were restyled.
  `EmptyState` gained `icon` and `tone` props.
- **Every dashboard page** was redesigned: consistent toolbars, sentence case
  status pills, proper icons, working row actions and exports where they were
  missing, and layouts checked at 1440, 1280, 820, and 390 pixels in both
  themes.
- **Landing page.** A new hero where the product rises out of a brand stage,
  a flat block in the primary colour with the slanted edge of the logo's
  strokes, with live cards floating on it. Numbered sections, a theming
  playground that restyles the page live, a developer section with a code
  sample, a directory of every page, a mobile menu, and screenshots that follow
  the visitor's theme. The FAQ is also published as `FAQPage` structured data.
- **No decorative grids or dot patterns.** The same brand stage is used on the
  sign in showcase, the profile cover, the Help Center hero, and the social
  cards (`public/og-image.png` and `docs/social-preview.png`).
- **Profile photos.** The demo team has real photos, bundled in
  `public/avatars` (Unsplash License, see `CREDITS.md` there) so no visitor's
  browser contacts a third party. `UserAvatar` picks them up by name through
  `src/data/avatars.js` and falls back to initials for everyone else. The demo
  administrator is now Muhammad Sheharyar Butt, with his GitHub photo, and the
  dashboard greets him by `firstName`.
- **Chat.** Group conversations show their members' photos, and an Online now
  row opens a direct message with one tap.
- **Auth pages, 404, and maintenance** have a new layout. Sign in offers one
  click demo accounts and sign up shows password strength.
- **Avatars** use a new palette and a better hash, so the demo team no longer
  shares one colour.
- **First load is 337 kB gzipped,** down from 346 kB. The header and footer no
  longer use antd's `Switch` and `Tag`, so neither ships before first paint.
- **Landing screenshots** are now `public/screens/<name>-light.jpg` and
  `<name>-dark.jpg`, and `docs/screenshots/capture.mjs` writes both.

### Fixed

- With the operating system's reduce motion setting on, dropdowns and popovers
  opened off screen. The reduced motion rule no longer squeezes the animations
  that position them.
- Chat day separators stacked on top of each other while scrolling.
- Notifications marked as read stayed in the Unread filter.
- Inter's tabular figures were applied to every table cell, which widened the
  hyphens in IDs and file names. Numeric cells opt in with `vd-num` instead.
- In Arabic, untranslated English sentences showed their full stop or question
  mark at the start ("?Forgot your password"). Text elements now take their
  direction from their own first letter while keeping the right to left
  alignment.
- A session saved in the browser kept a demo account's old details after the
  account changed; it now picks up the current record.

## [3.0.0]

The release that turns the template's demo pages into working apps. Chat, Mail,
Kanban, Calendar, a File Manager, and the Profile page all run on real local
state now, so every button does something. The dashboard home was rebuilt, the
root URL became a proper landing page, and every route got its own search
metadata.

### Breaking

- **Node 22.22 or newer, or Node 24.15 or newer, is now required.** Vitest 5,
  jsdom 31, and i18next 27 all dropped Node 20, which reached end of life in
  April 2026. `.nvmrc`, the Dockerfile, and the Netlify config now use Node 24.
- **`/` is a public landing page instead of a redirect to the dashboard.** It
  gives search engines real content at the root URL. For an internal tool that
  should open straight into the app, the one line to restore the redirect is in
  a comment in `src/App.jsx`.
- **The sidebar has a new Apps group** holding Chat, Mail, Calendar, Kanban, and
  File Manager. Notifications and Activity Log moved under Account. Any bookmark
  still works, only the menu position changed.

### Added

- **Mail.** A three pane email client with folders, labels, stars, search, bulk
  select, archive, spam, trash with a permanent delete, a reading pane, and a
  compose dialog that validates recipients and supports reply and forward.
- **File Manager.** A storage meter by file type, folders, starred files, list
  and grid views, rename, share link, star, and delete. Uploads are read in the
  browser, listed with their real name and size, and can be downloaded again.
  Nothing leaves the machine.
- **Landing page** at `/`, with the feature tour, a live app switcher, a link to
  every demo page, the tech stack, and an FAQ. It follows the light and dark
  theme like the rest of the app.
- **Per route SEO.** A `RouteMeta` component sets the title, description,
  canonical URL, and robots tag on every navigation from one table in
  `src/config/seo.js`. Error pages, the lock screen, and unknown URLs are marked
  noindex so they are not filed as soft 404s.
- **Structured data, a full sitemap, and richer social tags.** `index.html`
  carries JSON-LD for the site and the software, Open Graph image dimensions and
  alt text, and a `noscript` fallback with real content. The sitemap lists all
  25 public routes.
- **A GitHub social preview image** at `docs/social-preview.png`, 1280 by 640,
  generated by the screenshot script alongside the Open Graph card.
- **Shared building blocks:** `UserAvatar` for initials avatars with a presence
  dot, `Sparkline` for a dependency free trend line, and `src/utils/format.js`
  for bytes, currency, relative time, CSV export, and file types.
- **Token driven CSS variables.** `ThemeModeContext` now mirrors the antd
  tokens onto `<html>` as `--vd-*` custom properties, so hover and focus states
  in plain CSS follow light, dark, and the customizer.
- **Quick Actions** in the header gained Compose email, New message, and Upload
  a file.
- **A way back to the website.** A house icon in the header, and a Back to
  website entry in the account menu for phones, lead from the dashboard to the
  landing page. With the landing route swapped for a redirect, they land on the
  dashboard home instead.
- **65 new tests**, 116 in total, covering the chat reducer, mail filtering,
  Kanban moves, the SEO table, the formatters, the sparkline, the dashboard
  service, and the Chat page end to end. One of them checks that every avatar
  colour clears 4.5:1 contrast against white text.

### Changed

- **The dashboard home was rebuilt.** KPI tiles with sparklines and a period
  switcher (7 days, 30 days, 12 months), a revenue and expenses chart, sales by
  channel, recent orders with customer avatars, monthly goals, top products,
  recent activity, and a working task list. Export downloads the orders as CSV.
  Data comes through a new `dashboardService`, so it has real loading and error
  states, and dates are generated relative to today so the demo never looks
  stale.
- **Chat was rebuilt as a real client.** Direct messages and group channels,
  pinned and muted conversations, search across names and message text, unread
  filters, day separators, grouped message runs, reactions, replies with
  quotes, edit and delete, a typing indicator, read receipts, emoji, file and
  image attachments, and a details panel with members, shared files, and
  settings. All state lives in one tested reducer in `chatModel.js`.
- **Profile was rebuilt** around the signed in user: avatar upload with type and
  size checks, a profile strength checklist, a six month contribution heatmap,
  projects with filters, connections you can follow, badges, and an edit form
  that updates the page when saved.
- **Kanban has real drag and drop**, built on the native HTML API with no
  library, with a "Move to" menu on every card for keyboard and touch users.
  Cards gained priorities, assignees, due dates, checklists, and comments, and
  columns show work in progress limits. Tasks can be created, edited, filtered,
  and deleted.
- **Calendar** can add and delete events, shows the selected day's agenda and
  the next two weeks, and seeds its events relative to today.
- **Every dashboard page now uses `PageHeader`,** so breadcrumbs and spacing are
  consistent. Pricing and Help Center keep their centred marketing headers on
  purpose.
- **Avatars no longer load from a third party service.** Chat used to fetch
  photos from an external avatar site, which sent each visitor's IP address
  elsewhere and broke offline development. Initials avatars are generated
  locally instead.
- **Page specific CSS is code split.** Each new page imports its own stylesheet,
  so Vite ships it with that page's chunk rather than in the first load.
- Dependencies updated to the latest releases: React 19.3, Ant Design 6.7,
  React Router 7.18.7, Recharts 3.11, i18next 27, react-i18next 18, Vite 8.4,
  Vitest 5, jsdom 31, `@testing-library/jest-dom` 8, and patch updates across
  the rest. `npm audit` reports no vulnerabilities.
- **First load is 346 kB gzipped**, up from 336 kB. Most of the difference is
  the per route SEO table and new translation strings, which every page needs.
  Vite 8.4 now emits the first paint as a single entry chunk rather than 36
  small files, so `chunkSizeWarningLimit` was raised to 1100 kB with a comment
  explaining why.
- The `manualChunks` comparison in `vite.config.js` was re-measured on Vite 8.4:
  grouping all of antd into one chunk costs 538 kB on first load against 346 kB
  when the bundler decides.

### Fixed

- The header overlapped itself between roughly 992px and 1200px wide, with the
  search box running under the Quick Actions button. The search box now narrows,
  and the longer labels drop out as space runs short.
- The icon only Quick Actions button had no accessible name on smaller screens.
- The outline buttons on the landing page's navy sections, Star on GitHub and
  View the source, were invisible in dark mode. antd draws ghost buttons in the
  container background colour, which is near black in dark mode, so those
  sections now pin the ghost colours through a nested `ConfigProvider`.
- Deprecated antd props were replaced: `Alert message` with `title`, `Statistic
valueStyle` with `styles.content`, and `Tag bordered={false}` with
  `variant="filled"`.
- English text inside the Arabic layout showed punctuation on the wrong side.
  User written text now uses `dir="auto"`, so each message picks its own
  direction.
- A few comments still pointed at `src/routes.jsx`, a file that no longer exists.

### Known issues

- ESLint 10 still cannot be adopted. `eslint-plugin-react` and
  `eslint-plugin-jsx-a11y` both declare peer ranges that stop at ESLint 9, so
  the project stays on ESLint 9.39, the last 9.x release, until they catch up.
- antd 6.6 deprecated the `List` component in favour of `Listy`, which is a
  virtual list with a different API. The new pages do not use `List`. A few
  older pages still do, and only log a deprecation warning in development.

## [2.2.0]

The release that turns the template from a good looking set of pages into a
starting point you can actually build on. Two real bugs fixed, the bundle cut
roughly in half on first load, and the pieces every admin app ends up needing:
roles, a data layer, charts, tests, and a second and third language.

### Fixed

- **`@ant-design/icons` was never declared as a dependency.** It is imported in
  22 files and only resolved because npm hoists antd's transitive copy. Anyone
  installing with pnpm or Yarn PnP got `Cannot find module '@ant-design/icons'`
  and could not run the template at all. It is now a direct dependency.
- **The production build was a single 1.62 MB JavaScript file.** Opening the
  sign in screen downloaded the Kanban board, every chart, and all 25 pages
  first. Routes are lazy now and the first load is 1.00 MB across 13 files,
  which is 324 kB gzipped.
- Signing in did a `window.location.replace`, throwing away the React app and
  reloading the whole page. It navigates through the router now.
- `npm audit` advisories in `brace-expansion` and `postcss` resolved.
- The header search box was decorative and did nothing when typed into.
- Fullscreen state was tracked on click, so leaving fullscreen with the Escape
  key left the button showing the wrong icon.
- `.env` was committed to the repository, which teaches a habit that leaks a
  real key sooner or later. It is now ignored, with `.env.example` in its place.

### Added

- **Route level code splitting.** Every page is a `lazy()` import with Suspense
  boundaries inside the shell, so the sidebar and header stay on screen while a
  page loads.
- **Error boundaries.** One around the whole app and one inside the dashboard
  shell keyed on the pathname, so a page that throws no longer blanks the
  browser, and navigating away recovers without a reload.
- **Real authentication flow.** `AuthProvider` with sign in, sign up, sign out,
  a lock screen, session persistence, and a deep link that survives the detour
  through the sign in page.
- **Roles and permissions.** `RequireRole` guards routes, the sidebar hides what
  the current role cannot open, and a new Roles page shows the permission matrix.
  Try `editor@vitedash.dev` to watch a page disappear.
- **A data layer.** `src/services/` holds mock async services shaped like a real
  API, `src/data/` holds the fixtures, and the `useAsync` hook gives every page
  loading, error, and empty states. The Products page has a switch that makes a
  request fail on purpose so the error path is visible.
- **Charts.** Recharts with a `useChartTheme` hook and a custom tooltip, so
  every chart follows the active theme and the chosen primary colour instead of
  rendering white text on a white tooltip in dark mode.
- **Internationalisation and right to left.** English, Spanish, and Arabic, with
  a language switcher, antd locale packages, dayjs locales, and the whole layout
  mirroring for Arabic.
- **Theme customizer.** A drawer for the primary colour, corner radius, density,
  light or dark, and language. Everything persists to localStorage and applies
  instantly through `ConfigProvider`.
- **Command palette.** Ctrl+K or Cmd+K searches every page in the navigation
  tree, filtered by role, plus a few actions. Arrow keys and Enter work.
- **Seven new pages:** Charts, Products, Roles and Permissions, Notifications,
  Activity Log, Lock Screen, and Maintenance.
- **Shared components:** `PageHeader` with an automatic breadcrumb, `StatCard`,
  `EmptyState`, `ErrorState`, `PageLoader`, `ErrorBoundary`, `RequireRole`,
  `ChartCard`, and `CommandPalette`.
- **Tests.** Vitest and Testing Library with 51 tests covering route matching,
  role filtering, the auth provider, the service layer, `useAsync` race
  conditions, and the shared components.
- **`@/` path alias** for imports, configured in Vite and `jsconfig.json`.
- **Prettier, `eslint-plugin-jsx-a11y`, EditorConfig, `.nvmrc`,** and an
  `engines` field. `npm run check` runs lint, format, and tests together.
- **Bundle analysis** with `npm run analyze`.
- **Deployment configs** for Netlify and Docker with nginx, alongside the
  existing Vercel config, all with SPA fallback and cache headers.
- **SEO and PWA basics:** meta description, Open Graph and Twitter cards, a web
  manifest, `robots.txt`, `sitemap.xml`, and a loading splash so the first paint
  is not a blank white page.
- **Community files:** contributing guide, code of conduct, security policy,
  issue templates, and a pull request template.
- **A `pre-push` git hook** that runs `npm run check` before anything reaches
  the remote. It is a plain hook with no dependency behind it: `npm install`
  points git at `.githooks/` through the `prepare` script.
- **`RELEASING.md`**, a checklist covering the version bump, the hardcoded
  README badges, regenerating the screenshots, tagging, and publishing.
- **`public/og-image.png`**, generated by the screenshot script from the dark
  mode capture taken in the same run, so the social card can never advertise a
  version of the app that no longer exists.
- **Dependabot config** on a monthly grouped schedule, and a `FUNDING.yml`.

### Changed

- `.gitattributes` now pins shell scripts, YAML, and the Dockerfile to LF
  endings. A hook checked out with CRLF on Windows fails on macOS and Linux
  with `bad interpreter: /bin/sh^M`, which is a confusing way to find out.
- **Inter is self hosted** through `@fontsource-variable/inter` instead of being
  fetched from Google Fonts, which unblocks the first paint, keeps development
  working offline, and stops sending visitor IP addresses to a third party.
- **`navConfig.jsx` was rebuilt.** It now holds structure only, with translation
  keys and optional roles, and derives the menu, the breadcrumb trail, and the
  command palette index from one tree.
- The app version comes from `package.json` at build time through Vite's
  `define`, rather than importing the whole file into the bundle.
- `src/Utils/Auth/` and `src/ProtectedRoute.jsx` are gone. Their jobs now belong
  to `src/services/authService.js`, `src/context/AuthContext.jsx`, and
  `src/layout/DashboardLayout.jsx`.
- The Settings page's Appearance tab now controls the real theme tokens instead
  of showing a switch that did nothing.
- The layout uses logical CSS properties throughout so right to left works
  without a second stylesheet.
- The empty `src/App.css` was deleted.

## [2.1.0]

A focused rebuild of the sidebar around a single geometric constraint, plus the
correctness and accessibility fixes that surfaced along the way.

### Fixed

- Icons sit on one 40px axis in both states, so collapsing no longer shifts them
  13px sideways
- The logo and account avatar are geometrically immobile during collapse instead
  of sliding right, then left
- The whole collapse gesture runs on one curve and one duration. Menu padding
  previously animated over 0.4s against the rail's 0.2s, which read as overshoot
- Collapsed hover flyouts are titled panels painted with `Menu.darkPopupBg`, so
  they match the rail instead of Ant Design's stock navy
- Logout stays reachable on the 80px rail, and section labels become hairline
  rules rather than clipped words
- Collapsing and re-expanding no longer wipes the open group
- `.ant-drawer-body { padding: 0 !important }` was global and stripped padding
  from the Invoices and Chat drawers. It is now scoped to the sidebar
- Route matching uses full path prefixes, so `/dashboard`, trailing slashes, and
  nested error routes all resolve correctly
- The selected menu item met contrast at only 1.8:1. The pill is now tinted
  rather than solid
- Keyboard focus is visible throughout, icon only buttons are labelled, and
  `prefers-reduced-motion` is honoured in both CSS and Ant Design's motion token

### Changed

- Tablets between 768px and 991px get a persistent icon rail that overlays on
  demand, rather than dropping straight to a modal drawer
- The mobile drawer no longer re-opens by itself after crossing a breakpoint
- Viewport heights use `dvh`, so the footer is no longer trapped under mobile
  browser chrome
- The collapse state persists across reloads, and the scroll position resets on
  navigation
- Sidebar widths are defined once in `theme-mode-context.js` instead of as three
  unsynchronised numbers

## [2.0.0]

- New pages, user interface improvements, and more components
- Upgraded to React 19, Vite 8, and Ant Design 6

[4.0.0]: https://github.com/shehari007/vitedash-vite-antd-dashboard-template/releases/tag/v4.0.0
[3.0.0]: https://github.com/shehari007/vitedash-vite-antd-dashboard-template/releases/tag/v3.0.0
[2.2.0]: https://github.com/shehari007/vitedash-vite-antd-dashboard-template/releases/tag/v2.2.0
[2.1.0]: https://github.com/shehari007/vitedash-vite-antd-dashboard-template/releases/tag/v2.1.0
[2.0.0]: https://github.com/shehari007/vitedash-vite-antd-dashboard-template/releases/tag/v2.0.0
