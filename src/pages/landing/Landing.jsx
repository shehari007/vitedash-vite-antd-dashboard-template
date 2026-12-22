import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  App,
  Avatar,
  Button,
  Collapse,
  Drawer,
  Input,
  Progress,
  Segmented,
  Switch,
  Tag,
  Tooltip,
} from 'antd';
import {
  ApiOutlined,
  AppstoreOutlined,
  ArrowRightOutlined,
  ArrowUpOutlined,
  BgColorsOutlined,
  BugOutlined,
  CalendarOutlined,
  CheckOutlined,
  CodeOutlined,
  CopyOutlined,
  ExperimentOutlined,
  FileProtectOutlined,
  FolderOutlined,
  FormOutlined,
  GithubOutlined,
  GlobalOutlined,
  KeyOutlined,
  LineChartOutlined,
  MailOutlined,
  MenuOutlined,
  MessageOutlined,
  MoonOutlined,
  ProjectOutlined,
  RocketOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  ShoppingOutlined,
  SunOutlined,
  TeamOutlined,
  ThunderboltOutlined,
  UserOutlined,
} from '@ant-design/icons';
import logoIcon from '@/assets/logo/logo-icon.png';
import Sparkline from '@/components/Sparkline';
import { APP_LINKS, APP_NAME, APP_VERSION } from '@/config/appInfo';
import { useThemeMode } from '@/context/useThemeMode';
import { PRIMARY_PRESETS, RADIUS_PRESETS } from '@/context/theme-mode-context';
import './landing.css';

/* ---------------------------------------------------------------------------
 * The public landing page at "/".
 *
 * It exists for two audiences. People evaluating the template get a quick
 * tour with a link into every demo page. Search engines get a page of real,
 * crawlable copy at the root URL instead of a redirect, plus internal links to
 * every route, which is what lets the demo pages themselves be found.
 *
 * The page follows the app theme, so the screenshots, the theming playground,
 * and the demo all agree. The numbers below are measured, not aspirational.
 * Update them with the README badges when you cut a release (see RELEASING.md).
 * ------------------------------------------------------------------------- */
const FACTS = [
  { value: '28', label: 'Ready made pages' },
  { value: '337 kB', label: 'First load, gzipped' },
  { value: '3', label: 'Languages, RTL included' },
  { value: '119', label: 'Tests in the suite' },
];

/** The trend line on the floating revenue card in the hero. */
const SPARK = [12, 15, 13, 18, 17, 22, 20, 26, 24, 29, 27, 33, 31, 38];

const INSTALL = 'npx degit shehari007/vitedash-vite-antd-dashboard-template my-dashboard';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#apps', label: 'Apps' },
  { href: '#theming', label: 'Theming' },
  { href: '#pages', label: 'Pages' },
  { href: '#faq', label: 'FAQ' },
];

const STACK = [
  ['React', '19', 'UI library'],
  ['Vite', '8', 'Build tool and dev server'],
  ['Ant Design', '6', 'Components and theming'],
  ['React Router', '7', 'Routing, lazy loaded pages'],
  ['Recharts', '3', 'Charts that follow the theme'],
  ['i18next', '27', 'Translations and right to left'],
  ['Vitest', '5', 'Unit and component tests'],
];

const FEATURES = [
  {
    icon: <ThunderboltOutlined />,
    title: 'Fast by default',
    text: 'Every route is code split, so the sign in screen does not download the Kanban board. The chart library loads only on pages that draw charts.',
  },
  {
    icon: <SafetyCertificateOutlined />,
    title: 'Roles and permissions',
    text: 'Route guards, a sidebar that hides what a role cannot open, and a permission matrix that shows how the pieces fit together.',
  },
  {
    icon: <ApiOutlined />,
    title: 'A data layer, not just pages',
    text: 'Mock services shaped like a real API, with loading, empty, and error states on every screen. Swapping in fetch changes one file.',
  },
  {
    icon: <BgColorsOutlined />,
    title: 'Light, dark, and your brand',
    text: 'Themed through Ant Design tokens rather than CSS overrides. Pick a primary colour, radius, and density, and everything follows.',
  },
  {
    icon: <GlobalOutlined />,
    title: 'Three languages, right to left',
    text: 'English, Spanish, and Arabic out of the box. Arabic mirrors the whole layout, sidebar and charts included.',
  },
  {
    icon: <ExperimentOutlined />,
    title: 'Tested and linted',
    text: 'Vitest and Testing Library, ESLint with accessibility rules, and Prettier. One command runs all three before you push.',
  },
];

