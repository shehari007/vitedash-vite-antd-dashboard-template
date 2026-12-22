import { useState } from 'react';
import { Link } from 'react-router-dom';
import { App, Button, Card, Col, Row, Tooltip } from 'antd';
import {
  AppstoreOutlined,
  ApiOutlined,
  ArrowRightOutlined,
  BarChartOutlined,
  CheckOutlined,
  CopyOutlined,
  ExportOutlined,
  FileAddOutlined,
  FileOutlined,
  FileTextOutlined,
  FormOutlined,
  FundOutlined,
  GlobalOutlined,
  InboxOutlined,
  LayoutOutlined,
  MenuOutlined,
  ReadOutlined,
  SettingOutlined,
  ShoppingOutlined,
  TableOutlined,
  TranslationOutlined,
  UserOutlined,
} from '@ant-design/icons';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import { APP_LINKS } from '@/config/appInfo';
import './blank.css';

/* The smallest page that fits the shell. Step 1 shows it, and the copy
 * buttons on this page put it on the clipboard. */
const PAGE_TEMPLATE = `import { Card } from 'antd';
import PageHeader from '@/components/PageHeader';

const Reports = () => (
  <>
    <PageHeader title="Reports" subtitle="Everything worth knowing" />
    <Card>Your content</Card>
  </>
);

export default Reports;`;

/* Each step matches how this codebase is wired: see the header comment in
 * src/layout/navConfig.jsx and the "Adding a page" guide in the README. */
const STEPS = [
  {
    key: 'page',
    icon: <FileAddOutlined />,
    title: 'Create the page component',
    text: 'One folder per page. Start from PageHeader and a Card, and keep page only styles in a CSS file next to it.',
    files: ['src/pages/reports/Reports.jsx'],
    code: PAGE_TEMPLATE,
  },
  {
    key: 'route',
    icon: <ApiOutlined />,
    title: 'Register the route',
    text: 'Add a lazy import so the page ships in its own chunk, then a route inside the /dashboard layout route.',
    files: ['src/App.jsx'],
    code: `const Reports = lazy(() => import('@/pages/reports/Reports'));

// inside <Route path="/dashboard" element={<DashboardLayout />}>
<Route path="reports" element={<Reports />} />`,
  },
  {
    key: 'nav',
    icon: <MenuOutlined />,
    title: 'Add the sidebar entry',
    text: 'Add an item to a section of NAV_TREE. The breadcrumb and the command palette pick it up from there. Add roles to hide it from everyone else, and wrap the route in RequireRole to enforce it.',
    files: ['src/layout/navConfig.jsx'],
    code: `{ to: '/dashboard/reports', labelKey: 'nav.items.reports', Icon: FileOutlined },`,
  },
  {
    key: 'i18n',
    icon: <TranslationOutlined />,
    title: 'Name it in every language',
    text: 'The sidebar label is a translation key. Add it under nav.items in each locale file: en, es, and ar.',
    files: ['src/i18n/locales/*.json'],
    code: `"reports": "Reports"`,
  },
  {
    key: 'seo',
    icon: <GlobalOutlined />,
    title: 'Describe it for search',
    optional: true,
    text: 'Give the route a title and description in ROUTE_META. Without one the browser tab falls back to the nav label.',
    files: ['src/config/seo.js'],
    code: `'/dashboard/reports': {
  title: 'Reports',
  description: 'What this page is for, in one sentence.',
},`,
  },
  {
    key: 'data',
    icon: <InboxOutlined />,
    title: 'Load data through a service',
    optional: true,
    text: 'Keep fetching out of the component. A service returns mock data today and calls apiClient once a backend exists; the page reads it with useAsync.',
    files: ['src/services/reportsService.js', 'src/hooks/useAsync.js'],
    code: `// src/services/reportsService.js
import { apiClient } from './apiClient';
export const getReports = () => apiClient.get('/reports');

// in Reports.jsx
const load = useCallback(() => getReports(), []);
const { data, loading, error, refresh } = useAsync(load);`,
  },
];

const BUILDING_BLOCKS = [
  {
    name: 'PageHeader',
    path: '@/components/PageHeader',
    text: 'Title, subtitle, and an actions slot.',
    icon: <LayoutOutlined />,
    tone: 'blue',
  },
  {
    name: 'StatCard',
    path: '@/components/StatCard',
    text: 'KPI tile with trend and sparkline.',
    icon: <FundOutlined />,
    tone: 'green',
  },
  {
    name: 'ChartCard',
    path: '@/components/charts/ChartCard',
    text: 'Recharts in a card that follows the theme.',
    icon: <BarChartOutlined />,
    tone: 'violet',
  },
  {
    name: 'EmptyState',
    path: '@/components/EmptyState',
    text: 'Nothing yet, or nothing matched a filter.',
    icon: <InboxOutlined />,
    tone: 'gray',
  },
  {
    name: 'ErrorState',
    path: '@/components/ErrorState',
    text: 'A failed request, with a retry button.',
    icon: <ApiOutlined />,
    tone: 'red',
  },
  {
    name: 'UserAvatar',
    path: '@/components/UserAvatar',
    text: 'Initials avatar with an optional presence dot.',
    icon: <UserOutlined />,
    tone: 'cyan',
  },
];

const EXAMPLES = [
  {
    to: '/dashboard/products',
    label: 'Products',
    text: 'A service, useAsync, and loading states',
    icon: <ShoppingOutlined />,
  },
  {
    to: '/dashboard/tables',
    label: 'Tables',
    text: 'Sorting, filters, and pagination',
    icon: <TableOutlined />,
  },
  {
    to: '/dashboard/forms',
    label: 'Forms',
    text: 'Layouts, validation, and inputs',
    icon: <FormOutlined />,
  },
  {
    to: '/dashboard/settings',
    label: 'Settings',
    text: 'Tabs that live in the URL',
    icon: <SettingOutlined />,
  },
  {
    to: '/dashboard/analytics',
    label: 'Analytics',
    text: 'KPI tiles and themed charts',
    icon: <AppstoreOutlined />,
  },
];

