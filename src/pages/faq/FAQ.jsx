import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { App, Button, Card, Col, Collapse, Form, Input, Row } from 'antd';
import {
  BgColorsOutlined,
  ClockCircleOutlined,
  CreditCardOutlined,
  DislikeFilled,
  DislikeOutlined,
  LikeFilled,
  LikeOutlined,
  MailOutlined,
  MessageOutlined,
  RocketOutlined,
  SearchOutlined,
  SendOutlined,
  SmileOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import './faq.css';

const { TextArea } = Input;

const categories = [
  {
    key: 'getting-started',
    label: 'Getting Started',
    description: 'Install, run, and add your first page.',
    icon: <RocketOutlined />,
    tone: 'blue',
  },
  {
    key: 'customization',
    label: 'Customization',
    description: 'Themes, colours, and charts.',
    icon: <BgColorsOutlined />,
    tone: 'violet',
  },
  {
    key: 'billing',
    label: 'Account & Billing',
    description: 'Sign in, plans, and payments.',
    icon: <CreditCardOutlined />,
    tone: 'green',
  },
  {
    key: 'troubleshooting',
    label: 'Troubleshooting',
    description: 'Fix lint, build, and dev server issues.',
    icon: <ToolOutlined />,
    tone: 'amber',
  },
];

/* Answers may wrap file names and commands in backticks; they render as code. */
const faqItems = [
  {
    key: '1',
    category: 'customization',
    label: 'How do I change the theme from light to dark?',
    children:
      "Use the moon icon in the header, or go to Settings, Appearance. The whole app re-themes instantly through Ant Design's ConfigProvider, no page reload needed.",
  },
  {
    key: '2',
    category: 'getting-started',
    label: 'Can I add my own pages to the sidebar?',
    children:
      'Yes. Create a component under `src/pages`, add a route in `src/App.jsx`, then add an entry to the navigation tree in `src/layout/navConfig.jsx`.',
  },
  {
    key: '3',
    category: 'billing',
    label: 'How is authentication handled?',
    children:
      'The template ships with a demo sign in flow backed by localStorage. Dashboard routes are open by default for easy previewing. Set `VITE_REQUIRE_AUTH=true` in `.env` to gate them behind the sign in screen.',
  },
  {
    key: '4',
    category: 'customization',
    label: 'Does this template use any charting library?',
    children:
      'Yes, Recharts. Every chart sits in the shared `ChartCard` and takes its colours from `useChartTheme()`, so charts follow light and dark mode and the accent colour you pick. Small visuals such as sparklines are plain SVG.',
  },
  {
    key: '5',
    category: 'getting-started',
    label: 'Is the layout responsive?',
    children:
      "Yes. The sidebar becomes a drawer on mobile, and every dashboard grid reflows using Ant Design's breakpoint system.",
  },
  {
    key: '6',
    category: 'billing',
    label: 'Can I change or cancel my plan later?',
    children:
      'The Pricing page includes a plan comparison and selection flow you can wire up to your own billing provider whenever you are ready.',
  },
  {
    key: '7',
    category: 'troubleshooting',
    label: 'Lint is failing after I added a new page, what should I check?',
    children:
      'Run `npm run lint` locally. The most common causes are unused imports, missing key props in lists, and unescaped apostrophes inside JSX text.',
  },
  {
    key: '8',
    category: 'troubleshooting',
    label: 'The dev server will not start, what now?',
    children:
      'Confirm you are on a current Node LTS, delete `node_modules` and reinstall, and check that no other process is already using port 5173.',
  },
];

const POPULAR = ['theme', 'sidebar', 'lint', 'authentication'];

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Wraps every match of `query` in <mark>, case insensitive. */
const highlight = (text, query) => {
  if (!query) return text;
  const parts = text.split(new RegExp(`(${escapeRegExp(query)})`, 'gi'));
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <mark key={index} className="faq-mark">
        {part}
      </mark>
    ) : (
      part
    )
  );
};

/** Backticked segments become <code>, the rest is highlighted plain text. */
const renderAnswer = (text, query) =>
  text
    .split('`')
    .map((part, index) =>
      index % 2 === 1 ? (
        <code key={index}>{part}</code>
      ) : (
        <span key={index}>{highlight(part, query)}</span>
      )
    );