const APPS = {
  chat: {
    title: 'Chat',
    icon: <MessageOutlined />,
    to: '/dashboard/chat',
    image: 'chat',
    lead: 'Direct messages and group channels with the details that make chat feel real.',
    points: [
      'Reactions, replies, edit, and delete',
      'Typing indicator and read receipts',
      'Real file attachments with image previews',
      'Contact details panel and pinned threads',
    ],
  },
  mail: {
    title: 'Mail',
    icon: <MailOutlined />,
    to: '/dashboard/mail',
    image: 'mail',
    lead: 'A three pane inbox with folders, labels, and a reading pane that keeps your place.',
    points: [
      'Folders, labels, stars, and search',
      'Bulk select, archive, spam, and trash',
      'Reply and forward from the reading pane',
      'Compose with validated recipients',
    ],
  },
  kanban: {
    title: 'Kanban',
    icon: <ProjectOutlined />,
    to: '/dashboard/kanban',
    image: 'kanban',
    lead: 'A board that works with a mouse, a finger, or a keyboard, with no drag and drop library.',
    points: [
      'Native drag and drop between columns',
      'Keyboard friendly "Move to" menu',
      'Priorities, assignees, and due dates',
      'Work in progress limits per column',
    ],
  },
  files: {
    title: 'File manager',
    icon: <FolderOutlined />,
    to: '/dashboard/files',
    image: 'files',
    lead: 'Folders, uploads, and a storage meter, all running in the browser with no backend.',
    points: [
      'Storage meter by file type',
      'Folders, list and grid views',
      'Uploads that stay in the browser',
      'Rename, star, share, and delete',
    ],
  },
};

const PAGE_GROUPS = [
  {
    title: 'Dashboards',
    icon: <LineChartOutlined />,
    links: [
      ['Dashboard', '/dashboard/home'],
      ['Analytics', '/dashboard/analytics'],
      ['Charts', '/dashboard/charts'],
    ],
  },
  {
    title: 'Apps',
    icon: <AppstoreOutlined />,
    links: [
      ['Chat', '/dashboard/chat'],
      ['Mail', '/dashboard/mail'],
      ['Calendar', '/dashboard/calendar'],
      ['Kanban board', '/dashboard/kanban'],
      ['File manager', '/dashboard/files'],
    ],
  },
  {
    title: 'Management',
    icon: <TeamOutlined />,
    links: [
      ['Users', '/dashboard/users'],
      ['Roles and permissions', '/dashboard/roles'],
      ['Projects table', '/dashboard/tables'],
      ['Products', '/dashboard/products'],
      ['Invoices', '/dashboard/invoices'],
    ],
  },
  {
    title: 'Account',
    icon: <UserOutlined />,
    links: [
      ['Profile', '/dashboard/profile'],
      ['Settings', '/dashboard/settings'],
      ['Notifications', '/dashboard/notifications'],
      ['Activity log', '/dashboard/activity'],
    ],
  },
  {
    title: 'Templates',
    icon: <FormOutlined />,
    links: [
      ['Forms and wizard', '/dashboard/forms'],
      ['Pricing', '/dashboard/pricing'],
      ['Help center', '/dashboard/faq'],
      ['Blank page', '/dashboard/blank'],
    ],
  },
  {
    title: 'Auth and errors',
    icon: <KeyOutlined />,
    links: [
      ['Sign in', '/signin'],
      ['Sign up', '/signup'],
      ['Forgot password', '/forgot-password'],
      ['Error pages', '/dashboard/errors/404'],
    ],
  },
];

const DX_POINTS = [
  { icon: <CodeOutlined />, text: 'Plain JavaScript and JSX, no state library, no build magic' },
  { icon: <ApiOutlined />, text: 'Services return API shaped data, so fetch drops straight in' },
  { icon: <BugOutlined />, text: 'ESLint with jsx-a11y, Prettier, and Vitest in one command' },
  { icon: <RocketOutlined />, text: 'Vercel, Netlify, and Docker with nginx configs included' },
];

