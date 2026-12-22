import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  App,
  Button,
  Card,
  Checkbox,
  Col,
  Flex,
  Input,
  Progress,
  Row,
  Segmented,
  Skeleton,
  Space,
  Table,
  Timeline,
  Typography,
  theme,
} from 'antd';
import {
  ArrowRightOutlined,
  DollarOutlined,
  DownloadOutlined,
  PercentageOutlined,
  PlusOutlined,
  ShoppingCartOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import {
  Area,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import ErrorState from '@/components/ErrorState';
import UserAvatar from '@/components/UserAvatar';
import ChartCard, { ChartTooltip } from '@/components/charts/ChartCard';
import { useChartTheme } from '@/components/charts/useChartTheme';
import { useAuth } from '@/context/useAuth';
import { useAsync } from '@/hooks/useAsync';
import { getDashboard } from '@/services/dashboardService';
import { DASHBOARD_TASKS } from '@/data/dashboard';
import { compactNumber, downloadCsv, formatCurrency, relativeTime } from '@/utils/format';
import './home.css';

const { Text } = Typography;

const ORDER_STATUS = {
  paid: { tone: 'green', label: 'Paid' },
  shipped: { tone: 'blue', label: 'Shipped' },
  pending: { tone: 'amber', label: 'Pending' },
  refunded: { tone: 'gray', label: 'Refunded' },
};

const greetingKey = (hour) => {
  if (hour < 12) return 'page.home.morning';
  if (hour < 18) return 'page.home.afternoon';
  return 'page.home.evening';
};

/** A compact legend that sits above the plot instead of under the axis. */
const renderLegend = ({ payload = [] }) => (
  <ul className="home-legend">
    {payload.map((entry) => (
      <li key={entry.value}>
        <span className="home-legend__swatch" style={{ background: entry.color }} />
        {entry.value}
      </li>
    ))}
  </ul>
);

/** The to do list in the corner. Local state only, so it is fully interactive. */
const TaskCard = () => {
  const [tasks, setTasks] = useState(DASHBOARD_TASKS);
  const [draft, setDraft] = useState('');
  const open = tasks.filter((task) => !task.done).length;

  const addTask = () => {
    const title = draft.trim();
    if (!title) return;
    setTasks((list) => [{ id: `t-${Date.now()}`, title, due: 'Today', done: false }, ...list]);
    setDraft('');
  };

  return (
    <Card
      title="My tasks"
      extra={<span className="home-count">{open} open</span>}
      style={{ height: '100%' }}
    >
      <Space.Compact style={{ width: '100%', marginBottom: 8 }}>
        <Input
          placeholder="Add a task and press Enter"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onPressEnter={addTask}
          aria-label="New task"
        />
        <Button icon={<PlusOutlined />} onClick={addTask} aria-label="Add task" />
      </Space.Compact>
      <ul className="vd-plain-list">
        {tasks.map((task) => (
          <li key={task.id} className="home-task">
            <Checkbox
              checked={task.done}
              onChange={() =>
                setTasks((list) =>
                  list.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item))
                )
              }
            >
              <span className={task.done ? 'home-task__title home-task__title--done' : undefined}>
                {task.title}
              </span>
            </Checkbox>
            <span
              className={`home-pill home-pill--plain vd-tone--${
                task.due === 'Today' && !task.done ? 'amber' : 'gray'
              }`}
            >
              {task.due}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
};

const Home = () => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { user } = useAuth();
  const { token } = theme.useToken();
  const chart = useChartTheme();
  const [range, setRange] = useState('30d');

  const load = useCallback(() => getDashboard({ range }), [range]);
  const { data, loading, error, refresh } = useAsync(load);

  const firstName = user?.firstName || user?.name?.split(' ')[0] || 'there';
  const title = t(greetingKey(new Date().getHours()), { name: firstName });

  const orderColumns = [
    {
      title: 'Customer',
      dataIndex: 'customer',
      key: 'customer',
      render: (name, record) => (
        <Flex align="center" gap={12}>
          <UserAvatar name={name} size={32} />
          <div style={{ minWidth: 0 }}>
            <div className="home-cell-title">{name}</div>
            <Text type="secondary" className="home-cell-sub">
              {record.id}
            </Text>
          </div>
        </Flex>
      ),
    },
    {
      title: 'Product',
      dataIndex: 'product',
      key: 'product',
      responsive: ['lg'],
      render: (product) => <Text>{product}</Text>,
    },
    {
      title: 'Placed',
      dataIndex: 'minutesAgo',
      key: 'minutesAgo',
      responsive: ['md'],
      render: (minutes) => <Text type="secondary">{relativeTime(minutes)}</Text>,
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      align: 'end',
      render: (amount) => <span className="home-amount">{formatCurrency(amount)}</span>,
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const config = ORDER_STATUS[status];
        return <span className={`home-pill vd-tone--${config.tone}`}>{config.label}</span>;
      },
    },
  ];

  const exportOrders = () => {
    downloadCsv(`vitedash-orders-${range}.csv`, data?.orders || [], [
      { key: 'id', title: 'Order' },
      { key: 'customer', title: 'Customer' },
      { key: 'email', title: 'Email' },
      { key: 'product', title: 'Product' },
      { key: 'amount', title: 'Amount (USD)' },
      { key: 'status', title: 'Status' },
    ]);
    message.success('Orders exported as CSV');
  };

  const header = (
    <PageHeader
      title={title}
      subtitle={t('page.home.subtitle')}
      extra={
        <>
          <Segmented
            value={range}
            onChange={setRange}
            options={[
              { value: '7d', label: '7D' },
              { value: '30d', label: '30D' },
              { value: '12m', label: '12M' },
            ]}
            aria-label="Reporting period"
          />
          <Button icon={<DownloadOutlined />} onClick={exportOrders} disabled={!data}>
            Export
          </Button>
        </>
      }
    />
  );

  if (error) {
    return (
      <>
        {header}
        <ErrorState error={error} onRetry={refresh} />
      </>
    );
  }

  const kpis = data?.kpis;
  const trendLabel = `vs previous ${range === '12m' ? 'year' : 'period'}`;
  const channelTotal = data?.channels.reduce((total, item) => total + item.value, 0) || 0;
  const topRevenue = data?.topProducts[0]?.revenue || 1;

  return (
    <>
      {header}

      <Row gutter={[16, 16]} className="home-kpis">
        <Col xs={12} xl={6}>
          <StatCard
            loading={loading}
            title="Revenue"
            value={kpis?.revenue.value ?? 0}
            prefix="$"
            trend={kpis?.revenue.trend}
            trendLabel={trendLabel}
            sparkline={kpis?.revenue.series}
            icon={<DollarOutlined />}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            loading={loading}
            title="Orders"
            value={kpis?.orders.value ?? 0}
            trend={kpis?.orders.trend}
            trendLabel={trendLabel}
            sparkline={kpis?.orders.series}
            accent={chart.series[1]}
            icon={<ShoppingCartOutlined />}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            loading={loading}
            title="New customers"
            value={kpis?.customers.value ?? 0}
            trend={kpis?.customers.trend}
            trendLabel={trendLabel}
            sparkline={kpis?.customers.series}
            accent={chart.series[3]}
            icon={<UserAddOutlined />}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            loading={loading}
            title="Conversion rate"
            value={kpis?.conversion.value ?? 0}
            precision={2}
            suffix="%"
            trend={kpis?.conversion.trend}
            trendLabel={trendLabel}
            sparkline={kpis?.conversion.series}
            accent={chart.series[2]}
            icon={<PercentageOutlined />}
          />
        </Col>
      </Row>

      {/* Below xl the cards pair up by height (channels with goals, activity
          with tasks). At xl the `order` values move goals down to the last row
          so the table sits beside the equally tall product ranking. */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={16} className="home-stretch">
          <ChartCard
            loading={loading}
            title="Revenue overview"
            subtitle={`Revenue against expenses, ${data?.rangeLabel.toLowerCase() ?? ''}`}
            height={334}
          >
            <ComposedChart
              data={data?.revenueSeries || []}
              margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="homeRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chart.series[0]} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={chart.series[0]} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...chart.gridProps} />
              <XAxis dataKey="label" {...chart.axisProps} minTickGap={20} dy={6} />
              <YAxis {...chart.axisProps} width={44} tickFormatter={compactNumber} />
              <Tooltip
                content={<ChartTooltip formatter={(value) => formatCurrency(value)} />}
                cursor={{ stroke: chart.border, strokeWidth: 1 }}
              />
              <Legend
                verticalAlign="top"
                align="right"
                height={36}
                itemSorter={null}
                content={renderLegend}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke={chart.series[0]}
                strokeWidth={2}
                fill="url(#homeRevenue)"
                activeDot={{ r: 4, strokeWidth: 2, stroke: token.colorBgContainer }}
              />
              <Line
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke={chart.series[2]}
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: token.colorBgContainer }}
              />
            </ComposedChart>
          </ChartCard>
        </Col>

        <Col xs={24} md={12} xl={8}>
          <Card title="Sales by channel" style={{ height: '100%' }}>
            {loading || !data ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : (
              <>
                <div dir="ltr" className="home-donut">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.channels}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={64}
                        outerRadius={86}
                        paddingAngle={2}
                        cornerRadius={4}
                        stroke="none"
                      >
                        {data.channels.map((entry, index) => (
                          <Cell key={entry.name} fill={chart.series[index]} />
                        ))}
                      </Pie>
                      <Tooltip
                        content={<ChartTooltip formatter={(value) => formatCurrency(value)} />}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="home-donut__label" aria-hidden="true">
                    <span className="home-donut__caption">Total sales</span>
                    <span className="home-donut__value vd-num">${compactNumber(channelTotal)}</span>
                  </div>
                </div>
                <ul className="vd-plain-list home-channels">
                  {data.channels.map((channel, index) => (
                    <li key={channel.name} className="vd-legend-row">
                      <span
                        className="vd-legend-row__swatch"
                        style={{ background: chart.series[index] }}
                      />
                      <span className="vd-legend-row__label">{channel.name}</span>
                      <Text type="secondary" className="vd-num">
                        {Math.round((channel.value / channelTotal) * 100)}%
                      </Text>
                      <span className="home-amount home-channels__value">
                        {formatCurrency(channel.value)}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        </Col>

        <Col xs={24} md={12} xl={{ span: 8, order: 2 }}>
          <Card title="Monthly goals" className="home-fill-card">
            {loading || !data ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : (
              <ul className="vd-plain-list home-goals">
                {data.goals.map((goal, index) => {
                  const percent = Math.round((goal.current / goal.target) * 100);
                  const format = (value) =>
                    goal.currency ? formatCurrency(value) : `${value}${goal.suffix || ''}`;
                  return (
                    <li key={goal.key} className="home-goal">
                      <Progress
                        type="circle"
                        percent={percent}
                        size={56}
                        strokeWidth={9}
                        strokeColor={chart.series[index]}
                        railColor={token.colorFillSecondary}
                        status="normal"
                        format={(value) => <span className="home-goal__percent">{value}%</span>}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <Text strong style={{ display: 'block' }}>
                          {goal.label}
                        </Text>
                        <Text type="secondary" className="home-cell-sub vd-num">
                          {format(goal.current)} of {format(goal.target)}
                        </Text>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </Col>

        <Col xs={24} xl={{ span: 16, order: 1 }}>
          <Card
            title="Recent orders"
            extra={
              <Link to="/dashboard/invoices" className="home-link">
                View all <ArrowRightOutlined />
              </Link>
            }
            style={{ height: '100%' }}
            styles={{ body: { paddingBlock: 8 } }}
          >
            <Table
              rowKey="id"
              size="middle"
              loading={loading}
              columns={orderColumns}
              dataSource={data?.orders || []}
              pagination={false}
              scroll={{ x: 'max-content' }}
            />
          </Card>
        </Col>

        <Col xs={24} xl={{ span: 8, order: 1 }}>
          <Card title="Top products" style={{ height: '100%' }}>
            {loading || !data ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : (
              <ol className="vd-plain-list">
                {data.topProducts.map((product, index) => (
                  <li key={product.name} className="home-rank">
                    <span className="home-rank__index" aria-hidden="true">
                      {index + 1}
                    </span>
                    <div className="home-rank__body">
                      <Flex justify="space-between" gap={8}>
                        <Text strong ellipsis>
                          {product.name}
                        </Text>
                        <span className="home-amount">{formatCurrency(product.revenue)}</span>
                      </Flex>
                      <Flex justify="space-between" gap={8}>
                        <Text type="secondary" className="home-cell-sub">
                          {product.category}
                        </Text>
                        <Text type="secondary" className="home-cell-sub vd-num">
                          {product.sold} sold
                        </Text>
                      </Flex>
                      <Progress
                        percent={Math.round((product.revenue / topRevenue) * 100)}
                        showInfo={false}
                        size={{ height: 4 }}
                        status="normal"
                        strokeColor={token.colorPrimary}
                        railColor={token.colorFillSecondary}
                        style={{ margin: '6px 0 0' }}
                      />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </Col>

        <Col xs={24} md={12} xl={{ span: 8, order: 2 }}>
          <Card
            title="Recent activity"
            extra={
              <Link to="/dashboard/activity" className="home-link">
                Audit log <ArrowRightOutlined />
              </Link>
            }
            style={{ height: '100%' }}
          >
            {loading || !data ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : (
              <Timeline
                className="home-timeline"
                items={data.activity.map((item) => ({
                  key: item.id,
                  color: item.color,
                  content: (
                    <>
                      <Text>{item.text}</Text>
                      <Text type="secondary" className="home-cell-sub" style={{ display: 'block' }}>
                        {relativeTime(item.minutesAgo)}
                      </Text>
                    </>
                  ),
                }))}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} md={12} xl={{ span: 8, order: 2 }}>
          <TaskCard />
        </Col>
      </Row>
    </>
  );
};

export default Home;