const FAQ = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const [feedback, setFeedback] = useState({});

  const query = searchTerm.trim();

  const filteredItems = useMemo(() => {
    const needle = query.toLowerCase();
    return faqItems.filter((item) => {
      const matchesCategory = !activeCategory || item.category === activeCategory;
      const matchesSearch =
        !needle ||
        item.label.toLowerCase().includes(needle) ||
        item.children.toLowerCase().includes(needle);
      return matchesCategory && matchesSearch;
    });
  }, [query, activeCategory]);

  const handleVote = (key, vote) => {
    setFeedback((prev) => ({ ...prev, [key]: prev[key] === vote ? undefined : vote }));
  };

  const handleContactSubmit = (values) => {
    message.success(`Thanks ${values.name}, we will reply to ${values.email} soon.`);
    form.resetFields();
  };

  const scrollToContact = () => {
    document.getElementById('faq-contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('faq-contact_name')?.focus({ preventScroll: true });
  };

  const clearAll = () => {
    setSearchTerm('');
    setActiveCategory(null);
  };

  const collapseItems = filteredItems.map((item) => {
    const category = categories.find((entry) => entry.key === item.category);
    return {
      key: item.key,
      label: (
        <>
          {highlight(item.label, query)}
          {!activeCategory && <span className="faq-cat-pill vd-tone--gray">{category.label}</span>}
        </>
      ),
      children: (
        <>
          <p className="faq-answer">{renderAnswer(item.children, query)}</p>
          <div className="faq-feedback">
            <span className="faq-feedback__label">Was this helpful?</span>
            <Button
              type="text"
              size="small"
              icon={feedback[item.key] === 'up' ? <LikeFilled /> : <LikeOutlined />}
              aria-pressed={feedback[item.key] === 'up'}
              onClick={() => handleVote(item.key, 'up')}
            >
              Yes
            </Button>
            <Button
              type="text"
              size="small"
              icon={feedback[item.key] === 'down' ? <DislikeFilled /> : <DislikeOutlined />}
              aria-pressed={feedback[item.key] === 'down'}
              onClick={() => handleVote(item.key, 'down')}
            >
              No
            </Button>
            {feedback[item.key] && <span aria-live="polite">Thanks for the feedback.</span>}
          </div>
        </>
      ),
    };
  });

  const activeLabel = categories.find((entry) => entry.key === activeCategory)?.label;

  return (
    <div>
      <PageHeader
        title="Help Center"
        subtitle="Answers to common questions about this template."
        extra={
          <Button icon={<MessageOutlined />} onClick={scrollToContact}>
            Contact support
          </Button>
        }
      />

      <Card className="faq-hero" style={{ marginBottom: 16 }}>
        <h2 className="faq-hero__title">How can we help?</h2>
        <p className="faq-hero__desc">Search the knowledge base or browse by topic below.</p>
        <div className="faq-hero__search">
          <Input
            prefix={<SearchOutlined />}
            placeholder="Search help articles"
            size="large"
            allowClear
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search help articles"
          />
        </div>
        <div className="faq-popular">
          <span>Popular:</span>
          {POPULAR.map((term) => (
            <button
              key={term}
              type="button"
              className="faq-chip"
              onClick={() => setSearchTerm(term)}
            >
              {term}
            </button>
          ))}
        </div>
      </Card>

      <Row gutter={[16, 16]} align="stretch" style={{ marginBottom: 16 }}>
        {categories.map((category) => {
          const count = faqItems.filter((item) => item.category === category.key).length;
          return (
            <Col xs={12} lg={6} key={category.key}>
              <button
                type="button"
                className="faq-category"
                aria-pressed={activeCategory === category.key}
                onClick={() =>
                  setActiveCategory((prev) => (prev === category.key ? null : category.key))
                }
              >
                <span className={`faq-category__tile vd-tone--${category.tone}`} aria-hidden="true">
                  {category.icon}
                </span>
                <span className="faq-category__label">{category.label}</span>
                <span className="faq-category__desc">{category.description}</span>
                <span className="faq-category__count">
                  {count} {count === 1 ? 'article' : 'articles'}
                </span>
              </button>
            </Col>
          );
        })}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            className="faq-articles"
            title={activeLabel || 'All articles'}
            extra={
              activeCategory || query ? (
                <Button type="link" size="small" onClick={clearAll}>
                  Clear filters
                </Button>
              ) : (
                <span style={{ color: 'var(--vd-text-3)', fontSize: 13 }}>
                  {filteredItems.length} articles
                </span>
              )
            }
          >
            {collapseItems.length > 0 ? (
              <Collapse
                className="faq-collapse"
                defaultActiveKey={['1']}
                items={collapseItems}
                bordered={false}
                expandIconPlacement="end"
              />
            ) : (
              <EmptyState
                title="No articles match your search"
                description="Try a different word, or ask the team directly."
                image={
                  <span
                    className="faq-stat__tile vd-tone--gray"
                    style={{ width: 52, height: 52, fontSize: 22, borderRadius: 14 }}
                    aria-hidden="true"
                  >
                    <SearchOutlined />
                  </span>
                }
                action={
                  <Button onClick={clearAll} icon={<SearchOutlined />}>
                    Clear search
                  </Button>
                }
              />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Row gutter={[16, 16]}>
            <Col span={24}>
              <Card>
                <div className="faq-stats">
                  <div className="faq-stat">
                    <span className="faq-stat__tile vd-tone--blue" aria-hidden="true">
                      <ClockCircleOutlined />
                    </span>
                    <div>
                      <span className="faq-stat__value">2h</span>
                      <span className="faq-stat__label">Avg. response</span>
                    </div>
                  </div>
                  <div className="faq-stat">
                    <span className="faq-stat__tile vd-tone--green" aria-hidden="true">
                      <SmileOutlined />
                    </span>
                    <div>
                      <span className="faq-stat__value">97%</span>
                      <span className="faq-stat__label">Satisfaction</span>
                    </div>
                  </div>
                </div>
              </Card>
            </Col>

            <Col span={24}>
              <Card title="Still need help?" id="faq-contact">
                <div className="faq-channels">
                  <a className="vd-row-button faq-channel" href="mailto:shehariyar@gmail.com">
                    <span className="faq-stat__tile vd-tone--gray" aria-hidden="true">
                      <MailOutlined />
                    </span>
                    <span className="faq-channel__text">
                      <span className="faq-channel__title">Email us</span>
                      <span className="faq-channel__hint">Replies within one business day</span>
                    </span>
                  </a>
                  <button
                    type="button"
                    className="vd-row-button faq-channel"
                    onClick={() => navigate('/dashboard/chat')}
                  >
                    <span className="faq-stat__tile vd-tone--gray" aria-hidden="true">
                      <MessageOutlined />
                    </span>
                    <span className="faq-channel__text">
                      <span className="faq-channel__title">Live chat</span>
                      <span className="faq-channel__hint">Talk to the team now</span>
                    </span>
                    <span className="faq-online vd-tone--green">
                      <span className="vd-dot" aria-hidden="true" />
                      Online
                    </span>
                  </button>
                </div>

                <p className="faq-divider">or send a message</p>

                <Form
                  form={form}
                  name="faq-contact"
                  layout="vertical"
                  onFinish={handleContactSubmit}
                  requiredMark={false}
                >
                  <Form.Item
                    label="Name"
                    name="name"
                    rules={[{ required: true, message: 'Please enter your name' }]}
                  >
                    <Input placeholder="Jane Doe" autoComplete="name" />
                  </Form.Item>
                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                      { required: true, message: 'Please enter your email' },
                      { type: 'email', message: 'Please enter a valid email' },
                    ]}
                  >
                    <Input placeholder="you@example.com" autoComplete="email" />
                  </Form.Item>
                  <Form.Item
                    label="Message"
                    name="message"
                    rules={[{ required: true, message: 'Please add a short message' }]}
                  >
                    <TextArea rows={4} placeholder="How can we help?" showCount maxLength={500} />
                  </Form.Item>
                  <Button type="primary" htmlType="submit" block icon={<SendOutlined />}>
                    Send message
                  </Button>
                </Form>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </div>
  );
};

export default FAQ;