const FAQ = [
  {
    q: 'Is ViteDash really free?',
    a: 'Yes. It is MIT licensed, so you can use it for personal and commercial projects, client work, and internal tools without paying or asking.',
  },
  {
    q: 'Does it use TypeScript?',
    a: 'No, and that is deliberate. It is plain JavaScript and JSX with JSDoc where it helps, so anyone who knows React can read every file. Adding TypeScript later is straightforward because Vite supports it out of the box.',
  },
  {
    q: 'How do I connect my own API?',
    a: 'Everything that touches data lives in src/services. Each function returns mock data shaped like a real response, so you replace the body with a fetch call and the pages keep working unchanged.',
  },
  {
    q: 'Can I turn off the public demo mode and require sign in?',
    a: 'Set VITE_REQUIRE_AUTH=true in your .env file. Every dashboard route then redirects to the sign in page and returns the visitor to where they were going afterwards.',
  },
  {
    q: 'Where can I deploy it?',
    a: 'Anywhere that serves static files. Configs for Vercel, Netlify, and Docker with nginx are included, each with the single page app fallback already set up.',
  },
  {
    q: 'How does it compare to paid admin templates?',
    a: 'It covers the same ground: dashboards, apps like chat and mail, tables, forms, auth pages, and theming. The difference is that every line is open, documented, and tested, so you are not reverse engineering someone else’s build.',
  },
];

/* The code sample, tokenised by hand so it needs no highlighter library.
 * Each line is a list of [className, text] pairs; an empty class is plain. */
const CODE_LINES = [
  [['c', '// Before: a mock array, filtered and paged locally']],
  [
    ['k', 'export const '],
    ['f', 'getProducts'],
    ['', ' = '],
    ['k', 'async'],
    ['', ' (params) => {'],
  ],
  [
    ['', '  '],
    ['k', 'await '],
    ['f', 'delay'],
    ['', '('],
    ['n', '500'],
    ['', ');'],
  ],
  [['c', '  // filter, sort, and page PRODUCTS']],
  [
    ['', '  '],
    ['k', 'return'],
    ['', ' { items, total };'],
  ],
  [['', '};']],
  [],
  [['c', '// After: your API, same shape, pages unchanged']],
  [
    ['k', 'export const '],
    ['f', 'getProducts'],
    ['', ' = (params) =>'],
  ],
  [
    ['', '  apiClient.'],
    ['f', 'get'],
    ['', '('],
    ['s', '`/products?${'],
    ['k', 'new '],
    ['f', 'URLSearchParams'],
    ['', '(params)'],
    ['s', '}`'],
    ['', ');'],
  ],
];

/* FAQPage structured data, so the questions can show as rich results. Built
 * from the same array the accordion renders, so the two never disagree. */
const FAQ_SCHEMA = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
});

/** The browser frame around every screenshot. Decorative chrome only. */
const Shot = ({ src, alt, priority = false, className = '' }) => (
  <figure className={`lp-shot ${className}`}>
    <div className="lp-shot__bar" aria-hidden="true">
      <span />
      <span />
      <span />
      <i>vitedash.msyb.dev</i>
    </div>
    <img
      src={src}
      width={1440}
      height={900}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
    />
  </figure>
);

const SectionHead = ({ id, index, kicker, title, sub }) => (
  <div className="lp-head">
    <p className="lp-kicker">
      {index && <span className="lp-kicker__num">{index}</span>}
      {kicker}
    </p>
    <h2 id={id}>{title}</h2>
    {sub && <p className="lp-sub">{sub}</p>}
  </div>
);

