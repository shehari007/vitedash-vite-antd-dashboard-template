import { useCallback, useMemo, useState } from 'react';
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
  Tag,
  Timeline,
  Typography,
  theme,
} from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  DownloadOutlined,
  PercentageOutlined,
  PlusOutlined,
  RollbackOutlined,
  ShoppingCartOutlined,
  TruckOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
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
  paid: { color: 'success', icon: <CheckCircleOutlined />, label: 'Paid' },
  shipped: { color: 'processing', icon: <TruckOutlined />, label: 'Shipped' },
  pending: { color: 'warning', icon: <ClockCircleOutlined />, label: 'Pending' },
  refunded: { color: 'default', icon: <RollbackOutlined />, label: 'Refunded' },
};

const greetingKey = (hour) => {
  if (hour < 12) return 'page.home.morning';
  if (hour < 18) return 'page.home.afternoon';
  return 'page.home.evening';
};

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
      extra={<Text type="secondary">{open} open</Text>}
      style={{ height: '100%' }}
    >
      <Space.Compact style={{ width: '100%', marginBottom: 12 }}>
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
          <li key={task.id} className="vd-task">
            <Checkbox
              checked={task.done}
              onChange={() =>
                setTasks((list) =>
                  list.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item))
                )
              }
            >
              <span
                className={task.done ? 'vd-task__title vd-task__title--done' : 'vd-task__title'}
              >
                {task.title}
              </span>
            </Checkbox>
            <Tag variant="filled" color={task.due === 'Today' && !task.done ? 'orange' : 'default'}>
              {task.due}
            </Tag>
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

  const firstName = user?.name?.split(' ')[0] || 'there';
  const title = t(greetingKey(new Date().getHours()), { name: firstName });

  const channelColors = useMemo(
    () => [token.colorPrimary, token.colorSuccess, token.colorWarning, '#722ed1'],
    [token.colorPrimary, token.colorSuccess, token.colorWarning]
  );

  const orderColumns = [
    {
      title: 'Customer',
      dataIndex: 'customer',
      key: 'customer',
      render: (name, record) => (
        <Flex align="center" gap={10}>
          <UserAvatar name={name} size={32} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 500 }}>{name}</div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.id}
            </Text>
          </div>
        </Flex>
      ),
    },
    { title: 'Product', dataIndex: 'product', key: 'product', responsive: ['lg'] },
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
      render: (amount) => <Text strong>{formatCurrency(amount)}</Text>,
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const config = ORDER_STATUS[status];
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.label}
          </Tag>
        );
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

  return (
    <>
      {header}

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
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
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            loading={loading}
            title="Orders"
            value={kpis?.orders.value ?? 0}
            trend={kpis?.orders.trend}
            trendLabel={trendLabel}
            sparkline={kpis?.orders.series}
            accent={token.colorSuccess}
            icon={<ShoppingCartOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            loading={loading}
            title="New customers"
            value={kpis?.customers.value ?? 0}
            trend={kpis?.customers.trend}
            trendLabel={trendLabel}
            sparkline={kpis?.customers.series}
            accent="#722ed1"
            icon={<UserAddOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            loading={loading}
            title="Conversion rate"
            value={kpis?.conversion.value ?? 0}
            precision={2}
            suffix="%"
            trend={kpis?.conversion.trend}
            trendLabel={trendLabel}
            sparkline={kpis?.conversion.series}
            accent={token.colorWarning}
            icon={<PercentageOutlined />}
          />
        </Col>

        <Col xs={24} xl={16}>
          <ChartCard
            loading={loading}
            title="Revenue overview"
            subtitle={`Revenue against expenses, ${data?.rangeLabel.toLowerCase() ?? ''}`}
            height={320}
          >
            <AreaChart data={data?.revenueSeries || []} margin={{ top: 8, right: 8, left: 0 }}>
              <defs>
                <linearGradient id="homeRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chart.series[0]} stopOpacity={0.32} />
                  <stop offset="100%" stopColor={chart.series[0]} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="homeExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chart.series[2]} stopOpacity={0.24} />
                  <stop offset="100%" stopColor={chart.series[2]} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...chart.gridProps} />
              <XAxis dataKey="label" {...chart.axisProps} minTickGap={16} />
              <YAxis {...chart.axisProps} width={48} tickFormatter={compactNumber} />
              <Tooltip content={<ChartTooltip formatter={(value) => formatCurrency(value)} />} />
              <Legend wrapperStyle={{ fontSize: 12, color: chart.axis }} />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke={chart.series[0]}
                strokeWidth={2}
                fill="url(#homeRevenue)"
              />
              <Area
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke={chart.series[2]}
                strokeWidth={2}
                fill="url(#homeExpenses)"
              />
            </AreaChart>
          </ChartCard>
        </Col>

        <Col xs={24} md={12} xl={8}>
          <Card title="Sales by channel" style={{ height: '100%' }}>
            {loading || !data ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : (
              <>
                <div dir="ltr" style={{ position: 'relative', height: 200 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.channels}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={62}
                        outerRadius={88}
                        paddingAngle={2}
                        stroke="none"
                      >
                        {data.channels.map((entry, index) => (
                          <Cell key={entry.name} fill={channelColors[index]} />
                        ))}
                      </Pie>
                      <Tooltip
                        content={<ChartTooltip formatter={(value) => formatCurrency(value)} />}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="vd-donut-label" aria-hidden="true">
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Total
                    </Text>
                    <Text strong style={{ fontSize: 18 }}>
                      ${compactNumber(channelTotal)}
                    </Text>
                  </div>
                </div>
                <ul className="vd-plain-list" style={{ marginTop: 12 }}>
                  {data.channels.map((channel, index) => (
                    <li key={channel.name} className="vd-legend-row">
                      <span
                        className="vd-legend-row__swatch"
                        style={{ background: channelColors[index] }}
                      />
                      <span className="vd-legend-row__label">{channel.name}</span>
                      <Text type="secondary">
                        {Math.round((channel.value / channelTotal) * 100)}%
                      </Text>
                      <Text strong style={{ minWidth: 72, textAlign: 'end' }}>
                        {formatCurrency(channel.value)}
                      </Text>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        </Col>

        <Col xs={24} xl={16}>
          <Card
            title="Recent orders"
            extra={<Link to="/dashboard/invoices">View all</Link>}
            style={{ height: '100%' }}
            styles={{ body: { paddingTop: 8 } }}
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

        <Col xs={24} md={12} xl={8}>
          <Card title="Monthly goals" style={{ height: '100%' }}>
            {loading || !data ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : (
              <Flex vertical gap={20}>
                {data.goals.map((goal, index) => {
                  const percent = Math.round((goal.current / goal.target) * 100);
                  const format = (value) =>
                    goal.currency ? formatCurrency(value) : `${value}${goal.suffix || ''}`;
                  return (
                    <Flex key={goal.key} align="center" gap={16}>
                      <Progress
                        type="circle"
                        percent={percent}
                        size={64}
                        strokeColor={channelColors[index]}
                      />
                      <div style={{ minWidth: 0 }}>
                        <Text strong style={{ display: 'block' }}>
                          {goal.label}
                        </Text>
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          {format(goal.current)} of {format(goal.target)}
                        </Text>
                      </div>
                    </Flex>
                  );
                })}
              </Flex>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Top products" style={{ height: '100%' }}>
            {loading || !data ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : (
              <ol className="vd-plain-list">
                {data.topProducts.map((product, index) => {
                  const share = Math.round((product.revenue / data.topProducts[0].revenue) * 100);
                  return (
                    <li key={product.name} className="vd-rank-row">
                      <span className="vd-rank-row__index">{index + 1}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Flex justify="space-between" gap={8}>
                          <Text strong ellipsis>
                            {product.name}
                          </Text>
                          <Text>{formatCurrency(product.revenue)}</Text>
                        </Flex>
                        <Flex justify="space-between" gap={8}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {product.category}
                          </Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {product.sold} sold
                          </Text>
                        </Flex>
                        <Progress percent={share} showInfo={false} size="small" />
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>
        </Col>

        <Col xs={24} md={12} lg={8}>
          <Card
            title="Recent activity"
            extra={<Link to="/dashboard/activity">Audit log</Link>}
            style={{ height: '100%' }}
          >
            {loading || !data ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : (
              <Timeline
                items={data.activity.map((item) => ({
                  key: item.id,
                  color: item.color,
                  content: (
                    <>
                      <Text>{item.text}</Text>
                      <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                        {relativeTime(item.minutesAgo)}
                      </Text>
                    </>
                  ),
                }))}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} md={12} lg={8}>
          <TaskCard />
        </Col>
      </Row>
    </>
  );
};

export default Home;
