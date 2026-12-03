import { useState } from 'react';
import { Link } from 'react-router-dom';
import { App, Button, Collapse, ConfigProvider, Segmented, Switch, Tooltip } from 'antd';
import {
  ApiOutlined,
  AppstoreOutlined,
  BgColorsOutlined,
  CheckOutlined,
  CopyOutlined,
  ExperimentOutlined,
  GithubOutlined,
  GlobalOutlined,
  MoonOutlined,
  RightOutlined,
  SafetyCertificateOutlined,
  SunOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import logoIcon from '@/assets/logo/logo-icon.png';
import { APP_LINKS, APP_NAME, APP_VERSION } from '@/config/appInfo';
import { useThemeMode } from '@/context/useThemeMode';
import './landing.css';

/* ---------------------------------------------------------------------------
 * The public landing page at "/".
 *
 * It exists for two audiences. People evaluating the template get a quick
 * tour with a link into every demo page. Search engines get a page of real,
 * crawlable copy at the root URL instead of a redirect, plus internal links to
 * every route, which is what lets the demo pages themselves be found.
 *
 * The numbers below are measured, not aspirational. Update them with the
 * README badges when you cut a release (see RELEASING.md).
 * ------------------------------------------------------------------------- */
const FACTS = [
  { value: '28', label: 'ready made pages' },
  { value: '346 kB', label: 'first load, gzipped' },
  { value: '3', label: 'languages, RTL included' },
  { value: '116', label: 'tests in the suite' },
];

/**
 * The hero and the closing call to action sit on navy in both themes. antd
 * draws a ghost button's text and border in `colorBgContainer`, which is white
 * in light mode but near black in dark mode, so on navy the button vanished.
 * These sections pin the ghost colours instead of relying on the page theme.
 */
const ON_NAVY = {
  components: {
    Button: {
      defaultGhostColor: '#ffffff',
      defaultGhostBorderColor: 'rgba(255, 255, 255, 0.55)',
    },
  },
};

const INSTALL = 'npx degit shehari007/vitedash-vite-antd-dashboard-template my-dashboard';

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
    text: 'Themed through the Ant Design token system rather than CSS overrides. Pick a primary colour, radius, and density, and everything follows.',
  },
  {
    icon: <GlobalOutlined />,
    title: 'Three languages, right to left included',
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
    to: '/dashboard/chat',
    image: '/screens/chat.jpg',
    points: [
      'Direct messages and group channels',
      'Reactions, replies, edit, and delete',
      'Typing indicator and read receipts',
      'Real file attachments with image previews',
    ],
  },
  mail: {
    title: 'Mail',
    to: '/dashboard/mail',
    image: '/screens/mail.jpg',
    points: [
      'Folders, labels, stars, and search',
      'Bulk select, archive, spam, and trash',
      'Reading pane with reply and forward',
      'Compose with validated recipients',
    ],
  },
  kanban: {
    title: 'Kanban',
    to: '/dashboard/kanban',
    image: '/screens/kanban.jpg',
    points: [
      'Native drag and drop, no library',
      'Keyboard friendly "Move to" menu',
      'Priorities, assignees, and due dates',
      'Work in progress limits per column',
    ],
  },
  files: {
    title: 'File Manager',
    to: '/dashboard/files',
    image: '/screens/files.jpg',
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
    links: [
      ['Dashboard', '/dashboard/home'],
      ['Analytics', '/dashboard/analytics'],
      ['Charts', '/dashboard/charts'],
    ],
  },
  {
    title: 'Apps',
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
    links: [
      ['Profile', '/dashboard/profile'],
      ['Settings', '/dashboard/settings'],
      ['Notifications', '/dashboard/notifications'],
      ['Activity log', '/dashboard/activity'],
    ],
  },
  {
    title: 'Templates',
    links: [
      ['Forms and wizard', '/dashboard/forms'],
      ['Pricing', '/dashboard/pricing'],
      ['Help center', '/dashboard/faq'],
      ['Blank page', '/dashboard/blank'],
    ],
  },
  {
    title: 'Auth and errors',
    links: [
      ['Sign in', '/signin'],
      ['Sign up', '/signup'],
      ['Forgot password', '/forgot-password'],
      ['Error pages', '/dashboard/errors/404'],
    ],
  },
];