const Landing = () => {
  const { message } = App.useApp();
  const { isDark, toggleMode, primaryColor, setPrimaryColor, borderRadius, setBorderRadius } =
    useThemeMode();
  const [app, setApp] = useState('chat');
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const current = APPS[app];
  const variant = isDark ? '-dark' : '-light';

  // The bar gains a surface and a hairline once the page moves under it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL);
      setCopied(true);
      message.success('Command copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      message.error('Clipboard access was blocked by the browser');
    }
  };

  const install = (
    <div className="lp-install">
      <span className="lp-install__prompt" aria-hidden="true">
        $
      </span>
      <code>{INSTALL}</code>
      <Tooltip title={copied ? 'Copied' : 'Copy command'}>
        <Button
          type="text"
          size="small"
          icon={copied ? <CheckOutlined /> : <CopyOutlined />}
          onClick={copyInstall}
          aria-label="Copy install command"
        />
      </Tooltip>
    </div>
  );

  return (
    <div className="lp">
      <a className="lp-skip" href="#main">
        Skip to content
      </a>
      <script type="application/ld+json">{FAQ_SCHEMA}</script>

      <header className={`lp-nav${scrolled ? ' lp-nav--scrolled' : ''}`}>
        <div className="lp-wrap lp-nav__inner">
          <Link to="/" className="lp-brand" aria-label={`${APP_NAME} home`}>
            <img src={logoIcon} alt="" width={28} height={28} />
            <span>
              <b>Vite</b>
              <i>Dash</i>
            </span>
          </Link>
          <nav aria-label="Landing page" className="lp-nav__links">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="lp-nav__actions">
            <Tooltip title={isDark ? 'Light mode' : 'Dark mode'}>
              <Button
                type="text"
                className="lp-icon-btn"
                icon={isDark ? <SunOutlined /> : <MoonOutlined />}
                onClick={toggleMode}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              />
            </Tooltip>
            <Button
              type="text"
              href={APP_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              icon={<GithubOutlined />}
              className="lp-nav__github"
            >
              GitHub
            </Button>
            <Link to="/dashboard/home" className="lp-nav__demo">
              <Button type="primary">Live demo</Button>
            </Link>
            <Button
              type="text"
              className="lp-icon-btn lp-nav__menu"
              icon={<MenuOutlined />}
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
            />
          </div>
        </div>
      </header>

      <Drawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        placement="right"
        size={300}
        title={APP_NAME}
        rootClassName="lp-drawer"
      >
        <nav aria-label="Landing page, mobile" className="lp-drawer__links">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
              <ArrowRightOutlined />
            </a>
          ))}
        </nav>
        <div className="lp-drawer__actions">
          <Link to="/dashboard/home">
            <Button type="primary" block size="large">
              Open the live demo
            </Button>
          </Link>
          <Button
            block
            size="large"
            href={APP_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            icon={<GithubOutlined />}
          >
            View on GitHub
          </Button>
        </div>
      </Drawer>

      <main id="main">
        {/* ------------------------------------------------------------ Hero */}
        <section className="lp-hero" aria-labelledby="lp-title">
          <div className="lp-wrap">
            <a
              className="lp-pill"
              href={`${APP_LINKS.github}/blob/main/CHANGELOG.md`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="lp-pill__tag">v{APP_VERSION}</span>
              React 19, Vite 8 and Ant Design 6
              <ArrowRightOutlined />
            </a>

            <div className="lp-hero__split">
              <h1 id="lp-title">
                Free React admin dashboard template,{' '}
                <span className="lp-hero__muted">built with Vite and Ant&nbsp;Design.</span>
              </h1>
              <div className="lp-hero__aside">
                <p className="lp-lead">
                  ViteDash gives you 28 production ready pages, chat and mail apps, a real data
                  layer, roles and permissions, dark mode, and right to left support. Clone it, swap
                  the mock services for your API, and ship.
                </p>
                <div className="lp-cta">
                  <Link to="/dashboard/home">
                    <Button type="primary" size="large" icon={<AppstoreOutlined />}>
                      Open the live demo
                    </Button>
                  </Link>
                  <Button
                    size="large"
                    href={APP_LINKS.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    icon={<GithubOutlined />}
                  >
                    Star on GitHub
                  </Button>
                </div>
                <p className="lp-hero__meta">
                  <FileProtectOutlined aria-hidden="true" /> MIT licensed
                  <span aria-hidden="true">·</span> No sign up
                  <span aria-hidden="true">·</span> No paid tier
                </p>
              </div>
            </div>

            {/* The stage: a flat brand block with the slanted edge of the logo's
                strokes. The product rises out of it, and the two cards floating
                on it are real markup, not part of the picture. */}
            <div className="lp-stage">
              <Shot
                priority
                className="lp-stage__shot"
                src={`/screens/dashboard${variant}.jpg`}
                alt="The ViteDash React admin dashboard with KPI cards, a revenue chart, sales by channel, and recent orders"
              />
              <div className="lp-float lp-float--kpi" aria-hidden="true">
                <span className="lp-float__label">Revenue, last 30 days</span>
                <span className="lp-float__row">
                  <strong>$235,408</strong>
                  <span className="lp-float__trend vd-tone--green">
                    <ArrowUpOutlined /> 18.2%
                  </span>
                </span>
                <Sparkline data={SPARK} color={primaryColor} width={190} height={40} />
              </div>
              <div className="lp-float lp-float--toast" aria-hidden="true">
                <span className="lp-float__icon vd-tone--blue">
                  <ShoppingOutlined />
                </span>
                <span className="lp-float__text">
                  <strong>New order received</strong>
                  <span>ORD-1043 for $1,280.00</span>
                </span>
                <span className="lp-float__time">2m</span>
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------- Facts */}
        <section className="lp-facts-band" aria-label="At a glance">
          <div className="lp-wrap">
            <ul className="lp-facts">
              {FACTS.map((fact) => (
                <li key={fact.label}>
                  <strong>{fact.value}</strong>
                  <span>{fact.label}</span>
                </li>
              ))}
            </ul>
            <ul className="lp-stackline" aria-label="Built with">
              {STACK.map(([name, version]) => (
                <li key={name}>
                  {name} <span>{version}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* -------------------------------------------------------- Features */}
        <section id="features" className="lp-section" aria-labelledby="features-title">
          <div className="lp-wrap lp-features-layout">
            <div className="lp-features-layout__head">
              <SectionHead
                id="features-title"
                index="01"
                kicker="Why this template"
                title="Everything an admin app needs on day two"
                sub="Most free dashboard templates give you pages. This one also gives you the plumbing every real admin panel ends up needing."
              />
              <Link to="/dashboard/home" className="lp-arrow-link">
                See it running <ArrowRightOutlined />
              </Link>
            </div>
            <ul className="lp-features">
              {FEATURES.map((feature) => (
                <li key={feature.title}>
                  <span className="lp-features__icon" aria-hidden="true">
                    {feature.icon}
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ------------------------------------------------------------ Apps */}
        <section id="apps" className="lp-section lp-section--alt" aria-labelledby="apps-title">
          <div className="lp-wrap">
            <SectionHead
              id="apps-title"
              index="02"
              kicker="Built in apps"
              title="Working apps, not static mockups"
              sub="Every app runs on local state, so you can click through the whole flow in the demo. Point the service layer at your backend and they are yours."
            />
            <div className="lp-apps__tabs">
              <Segmented
                value={app}
                onChange={setApp}
                size="large"
                options={Object.entries(APPS).map(([key, item]) => ({
                  value: key,
                  label: (
                    <span className="lp-apps__tab">
                      {item.icon}
                      {item.title}
                    </span>
                  ),
                }))}
              />
            </div>
            <div className="lp-app">
              <div className="lp-app__copy">
                <h3>{current.title}</h3>
                <p>{current.lead}</p>
                <ul>
                  {current.points.map((point) => (
                    <li key={point}>
                      <span className="lp-check" aria-hidden="true">
                        <CheckOutlined />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
                <Link to={current.to}>
                  <Button icon={<ArrowRightOutlined />} iconPlacement="end">
                    Open {current.title.toLowerCase()}
                  </Button>
                </Link>
              </div>
              <Shot
                src={`/screens/${current.image}${variant}.jpg`}
                alt={`The ${current.title} app in ViteDash`}
              />
            </div>
          </div>
        </section>

        {/* --------------------------------------------------------- Theming */}
        <section id="theming" className="lp-section" aria-labelledby="theming-title">
          <div className="lp-wrap lp-theming">
            <div>
              <SectionHead
                id="theming-title"
                index="03"
                kicker="Theming"
                title="Make it yours in one click"
                sub="Colour, corner radius, and mode are Ant Design tokens, so one change restyles every component on every page. Try it: this whole page follows, and your pick carries into the demo."
              />
              <div className="lp-controls">
                <div className="lp-control">
                  <span className="lp-control__label" id="lp-color-label">
                    Primary colour
                  </span>
                  <div className="lp-swatches" role="radiogroup" aria-labelledby="lp-color-label">
                    {PRIMARY_PRESETS.map((preset) => {
                      const active = preset.color.toLowerCase() === primaryColor.toLowerCase();
                      return (
                        <button
                          key={preset.key}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          aria-label={preset.name}
                          title={preset.name}
                          className={`lp-swatch${active ? ' lp-swatch--active' : ''}`}
                          style={{ '--swatch': preset.color }}
                          onClick={() => setPrimaryColor(preset.color)}
                        >
                          {active && <CheckOutlined />}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="lp-control">
                  <span className="lp-control__label">Corner radius</span>
                  <Segmented
                    value={borderRadius}
                    onChange={setBorderRadius}
                    options={RADIUS_PRESETS.map((value) => ({ value, label: `${value}px` }))}
                  />
                </div>
                <div className="lp-control">
                  <span className="lp-control__label">Mode</span>
                  <Segmented
                    value={isDark ? 'dark' : 'light'}
                    onChange={(value) => value !== (isDark ? 'dark' : 'light') && toggleMode()}
                    options={[
                      { value: 'light', label: 'Light', icon: <SunOutlined /> },
                      { value: 'dark', label: 'Dark', icon: <MoonOutlined /> },
                    ]}
                  />
                </div>
              </div>
            </div>

            {/* A live preview built from the real components, not a picture. */}
            <div className="lp-preview" aria-label="Live theme preview">
              <div className="lp-preview__top">
                <div>
                  <span className="lp-preview__eyebrow">Revenue this month</span>
                  <strong className="lp-preview__value">$48,290</strong>
                </div>
                <Tag color="success" variant="filled">
                  +12.4%
                </Tag>
              </div>
              <Progress percent={68} showInfo={false} />
              <div className="lp-preview__row">
                <Input prefix={<SearchOutlined />} placeholder="Search customers" />
                <Button type="primary">Invite</Button>
              </div>
              <div className="lp-preview__row lp-preview__row--between">
                <Avatar.Group>
                  <Avatar style={{ background: '#be185d' }}>EW</Avatar>
                  <Avatar style={{ background: '#0f766e' }}>LC</Avatar>
                  <Avatar style={{ background: '#a16207' }}>AM</Avatar>
                </Avatar.Group>
                <span className="lp-preview__switch">
                  Notify team <Switch size="small" defaultChecked aria-label="Notify team" />
                </span>
              </div>
              <div className="lp-preview__row">
                <Segmented
                  block
                  options={['Day', 'Week', 'Month']}
                  defaultValue="Week"
                  style={{ flex: 1 }}
                />
              </div>
              <div className="lp-preview__row lp-preview__row--between">
                <span className="lp-preview__meta">
                  <CalendarOutlined /> Updated 2 minutes ago
                </span>
                <Button size="small" type="link">
                  View report
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------- Pages */}
        <section id="pages" className="lp-section lp-section--alt" aria-labelledby="pages-title">
          <div className="lp-wrap">
            <SectionHead
              id="pages-title"
              index="04"
              kicker="What is inside"
              title="28 pages, every one of them live"
              sub="Each link opens the real page in the demo. Nothing here is a screenshot."
            />
            <div className="lp-pages">
              {PAGE_GROUPS.map((group) => (
                <div key={group.title} className="lp-pages__group">
                  <h3>
                    <span className="lp-pages__icon" aria-hidden="true">
                      {group.icon}
                    </span>
                    {group.title}
                    <span className="lp-pages__count">{group.links.length}</span>
                  </h3>
                  <ul>
                    {group.links.map(([label, to]) => (
                      <li key={to}>
                        <Link to={to}>
                          {label}
                          <ArrowRightOutlined aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------------- DX */}
        <section className="lp-section" aria-labelledby="dx-title">
          <div className="lp-wrap lp-dx">
            <div>
              <SectionHead
                id="dx-title"
                index="05"
                kicker="Developer experience"
                title="Readable code you can own on day one"
                sub="If this is your first React project, you can still read every file in it. Each service returns data shaped like a real response, so connecting your backend is a one function change."
              />
              <ul className="lp-dx__points">
                {DX_POINTS.map((point) => (
                  <li key={point.text}>
                    <span className="lp-dx__icon" aria-hidden="true">
                      {point.icon}
                    </span>
                    {point.text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lp-code" aria-label="Example: replacing a mock service with fetch">
              <div className="lp-code__bar">
                <span className="lp-code__file">src/services/catalogService.js</span>
                <span className="lp-code__lang">JS</span>
              </div>
              <pre>
                <code>
                  {CODE_LINES.map((line, index) => (
                    <span key={index} className="lp-code__line">
                      {line.map(([kind, text], part) =>
                        kind ? (
                          <span key={part} className={kind}>
                            {text}
                          </span>
                        ) : (
                          text
                        )
                      )}
                      {'\n'}
                    </span>
                  ))}
                </code>
              </pre>
              <table className="lp-stack">
                <caption className="vd-visually-hidden">Libraries used by ViteDash</caption>
                <thead>
                  <tr>
                    <th scope="col">Library</th>
                    <th scope="col">Version</th>
                    <th scope="col">Used for</th>
                  </tr>
                </thead>
                <tbody>
                  {STACK.map(([name, version, role]) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      <td>{version}</td>
                      <td>{role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------- FAQ */}
        <section id="faq" className="lp-section lp-section--alt" aria-labelledby="faq-title">
          <div className="lp-wrap lp-faq">
            <div>
              <SectionHead
                id="faq-title"
                index="06"
                kicker="FAQ"
                title="Questions people ask"
                sub="Something else on your mind? Open an issue on GitHub and it will get an answer."
              />
              <Button
                href={`${APP_LINKS.github}/issues`}
                target="_blank"
                rel="noopener noreferrer"
                icon={<GithubOutlined />}
              >
                Ask on GitHub
              </Button>
            </div>
            <Collapse
              accordion
              size="large"
              defaultActiveKey={['0']}
              expandIconPlacement="end"
              items={FAQ.map((item, index) => ({
                key: String(index),
                label: <h3 className="lp-faq__q">{item.q}</h3>,
                children: <p>{item.a}</p>,
              }))}
            />
          </div>
        </section>

        {/* ----------------------------------------------------------- Final */}
        <section className="lp-final" aria-labelledby="final-title">
          <div className="lp-wrap">
            <div className="lp-final__card">
              <div className="lp-final__copy">
                <span className="lp-final__mark" aria-hidden="true">
                  <img src={logoIcon} alt="" width={30} height={30} />
                </span>
                <h2 id="final-title">Start your dashboard in five minutes</h2>
                <p>Clone it, run it, and replace the mock services when your API is ready.</p>
              </div>
              <div className="lp-final__actions">
                <div className="lp-cta">
                  <Link to="/dashboard/home">
                    <Button size="large" className="lp-btn-invert">
                      Open the live demo
                    </Button>
                  </Link>
                  <Button
                    size="large"
                    ghost
                    href={APP_LINKS.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    icon={<GithubOutlined />}
                    className="lp-btn-ghost"
                  >
                    View the source
                  </Button>
                </div>
                {install}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap lp-footer__grid">
          <div className="lp-footer__brand">
            <Link to="/" className="lp-brand" aria-label={`${APP_NAME} home`}>
              <img src={logoIcon} alt="" width={26} height={26} />
              <span>
                <b>Vite</b>
                <i>Dash</i>
              </span>
            </Link>
            <p>
              A free, open source React admin dashboard template built with Vite and Ant Design.
            </p>
          </div>
          <nav aria-label="Product" className="lp-footer__col">
            <h2>Product</h2>
            <Link to="/dashboard/home">Live demo</Link>
            <a href="#features">Features</a>
            <a href="#apps">Apps</a>
            <a href="#pages">All pages</a>
          </nav>
          <nav aria-label="Resources" className="lp-footer__col">
            <h2>Resources</h2>
            <a href={APP_LINKS.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a
              href={`${APP_LINKS.github}/blob/main/CHANGELOG.md`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Changelog
            </a>
            <a href={`${APP_LINKS.github}/issues`} target="_blank" rel="noopener noreferrer">
              Issues
            </a>
            <a
              href={`${APP_LINKS.github}/blob/main/LICENSE`}
              target="_blank"
              rel="noopener noreferrer"
            >
              MIT license
            </a>
          </nav>
          <nav aria-label="Pages" className="lp-footer__col">
            <h2>Pages</h2>
            <Link to="/signin">Sign in</Link>
            <Link to="/signup">Sign up</Link>
            <Link to="/dashboard/pricing">Pricing</Link>
            <Link to="/dashboard/faq">Help center</Link>
          </nav>
        </div>
        <div className="lp-wrap lp-footer__bottom">
          <span>
            © {new Date().getFullYear()} {APP_NAME}. Built by{' '}
            <a href={APP_LINKS.author} target="_blank" rel="noopener noreferrer">
              Muhammad Sheharyar Butt
            </a>
            .
          </span>
          <span>v{APP_VERSION}</span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
