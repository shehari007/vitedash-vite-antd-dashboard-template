import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { App, Button, Card, Col, Grid, Modal, Row, Segmented, Table, Tooltip } from 'antd';
import {
  ArrowRightOutlined,
  BankOutlined,
  CheckOutlined,
  CrownOutlined,
  InfoCircleOutlined,
  LockOutlined,
  MinusOutlined,
  QuestionCircleOutlined,
  StarFilled,
  SyncOutlined,
  ThunderboltOutlined,
  UndoOutlined,
} from '@ant-design/icons';
import PageHeader from '@/components/PageHeader';
import './pricing.css';

const plans = [
  {
    key: 'starter',
    name: 'Starter',
    icon: <ThunderboltOutlined />,
    monthly: 9,
    yearly: 90,
    description: 'For individuals trying things out.',
    includes: 'What you get',
    features: [
      { label: '1 workspace' },
      { label: '5 dashboard pages' },
      { label: 'Community support' },
      { label: 'Basic analytics', tooltip: 'Page views, sessions, and top pages only.' },
    ],
    highlighted: false,
  },
  {
    key: 'pro',
    name: 'Pro',
    icon: <CrownOutlined />,
    monthly: 29,
    yearly: 290,
    description: 'For growing teams that need more.',
    includes: 'Everything in Starter, plus',
    features: [
      { label: 'Unlimited workspaces' },
      { label: 'All dashboard pages' },
      { label: 'Priority support', tooltip: 'Email support with a same day response target.' },
      { label: 'Advanced analytics' },
      { label: 'Custom theming' },
    ],
    highlighted: true,
  },
  {
    key: 'enterprise',
    name: 'Enterprise',
    icon: <BankOutlined />,
    monthly: 79,
    yearly: 790,
    description: 'For organizations at scale.',
    includes: 'Everything in Pro, plus',
    features: [
      {
        label: 'SSO & audit logs',
        tooltip: 'SAML and OIDC single sign on, plus exportable audit trails.',
      },
      { label: 'Dedicated support' },
      { label: 'Custom integrations' },
      { label: 'SLA guarantee' },
    ],
    highlighted: false,
  },
];

const comparisonRows = [
  {
    key: 'workspaces',
    feature: 'Workspaces',
    starter: '1',
    pro: 'Unlimited',
    enterprise: 'Unlimited',
  },
  { key: 'pages', feature: 'Dashboard pages', starter: '5', pro: 'All', enterprise: 'All' },
  {
    key: 'support',
    feature: 'Support',
    starter: 'Community',
    pro: 'Priority',
    enterprise: 'Dedicated',
  },
  {
    key: 'analytics',
    feature: 'Analytics',
    starter: 'Basic',
    pro: 'Advanced',
    enterprise: 'Advanced',
  },
  { key: 'theming', feature: 'Custom theming', starter: false, pro: true, enterprise: true },
  { key: 'sso', feature: 'SSO & audit logs', starter: false, pro: false, enterprise: true },
  { key: 'sla', feature: 'SLA guarantee', starter: false, pro: false, enterprise: true },
];

/** "7.5" becomes "7.50" and "24" stays "24", the way prices are usually written. */
const money = (value) => (Number.isInteger(value) ? String(value) : value.toFixed(2));

const yearlySaving = (plan) => plan.monthly * 12 - plan.yearly;
const SAVE_PERCENT = Math.round((yearlySaving(plans[1]) / (plans[1].monthly * 12)) * 100);

const renderCell = (value) => {
  if (value === true) {
    return (
      <span className="pricing-check vd-tone--green">
        <CheckOutlined aria-label="Included" />
      </span>
    );
  }
  if (value === false) return <MinusOutlined className="pricing-cross" aria-label="Not included" />;
  return value;
};