const STACK = [
  ['React', '19', 'UI library'],
  ['Vite', '8', 'Build tool and dev server'],
  ['Ant Design', '6', 'Component library and theming'],
  ['React Router', '7', 'Routing with lazy loaded pages'],
  ['Recharts', '3', 'Charts that follow the theme'],
  ['i18next', '27', 'Translations and right to left'],
  ['Vitest', '5', 'Unit and component tests'],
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

const Landing = () => {
  const { message } = App.useApp();
  const { isDark, toggleMode } = useThemeMode();
  const [app, setApp] = useState('chat');
  const [copied, setCopied] = useState(false);
  const current = APPS[app];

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

  return (
    <div className="landing">
      <a className="landing-skip" href="#main">
        Skip to content
      </a>

      <header className="landing-nav">
        <div className="landing-wrap landing-nav__inner">
          <Link to="/" className="landing-brand" aria-label={`${APP_NAME} home`}>
            <img src={logoIcon} alt="" width={28} height={28} />
            <span>
              <b>Vite</b>
              <i>Dash</i>
            </span>
          </Link>
          <nav aria-label="Landing page" className="landing-nav__links">
            <a href="#features">Features</a>
            <a href="#apps">Apps</a>
            <a href="#pages">Pages</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="landing-nav__actions">
            <Tooltip title={isDark ? 'Light mode' : 'Dark mode'}>
              <Switch
                size="small"
                checked={isDark}
                onChange={toggleMode}
                checkedChildren={<MoonOutlined />}
                unCheckedChildren={<SunOutlined />}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              />
            </Tooltip>
            <Button
              type="text"
              href={APP_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              icon={<GithubOutlined />}
              className="landing-nav__github"
            >
              GitHub
            </Button>
            <Link to="/dashboard/home">
              <Button type="primary">Live demo</Button>
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <ConfigProvider theme={ON_NAVY}>
          <section className="landing-hero" aria-labelledby="landing-title">
            <div className="landing-wrap landing-hero__grid">
              <div className="landing-hero__copy">
                <p className="landing-eyebrow">
                  Free and open source · MIT licensed · v{APP_VERSION}
                </p>
                <h1 id="landing-title">
                  Free React admin dashboard template, built with <em>Vite</em> and{' '}
                  <em>Ant Design</em>
                </h1>
                <p className="landing-lead">
                  ViteDash gives you 28 production ready pages, chat and mail apps, a real data
                  layer, roles and permissions, dark mode, and right to left support. Clone it, swap
                  the mock services for your API, and ship.
                </p>
                <div className="landing-cta">
                  <Link to="/dashboard/home">
                    <Button type="primary" size="large" icon={<AppstoreOutlined />}>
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
                  >
                    Star on GitHub
                  </Button>
                </div>
                <div className="landing-install">
                  <code>{INSTALL}</code>
                  <Button
                    type="text"
                    size="small"
                    icon={copied ? <CheckOutlined /> : <CopyOutlined />}
                    onClick={copyInstall}
                    aria-label="Copy install command"
                  />
                </div>
              </div>

              <figure className="landing-shot landing-hero__shot">
                <div className="landing-shot__bar" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <img
                  src="/screens/dashboard-dark.jpg"
                  width={1440}
                  height={900}
                  alt="The ViteDash React admin dashboard in dark mode, with KPI cards, a revenue chart, and recent orders"
                  fetchPriority="high"
                />
              </figure>
            </div>

            <div className="landing-wrap">
              <ul className="landing-facts" aria-label="At a glance">
                {FACTS.map((fact) => (
                  <li key={fact.label}>
                    <strong>{fact.value}</strong>
                    <span>{fact.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </ConfigProvider>

        <section id="features" className="landing-section" aria-labelledby="features-title">
          <div className="landing-wrap">
            <p className="landing-kicker">Why this template</p>
            <h2 id="features-title">Everything an admin app needs on day two</h2>
            <p className="landing-sub">
              Most free dashboard templates give you pages. This one also gives you the plumbing
              every real admin panel ends up needing.
            </p>
            <ul className="landing-features">
              {FEATURES.map((feature) => (
                <li key={feature.title}>
                  <span className="landing-features__icon" aria-hidden="true">
                    {feature.icon}
                  </span>
                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id="apps"
          className="landing-section landing-section--alt"
          aria-labelledby="apps-title"
        >
          <div className="landing-wrap">
            <p className="landing-kicker">Built in apps</p>
            <h2 id="apps-title">Working apps, not static mockups</h2>
            <p className="landing-sub">
              Every app runs on local state, so you can click through the whole flow in the demo.
              Point the service layer at your backend and they are yours.
            </p>
            <Segmented
              value={app}
              onChange={setApp}
              options={Object.entries(APPS).map(([key, item]) => ({
                value: key,
                label: item.title,
              }))}
              size="large"
              style={{ marginBottom: 24 }}
            />
            <div className="landing-app">
              <figure className="landing-shot">
                <div className="landing-shot__bar" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <img
                  src={current.image}
                  width={1440}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  alt={`The ${current.title} app in ViteDash`}
                />
              </figure>
              <div className="landing-app__copy">
                <h3>{current.title}</h3>
                <ul>
                  {current.points.map((point) => (
                    <li key={point}>
                      <CheckOutlined aria-hidden="true" /> {point}
                    </li>
                  ))}
                </ul>
                <Link to={current.to} className="landing-link">
                  Open {current.title} <RightOutlined />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="pages" className="landing-section" aria-labelledby="pages-title">
          <div className="landing-wrap">
            <p className="landing-kicker">What is inside</p>
            <h2 id="pages-title">28 pages, every one of them live</h2>
            <p className="landing-sub">
              Each link opens the real page in the demo. Nothing here is a screenshot.
            </p>
            <div className="landing-pages">
              {PAGE_GROUPS.map((group) => (
                <div key={group.title}>
                  <h3>{group.title}</h3>
                  <ul>
                    {group.links.map(([label, to]) => (
                      <li key={to}>
                        <Link to={to}>{label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section landing-section--alt" aria-labelledby="stack-title">
          <div className="landing-wrap landing-split">
            <div>
              <p className="landing-kicker">Tech stack</p>
              <h2 id="stack-title">A modern React stack, kept current</h2>
              <p className="landing-sub">
                Plain JavaScript and JSX, no state management library, and no build magic. If this
                is your first React project, you can read every file in it.
              </p>
            </div>
            <table className="landing-stack">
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
        </section>

        <section id="faq" className="landing-section" aria-labelledby="faq-title">
          <div className="landing-wrap landing-faq">
            <p className="landing-kicker">FAQ</p>
            <h2 id="faq-title">Questions people ask</h2>
            <Collapse
              accordion
              defaultActiveKey={['0']}
              items={FAQ.map((item, index) => ({
                key: String(index),
                label: <h3 className="landing-faq__q">{item.q}</h3>,
                children: <p>{item.a}</p>,
              }))}
            />
          </div>
        </section>

        <ConfigProvider theme={ON_NAVY}>
          <section className="landing-final" aria-labelledby="final-title">
            <div className="landing-wrap">
              <h2 id="final-title">Start your dashboard in five minutes</h2>
              <p>Clone it, run it, and replace the mock services when your API is ready.</p>
              <div className="landing-cta" style={{ justifyContent: 'center' }}>
                <Link to="/dashboard/home">
                  <Button type="primary" size="large">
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
                >
                  View the source
                </Button>
              </div>
            </div>
          </section>
        </ConfigProvider>
      </main>

      <footer className="landing-footer">
        <div className="landing-wrap landing-footer__inner">
          <span>
            © {new Date().getFullYear()} {APP_NAME}. MIT licensed. Built by{' '}
            <a href={APP_LINKS.author} target="_blank" rel="noopener noreferrer">
              Muhammad Sheharyar Butt
            </a>
            .
          </span>
          <nav aria-label="Footer" className="landing-footer__links">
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
            <Link to="/dashboard/home">Live demo</Link>
            <Link to="/signin">Sign in</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