/** Copies text and flips to a check mark for a moment. */
const useCopy = () => {
  const { message } = App.useApp();
  const [copied, setCopied] = useState(null);

  const copy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      message.success('Copied to clipboard');
      setTimeout(() => setCopied((current) => (current === key ? null : current)), 1600);
    } catch {
      message.error('Clipboard access was blocked by the browser');
    }
  };

  return { copied, copy };
};

const CodeBlock = ({ id, code, label, copied, onCopy }) => (
  <div className="blank-code" dir="ltr">
    <pre>
      <code>{code}</code>
    </pre>
    <Tooltip title={copied ? 'Copied' : 'Copy'}>
      <Button
        type="text"
        size="small"
        className="blank-code__copy"
        icon={copied ? <CheckOutlined /> : <CopyOutlined />}
        onClick={() => onCopy(id, code)}
        aria-label={`Copy code: ${label}`}
      />
    </Tooltip>
  </div>
);

/**
 * The blank page, turned into a short "start here" guide. Delete the guide
 * when you build on this page, or copy the template from step 1 into a new
 * folder and leave this one as a reference.
 */
const Blank = () => {
  const { copied, copy } = useCopy();

  return (
    <div className="blank">
      <PageHeader
        icon={<FileOutlined />}
        title="Blank Page"
        subtitle="A clean starting point inside the full layout, and the six steps that wire a new screen into ViteDash."
        extra={
          <>
            <Button
              icon={copied === 'header' ? <CheckOutlined /> : <CopyOutlined />}
              onClick={() => copy('header', PAGE_TEMPLATE)}
            >
              Copy page template
            </Button>
            <Button
              type="primary"
              icon={<ReadOutlined />}
              href={`${APP_LINKS.github}#adding-a-page`}
              target="_blank"
              rel="noreferrer"
            >
              Read the guide
            </Button>
          </>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={16}>
          <Card
            title="Add a page"
            extra={<span className="blank-muted">4 steps, plus 2 optional</span>}
          >
            <ol className="vd-plain-list blank-steps">
              {STEPS.map((step, index) => (
                <li key={step.key} className="blank-step">
                  <div className="blank-step__rail" aria-hidden="true">
                    <span className="blank-step__num vd-num vd-tone--blue">{index + 1}</span>
                  </div>
                  <div className="blank-step__body">
                    <h3 className="blank-step__title">
                      {step.title}
                      {step.optional && <span className="blank-pill vd-tone--gray">Optional</span>}
                    </h3>
                    <p className="blank-step__text">{step.text}</p>
                    <div className="blank-step__files">
                      {step.files.map((file) => (
                        <code key={file} className="blank-path">
                          <FileTextOutlined aria-hidden="true" />
                          {file}
                        </code>
                      ))}
                    </div>
                    <CodeBlock
                      id={step.key}
                      code={step.code}
                      label={step.title}
                      copied={copied === step.key}
                      onCopy={copy}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </Col>

        <Col xs={24} xl={8}>
          <div className="blank-side">
            <Card title="Building blocks">
              <ul className="vd-plain-list blank-blocks">
                {BUILDING_BLOCKS.map((block) => (
                  <li key={block.name} className="blank-block">
                    <span className={`blank-tile vd-tone--${block.tone}`} aria-hidden="true">
                      {block.icon}
                    </span>
                    <div className="blank-block__text">
                      <span className="blank-block__name">{block.name}</span>
                      <span className="blank-block__desc">{block.text}</span>
                      <code className="blank-block__path" dir="ltr">
                        {block.path}
                      </code>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="Learn from a finished page">
              <ul className="vd-plain-list blank-links">
                {EXAMPLES.map((example) => (
                  <li key={example.to}>
                    <Link to={example.to} className="blank-link">
                      <span className="blank-link__icon" aria-hidden="true">
                        {example.icon}
                      </span>
                      <span className="blank-link__text">
                        <span className="blank-link__label">{example.label}</span>
                        <span className="blank-link__desc">{example.text}</span>
                      </span>
                      <ArrowRightOutlined className="blank-link__arrow" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
                <li>
                  <a href={APP_LINKS.docs} target="_blank" rel="noreferrer" className="blank-link">
                    <span className="blank-link__icon" aria-hidden="true">
                      <ReadOutlined />
                    </span>
                    <span className="blank-link__text">
                      <span className="blank-link__label">Ant Design docs</span>
                      <span className="blank-link__desc">Every component and its props</span>
                    </span>
                    <ExportOutlined className="blank-link__arrow" aria-hidden="true" />
                    <span className="vd-visually-hidden">, opens in a new tab</span>
                  </a>
                </li>
              </ul>
            </Card>
          </div>
        </Col>

        <Col span={24}>
          <section className="blank-canvas" aria-label="Page content">
            <EmptyState
              icon={<FileAddOutlined />}
              tone="blue"
              title="Your content goes here"
              description="The header, sidebar, breadcrumb, and footer are already done. Replace this guide with your own components."
              action={
                <Button
                  icon={copied === 'canvas' ? <CheckOutlined /> : <CopyOutlined />}
                  onClick={() => copy('canvas', PAGE_TEMPLATE)}
                >
                  Copy page template
                </Button>
              }
            />
          </section>
        </Col>
      </Row>
    </div>
  );
};

export default Blank;
