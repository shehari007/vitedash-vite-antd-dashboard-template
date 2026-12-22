import { useMemo, useState } from 'react';
import { App, Button, Card, Col, Row, Segmented, Table, Typography, theme } from 'antd';
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DesktopOutlined,
  DownloadOutlined,
  EyeOutlined,
  FieldTimeOutlined,
  FileTextOutlined,
  GlobalOutlined,
  LinkOutlined,
  MobileOutlined,
  PercentageOutlined,
  RollbackOutlined,
  SearchOutlined,
  ShareAltOutlined,
  TabletOutlined,
} from '@ant-design/icons';
import {
  Bar,
  BarChart,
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
import ChartCard, { ChartTooltip } from '@/components/charts/ChartCard';
import { useChartTheme } from '@/components/charts/useChartTheme';
import { compactNumber, downloadCsv } from '@/utils/format';
import './analytics.css';

const { Text } = Typography;

/** A deterministic wobbly line, so each tile gets a believable sparkline. */
const wave = (seed, base, growth = 0.2, length = 14) =>
  Array.from(
    { length },
    (_, index) =>
      base *
      (1 + (growth * index) / (length - 1)) *
      (1 + 0.05 * Math.sin(index * 1.3 + seed) + 0.03 * Math.sin(index * 2.9 + seed * 2))
  );

/**
 * Everything the period switch changes. Counts scale with the window, rates
 * and shares drift a little, so the toggle visibly does something.
 */
const RANGES = {
  '7d': {
    compare: 'vs previous 7 days',
    scale: 1,
    pageViews: { value: 128430, trend: 18 },
    bounce: { value: 34.6, trend: -4 },
    session: { value: 252, trend: 6 },
    conversion: { value: 3.8, trend: 1.2 },
    sessions: 42800,
    visitorsFactor: 1,
  },
  '30d': {
    compare: 'vs previous 30 days',
    scale: 4.3,
    pageViews: { value: 548200, trend: 12.4 },
    bounce: { value: 36.1, trend: -2.1 },
    session: { value: 238, trend: 3.2 },
    conversion: { value: 3.6, trend: 0.8 },
    sessions: 183600,
    visitorsFactor: 0.94,
  },
  '90d': {
    compare: 'vs previous 90 days',
    scale: 12.6,
    pageViews: { value: 1604900, trend: 21.7 },
    bounce: { value: 37.4, trend: 1.5 },
    session: { value: 231, trend: -1.8 },
    conversion: { value: 3.4, trend: 0.4 },
    sessions: 534900,
    visitorsFactor: 0.9,
  },
};

const trafficSources = [
  { label: 'Organic search', share: 42, tone: 'blue', icon: <SearchOutlined /> },
  { label: 'Direct', share: 26, tone: 'cyan', icon: <GlobalOutlined /> },
  { label: 'Social media', share: 18, tone: 'amber', icon: <ShareAltOutlined /> },
  { label: 'Referral', share: 14, tone: 'violet', icon: <LinkOutlined /> },
];

const weeklyVisitors = [
  { day: 'Mon', current: 6200, previous: 5400 },
  { day: 'Tue', current: 7400, previous: 6100 },
  { day: 'Wed', current: 5800, previous: 6000 },
  { day: 'Thu', current: 8800, previous: 7200 },
  { day: 'Fri', current: 9500, previous: 8100 },
  { day: 'Sat', current: 4700, previous: 4300 },
  { day: 'Sun', current: 4000, previous: 3900 },
];

const deviceBreakdown = [
  { label: 'Desktop', share: 58, tone: 'blue', icon: <DesktopOutlined /> },
  { label: 'Mobile', share: 34, tone: 'cyan', icon: <MobileOutlined /> },
  { label: 'Tablet', share: 8, tone: 'amber', icon: <TabletOutlined /> },
];

const funnelStages = [
  { label: 'Visitors', value: 12400 },
  { label: 'Product views', value: 8200 },
  { label: 'Added to cart', value: 3100 },
  { label: 'Checkout started', value: 1850 },
  { label: 'Purchased', value: 980 },
];

const topPages = [
  { key: '1', page: '/dashboard/home', views: 18420, avgTime: '3m 42s', bounce: 28, trend: 12 },
  { key: '2', page: '/pricing', views: 12980, avgTime: '2m 05s', bounce: 41, trend: -6 },
  { key: '3', page: '/dashboard/analytics', views: 9410, avgTime: '4m 18s', bounce: 22, trend: 9 },
  { key: '4', page: '/signup', views: 7635, avgTime: '1m 32s', bounce: 55, trend: -3 },
  { key: '5', page: '/dashboard/users', views: 5220, avgTime: '3m 05s', bounce: 30, trend: 4 },
];

const formatDuration = (seconds) =>
  `${Math.floor(seconds / 60)}m ${String(Math.round(seconds % 60)).padStart(2, '0')}s`;

const renderLegend = ({ payload = [] }) => (
  <ul className="analytics-legend">
    {payload.map((entry) => (
      <li key={entry.value}>
        <span
          className="analytics-legend__swatch"
          style={{ background: entry.color, opacity: entry.payload?.fillOpacity ?? 1 }}
        />
        {entry.value}
      </li>
    ))}
  </ul>
);

const Trend = ({ value }) => (
  <span className={`analytics-trend vd-tone--${value >= 0 ? 'green' : 'red'}`}>
    {value >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
    {Math.abs(value)}%
  </span>
);

const Analytics = () => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { token } = theme.useToken();
  const chart = useChartTheme();
  const [range, setRange] = useState('7d');
  const config = RANGES[range];

  const visitors = useMemo(
    () =>
      weeklyVisitors.map((entry) => ({
        ...entry,
        current: Math.round(entry.current * config.visitorsFactor),
      })),
    [config.visitorsFactor]
  );

  const pages = useMemo(
    () => topPages.map((row) => ({ ...row, views: Math.round(row.views * config.scale) })),
    [config.scale]
  );

  const funnelTop = funnelStages[0].value * config.scale;

  const topPageColumns = [
    {
      title: 'Page',
      dataIndex: 'page',
      key: 'page',
      render: (page) => (
        <span className="analytics-page">
          <FileTextOutlined aria-hidden="true" />
          <span className="analytics-page__path">{page}</span>
        </span>
      ),
    },
    {
      title: 'Views',
      dataIndex: 'views',
      key: 'views',
      align: 'end',
      width: 100,
      sorter: (a, b) => a.views - b.views,
      defaultSortOrder: 'descend',
      render: (views) => <span className="analytics-strong vd-num">{views.toLocaleString()}</span>,
    },
    {
      title: 'Avg. time',
      dataIndex: 'avgTime',
      key: 'avgTime',
      align: 'end',
      width: 100,
      responsive: ['xl'],
      render: (value) => (
        <Text type="secondary" className="vd-num">
          {value}
        </Text>
      ),
    },
    {
      title: 'Bounce rate',
      dataIndex: 'bounce',
      key: 'bounce',
      width: 170,
      responsive: ['sm'],
      sorter: (a, b) => a.bounce - b.bounce,
      render: (bounce) => (
        <span className="analytics-meter">
          <span className="analytics-meter__track" aria-hidden="true">
            <span className="analytics-meter__bar" style={{ width: `${bounce}%` }} />
          </span>
          <span className="vd-num">{bounce}%</span>
        </span>
      ),
    },
    {
      title: 'Trend',
      dataIndex: 'trend',
      key: 'trend',
      align: 'end',
      width: 100,
      sorter: (a, b) => a.trend - b.trend,
      render: (trend) => <Trend value={trend} />,
    },
  ];

  const exportPages = () => {
    downloadCsv(`vitedash-top-pages-${range}.csv`, pages, [
      { key: 'page', title: 'Page' },
      { key: 'views', title: 'Views' },
      { key: 'avgTime', title: 'Avg. time' },
      { key: 'bounce', title: 'Bounce rate (%)' },
      { key: 'trend', title: 'Trend (%)' },
    ]);
    message.success('Top pages exported as CSV');
  };

  return (
    <>
      <PageHeader
        title={t('page.analytics.title')}
        subtitle={t('page.analytics.subtitle')}
        extra={
          <Segmented
            value={range}
            onChange={setRange}
            aria-label="Reporting period"
            options={[
              { label: '7 days', value: '7d' },
              { label: '30 days', value: '30d' },
              { label: '90 days', value: '90d' },
            ]}
          />
        }
      />

      <Row gutter={[16, 16]} className="analytics-kpis">
        <Col xs={12} xl={6}>
          <StatCard
            title="Page views"
            value={config.pageViews.value}
            trend={config.pageViews.trend}
            trendLabel={config.compare}
            sparkline={wave(1, config.pageViews.value, 0.25)}
            icon={<EyeOutlined />}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Bounce rate"
            value={config.bounce.value}
            precision={1}
            suffix="%"
            trend={config.bounce.trend}
            invertTrend
            trendLabel={config.compare}
            sparkline={wave(4, config.bounce.value, config.bounce.trend / 100)}
            accent={chart.series[2]}
            icon={<RollbackOutlined />}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Avg. session"
            value={config.session.value}
            formatter={(value) => formatDuration(Number(value))}
            trend={config.session.trend}
            trendLabel={config.compare}
            sparkline={wave(7, config.session.value, config.session.trend / 100)}
            accent={chart.series[1]}
            icon={<FieldTimeOutlined />}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            title="Conversion rate"
            value={config.conversion.value}
            precision={1}
            suffix="%"
            trend={config.conversion.trend}
            trendLabel={config.compare}
            sparkline={wave(2, config.conversion.value, 0.12)}
            accent={chart.series[3]}
            icon={<PercentageOutlined />}
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={16} className="analytics-stretch">
          <ChartCard
            title="Visitors by weekday"
            subtitle="Daily average against the previous period"
            height={346}
          >
            <BarChart data={visitors} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barGap={4}>
              <CartesianGrid {...chart.gridProps} />
              <XAxis dataKey="day" {...chart.axisProps} dy={6} />
              <YAxis {...chart.axisProps} width={40} tickFormatter={compactNumber} />
              <Tooltip
                content={<ChartTooltip formatter={(value) => value.toLocaleString()} />}
                cursor={{ fill: token.colorFillTertiary }}
              />
              <Legend
                verticalAlign="top"
                align="right"
                height={36}
                itemSorter={null}
                content={renderLegend}
              />
              <Bar
                dataKey="current"
                name="This period"
                fill={chart.series[0]}
                radius={[4, 4, 0, 0]}
                maxBarSize={22}
              />
              <Bar
                dataKey="previous"
                name="Previous period"
                fill={chart.series[0]}
                fillOpacity={0.28}
                radius={[4, 4, 0, 0]}
                maxBarSize={22}
              />
            </BarChart>
          </ChartCard>
        </Col>

        <Col xs={24} xl={8}>
          <Card title="Device breakdown" style={{ height: '100%' }}>
            <div className="analytics-devices">
              <div dir="ltr" className="analytics-donut">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={deviceBreakdown}
                      dataKey="share"
                      nameKey="label"
                      innerRadius={58}
                      outerRadius={78}
                      paddingAngle={2}
                      cornerRadius={4}
                      stroke="none"
                    >
                      {deviceBreakdown.map((device, index) => (
                        <Cell key={device.label} fill={chart.series[index]} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip formatter={(value) => `${value}%`} />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="analytics-donut__label" aria-hidden="true">
                  <span className="analytics-donut__caption">Sessions</span>
                  <span className="analytics-donut__value vd-num">
                    {compactNumber(config.sessions)}
                  </span>
                </div>
              </div>

              <ul className="vd-plain-list analytics-devices__list">
                {deviceBreakdown.map((device) => (
                  <li key={device.label} className="analytics-row">
                    <span className={`analytics-tile vd-tone--${device.tone}`} aria-hidden="true">
                      {device.icon}
                    </span>
                    <span className="analytics-row__label">
                      {device.label}
                      <Text type="secondary" className="analytics-row__sub vd-num">
                        {Math.round((config.sessions * device.share) / 100).toLocaleString()}{' '}
                        sessions
                      </Text>
                    </span>
                    <span className="analytics-strong">{device.share}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="Traffic sources" style={{ height: '100%' }}>
            <ul className="vd-plain-list analytics-sources">
              {trafficSources.map((source, index) => (
                <li key={source.label} className="analytics-source">
                  <div className="analytics-row">
                    <span className={`analytics-tile vd-tone--${source.tone}`} aria-hidden="true">
                      {source.icon}
                    </span>
                    <span className="analytics-row__label">{source.label}</span>
                    <Text type="secondary" className="vd-num">
                      {Math.round((config.sessions * source.share) / 100).toLocaleString()}
                    </Text>
                    <span className="analytics-strong analytics-source__share">
                      {source.share}%
                    </span>
                  </div>
                  <div className="analytics-bar" aria-hidden="true">
                    <span
                      className="analytics-bar__fill"
                      style={{ width: `${source.share}%`, background: chart.series[index] }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title="Conversion funnel"
            extra={
              <Text type="secondary" className="analytics-extra">
                {((funnelStages.at(-1).value / funnelStages[0].value) * 100).toFixed(1)}% overall
              </Text>
            }
            style={{ height: '100%' }}
          >
            <ol className="vd-plain-list analytics-funnel">
              {funnelStages.map((stage, index) => {
                const value = Math.round(stage.value * config.scale);
                const share = (value / funnelTop) * 100;
                const previous = index > 0 ? funnelStages[index - 1].value : null;
                return (
                  <li key={stage.label} className="analytics-funnel__step">
                    <div className="analytics-funnel__head">
                      <span className="analytics-funnel__index" aria-hidden="true">
                        {index + 1}
                      </span>
                      <span className="analytics-row__label">{stage.label}</span>
                      {previous && (
                        <Text type="secondary" className="analytics-funnel__step-rate vd-num">
                          {Math.round((stage.value / previous) * 100)}% from previous
                        </Text>
                      )}
                      <span className="analytics-strong">{value.toLocaleString()}</span>
                    </div>
                    <div className="analytics-bar analytics-bar--thick" aria-hidden="true">
                      <span
                        className="analytics-bar__fill"
                        style={{
                          width: `${Math.max(share, 2)}%`,
                          background: chart.series[0],
                          opacity: 1 - index * 0.14,
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </Col>

        <Col span={24}>
          <Card
            title="Top pages"
            extra={
              <Button size="small" icon={<DownloadOutlined />} onClick={exportPages}>
                Export
              </Button>
            }
            styles={{ body: { paddingBlock: 8 } }}
          >
            <Table
              className="analytics-pages"
              columns={topPageColumns}
              dataSource={pages}
              pagination={false}
              size="middle"
              scroll={{ x: 'max-content' }}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default Analytics;