const Pricing = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [cycle, setCycle] = useState('monthly');
  const [selectedPlan, setSelectedPlan] = useState(null);
  // On a phone three plan columns do not fit, so the table compares the
  // features against one plan at a time, picked with a segmented control.
  const [comparePlan, setComparePlan] = useState('pro');
  const screens = Grid.useBreakpoint();
  const narrow = !screens.sm;

  const yearly = cycle === 'yearly';
  const period = yearly ? 'year' : 'month';

  const confirmPlan = () => {
    message.success(`${selectedPlan.name} plan selected. Wire this up to your billing provider.`);
    setSelectedPlan(null);
  };

  const comparisonColumns = [
    { title: 'Feature', dataIndex: 'feature', key: 'feature', fixed: 'left', width: 150 },
    ...plans
      .filter((plan) => !narrow || plan.key === comparePlan)
      .map((plan) => {
        const featured = plan.highlighted ? 'pricing-col--featured' : undefined;
        return {
          title: (
            <span className="pricing-compare__plan">
              {plan.name}
              <small>
                ${yearly ? plan.yearly : plan.monthly}/{period}
              </small>
            </span>
          ),
          dataIndex: plan.key,
          key: plan.key,
          align: 'center',
          render: renderCell,
          onHeaderCell: () => ({ className: featured }),
          onCell: () => ({ className: featured }),
        };
      }),
  ];

  return (
    <div>
      <PageHeader
        title="Pricing"
        subtitle="Simple, transparent plans. Change or cancel at any time."
        extra={
          <Segmented
            value={cycle}
            onChange={setCycle}
            aria-label="Billing period"
            options={[
              { label: 'Monthly', value: 'monthly' },
              {
                label: (
                  <span>
                    Yearly
                    <span className="pricing-save vd-tone--green">Save {SAVE_PERCENT}%</span>
                  </span>
                ),
                value: 'yearly',
              },
            ]}
          />
        }
      />

      <Row gutter={[16, 16]} align="stretch">
        {plans.map((plan) => {
          const price = yearly ? plan.yearly : plan.monthly;
          return (
            // The popular plan leads on a phone, where the cards stack.
            <Col
              xs={{ span: 24, order: plan.highlighted ? -1 : 0 }}
              md={{ span: 8, order: 0 }}
              key={plan.key}
            >
              <Card className={`pricing-plan${plan.highlighted ? ' is-featured' : ''}`}>
                <div className="pricing-plan__head">
                  <h2 className="pricing-plan__name">
                    <span
                      className={`pricing-plan__tile ${
                        plan.highlighted ? 'pricing-plan__tile--featured' : 'vd-tone--gray'
                      }`}
                      aria-hidden="true"
                    >
                      {plan.icon}
                    </span>
                    {plan.name}
                  </h2>
                  {plan.highlighted && (
                    <span className="pricing-plan__badge">
                      <StarFilled aria-hidden="true" />
                      Most popular
                    </span>
                  )}
                </div>
                <p className="pricing-plan__desc">{plan.description}</p>

                <div className="pricing-price">
                  <span className="pricing-price__currency">$</span>
                  <span className="pricing-price__amount">{price}</span>
                  <span className="pricing-price__period">/{period}</span>
                </div>
                <span className="pricing-price__note">
                  {yearly
                    ? `$${money(plan.yearly / 12)} a month, you save $${yearlySaving(plan)}`
                    : `Or $${plan.yearly} a year, billed annually`}
                </span>

                <Button
                  className="pricing-plan__cta"
                  type={plan.highlighted ? 'primary' : 'default'}
                  block
                  size="large"
                  onClick={() => setSelectedPlan(plan)}
                >
                  Choose {plan.name}
                </Button>

                <p className="pricing-plan__includes">{plan.includes}</p>
                <ul className="vd-plain-list pricing-features">
                  {plan.features.map((feature) => (
                    <li key={feature.label} className="pricing-feature">
                      <span className="pricing-check vd-tone--green" aria-hidden="true">
                        <CheckOutlined />
                      </span>
                      <span>{feature.label}</span>
                      {feature.tooltip && (
                        <Tooltip title={feature.tooltip}>
                          <button
                            type="button"
                            className="pricing-info"
                            aria-label={`About ${feature.label}: ${feature.tooltip}`}
                          >
                            <InfoCircleOutlined />
                          </button>
                        </Tooltip>
                      )}
                    </li>
                  ))}
                </ul>
              </Card>
            </Col>
          );
        })}
      </Row>

      <div className="pricing-trust">
        <span>
          <UndoOutlined />
          14 day money back guarantee
        </span>
        <span>
          <SyncOutlined />
          Switch plans or cancel any time
        </span>
        <span>
          <LockOutlined />
          Secure payments, no card stored here
        </span>
      </div>

      <Card
        title="Compare plans"
        className="pricing-compare"
        extra={
          narrow && (
            <Segmented
              size="small"
              value={comparePlan}
              onChange={setComparePlan}
              aria-label="Plan to compare"
              options={plans.map((plan) => ({ label: plan.name, value: plan.key }))}
            />
          )
        }
      >
        <Table
          columns={comparisonColumns}
          dataSource={comparisonRows}
          pagination={false}
          scroll={narrow ? undefined : { x: 560 }}
        />
      </Card>

      <Card style={{ marginTop: 16 }}>
        <div className="pricing-help">
          <span className="pricing-plan__tile vd-tone--blue" aria-hidden="true">
            <QuestionCircleOutlined />
          </span>
          <div className="pricing-help__text">
            <span className="pricing-help__title">Questions about billing?</span>
            <span className="pricing-help__desc">
              Invoices, refunds, seats, and tax are covered in the help center.
            </span>
          </div>
          <Button onClick={() => navigate('/dashboard/faq')}>
            Visit help center <ArrowRightOutlined />
          </Button>
        </div>
      </Card>

      <Modal
        title={selectedPlan ? `Confirm ${selectedPlan.name} plan` : ''}
        open={!!selectedPlan}
        onOk={confirmPlan}
        onCancel={() => setSelectedPlan(null)}
        okText="Proceed to checkout"
      >
        {selectedPlan && (
          <>
            <dl className="pricing-summary">
              <div className="pricing-summary__row">
                <dt>Plan</dt>
                <dd>{selectedPlan.name}</dd>
              </div>
              <div className="pricing-summary__row">
                <dt>Billing</dt>
                <dd>{yearly ? 'Yearly' : 'Monthly'}</dd>
              </div>
              {yearly && (
                <div className="pricing-summary__row">
                  <dt>You save</dt>
                  <dd>${yearlySaving(selectedPlan)} a year</dd>
                </div>
              )}
              <div className="pricing-summary__row pricing-summary__row--total">
                <dt>Due today</dt>
                <dd>${yearly ? selectedPlan.yearly : selectedPlan.monthly}</dd>
              </div>
            </dl>
            <span style={{ color: 'var(--vd-text-3)', fontSize: 13 }}>
              This is a demo confirmation, no payment will be charged.
            </span>
          </>
        )}
      </Modal>
    </div>
  );
};

export default Pricing;
