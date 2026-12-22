import { useCallback, useState } from 'react';
import { Col, Row, Segmented, theme } from 'antd';
import { DollarOutlined, PercentageOutlined, RiseOutlined, TeamOutlined } from '@ant-design/icons';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Label,
  LabelList,
  Legend,
  Line,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import ErrorState from '@/components/ErrorState';
import ChartCard, { ChartTooltip } from '@/components/charts/ChartCard';
import { useChartTheme } from '@/components/charts/useChartTheme';
import { useAsync } from '@/hooks/useAsync';
import { getChartData } from '@/services/insightsService';
import { compactNumber, formatCurrency } from '@/utils/format';
import './charts.css';

const money = (value) => formatCurrency(value);

/** One legend for every chart on the page: small swatches, top right. */
const renderLegend = ({ payload = [] }) => (
  <ul className="charts-legend">
    {payload.map((entry) => (
      <li key={entry.value}>
        <span
          className={
            entry.type === 'line' ? 'charts-legend__swatch--line' : 'charts-legend__swatch'
          }
          style={{ background: entry.color }}
        />
        {entry.value}
      </li>
    ))}
  </ul>
);

const legendProps = {
  verticalAlign: 'top',
  align: 'right',
  height: 36,
  itemSorter: null,
  content: renderLegend,
};

const Charts = () => {
  const { t } = useTranslation();
  const { token } = theme.useToken();
  const chart = useChartTheme();
  const [range, setRange] = useState('12m');

  // useCallback matters here: without it a new function every render would make
  // useAsync refetch forever.
  const load = useCallback(() => getChartData({ range }), [range]);
  const { data, loading, error, refresh } = useAsync(load);

  if (error) {
    return (
      <>
        <PageHeader title={t('page.charts.title')} subtitle={t('page.charts.subtitle')} />
        <ErrorState error={error} onRetry={refresh} />
      </>
    );
  }

  const totals = data?.totals;
  const revenue = data?.revenue || [];
  const sources = data?.sources || [];
  const funnel = data?.funnel || [];
  const sourceTotal = sources.reduce((sum, item) => sum + item.value, 0);
  const averageProfit = revenue.length
    ? revenue.reduce((sum, row) => sum + row.profit, 0) / revenue.length
    : 0;
  // Red reads as an error, so the fifth slice takes pink from the accent palette.
  const sourceColors = [...chart.series.slice(0, 4), '#d6409f'];
  const activeDot = { r: 4, strokeWidth: 2, stroke: token.colorBgContainer };
  const barCursor = { fill: token.colorFillTertiary };

  /** The donut legend lists each slice with its share, in two columns. */
  const renderSourceLegend = ({ payload = [] }) => (
    <ul className="charts-legend charts-legend--grid">
      {payload.map((entry) => (
        <li key={entry.value}>
          <span className="charts-legend__swatch" style={{ background: entry.color }} />
          <span className="charts-legend__label">{entry.value}</span>
          <span className="charts-legend__value">
            {sourceTotal ? Math.round((entry.payload.value / sourceTotal) * 100) : 0}%
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <PageHeader
        title={t('page.charts.title')}
        subtitle={t('page.charts.subtitle')}
        extra={
          <Segmented
            value={range}
            onChange={setRange}
            aria-label="Reporting period"
            options={[
              { value: '6m', label: '6 months' },
              { value: '12m', label: '12 months' },
            ]}
          />
        }
      />

      <Row gutter={[16, 16]} className="charts-kpis">
        <Col xs={12} xl={6}>
          <StatCard
            loading={loading}
            title="Revenue"
            value={totals?.revenue ?? 0}
            prefix="$"
            trend={18.2}
            trendLabel="vs last period"
            sparkline={revenue.map((row) => row.revenue)}
            icon={<DollarOutlined />}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            loading={loading}
            title="Profit"
            value={totals?.profit ?? 0}
            prefix="$"
            trend={12.7}
            trendLabel="vs last period"
            sparkline={revenue.map((row) => row.profit)}
            accent={chart.series[1]}
            icon={<RiseOutlined />}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            loading={loading}
            title="Weekly visitors"
            value={totals?.visitors ?? 0}
            trend={-3.4}
            trendLabel="vs last week"
            sparkline={(data?.visitors || []).map((row) => row.visitors)}
            accent={chart.series[3]}
            icon={<TeamOutlined />}
          />
        </Col>
        <Col xs={12} xl={6}>
          <StatCard
            loading={loading}
            title="Conversion rate"
            value={totals?.conversionRate ?? 0}
            precision={1}
            suffix="%"
            trend={0.8}
            trendLabel="vs last period"
            accent={chart.series[2]}
            icon={<PercentageOutlined />}
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]} className="charts-grid" style={{ marginTop: 16 }}>
        <Col xs={24} xl={16}>
          <ChartCard
            loading={loading}
            title="Revenue and expenses"
            subtitle="Monthly totals for the selected range"
            height={320}
          >
            <ComposedChart data={revenue} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chart.series[0]} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={chart.series[0]} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...chart.gridProps} />
              <XAxis dataKey="month" {...chart.axisProps} dy={6} />
              <YAxis {...chart.axisProps} width={44} tickFormatter={compactNumber} />
              <Tooltip
                content={<ChartTooltip formatter={money} />}
                cursor={{ stroke: chart.border, strokeWidth: 1 }}
              />
              <Legend {...legendProps} />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke={chart.series[0]}
                fill="url(#fillRevenue)"
                strokeWidth={2}
                activeDot={activeDot}
              />
              <Line
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke={chart.series[2]}
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={false}
                activeDot={activeDot}
              />
            </ComposedChart>
          </ChartCard>
        </Col>

        <Col xs={24} md={12} xl={8}>
          <ChartCard
            loading={loading}
            title="Traffic sources"
            subtitle="Sessions in the last 30 days"
            height={320}
          >
            <PieChart>
              <Tooltip content={<ChartTooltip formatter={(value) => value.toLocaleString()} />} />
              <Legend verticalAlign="bottom" itemSorter={null} content={renderSourceLegend} />
              <Pie
                data={sources}
                dataKey="value"
                nameKey="name"
                innerRadius={64}
                outerRadius={88}
                paddingAngle={2}
                cornerRadius={4}
                stroke="none"
              >
                {sources.map((entry, index) => (
                  <Cell key={entry.name} fill={sourceColors[index % sourceColors.length]} />
                ))}
                <Label
                  position="center"
                  content={({ viewBox }) => (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                      <tspan x={viewBox.cx} dy="-0.4em" fill={chart.axis} fontSize={12}>
                        Sessions
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        dy="1.5em"
                        fill={chart.text}
                        fontSize={22}
                        fontWeight={650}
                      >
                        {compactNumber(sourceTotal)}
                      </tspan>
                    </text>
                  )}
                />
              </Pie>
            </PieChart>
          </ChartCard>
        </Col>

        <Col xs={24} md={12} xl={12}>
          <ChartCard
            loading={loading}
            title="Visitors this week"
            subtitle="Unique visitors against total page views"
            height={300}
          >
            <BarChart
              data={data?.visitors || []}
              margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid {...chart.gridProps} />
              <XAxis dataKey="day" {...chart.axisProps} dy={6} />
              <YAxis {...chart.axisProps} width={40} tickFormatter={compactNumber} />
              <Tooltip
                content={<ChartTooltip formatter={(value) => value.toLocaleString()} />}
                cursor={barCursor}
              />
              <Legend {...legendProps} />
              <Bar
                dataKey="visitors"
                name="Visitors"
                fill={chart.series[0]}
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
              />
              <Bar
                dataKey="pageViews"
                name="Page views"
                fill={chart.series[1]}
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
              />
            </BarChart>
          </ChartCard>
        </Col>

        <Col xs={24} xl={12}>
          <ChartCard
            loading={loading}
            title="Conversion funnel"
            subtitle="From first visit through to renewal"
            height={300}
          >
            <BarChart
              layout="vertical"
              data={funnel}
              margin={{ top: 4, right: 48, left: 4, bottom: 0 }}
              barCategoryGap={10}
            >
              <CartesianGrid {...chart.gridProps} horizontal={false} vertical />
              <XAxis type="number" {...chart.axisProps} tickFormatter={compactNumber} />
              <YAxis type="category" dataKey="stage" width={84} {...chart.axisProps} />
              <Tooltip
                content={<ChartTooltip formatter={(value) => value.toLocaleString()} />}
                cursor={barCursor}
              />
              <Bar dataKey="value" name="Users" radius={[0, 4, 4, 0]} maxBarSize={30}>
                {funnel.map((entry, index) => (
                  <Cell
                    key={entry.stage}
                    fill={chart.series[0]}
                    fillOpacity={1 - index * (0.6 / Math.max(1, funnel.length - 1))}
                  />
                ))}
                <LabelList
                  dataKey="value"
                  position="right"
                  formatter={compactNumber}
                  fill={chart.text}
                  fontSize={12}
                  fontWeight={600}
                />
              </Bar>
            </BarChart>
          </ChartCard>
        </Col>

        <Col xs={24} md={12} xl={12}>
          <ChartCard
            loading={loading}
            title="Team performance"
            subtitle="Current score against target"
            height={320}
          >
            <RadarChart data={data?.performance || []} outerRadius="68%">
              <PolarGrid stroke={chart.grid} />
              <PolarAngleAxis dataKey="area" tick={{ fill: chart.axis, fontSize: 12 }} />
              <Tooltip content={<ChartTooltip />} />
              <Legend {...legendProps} />
              <Radar
                name="Current"
                dataKey="current"
                stroke={chart.series[0]}
                strokeWidth={2}
                fill={chart.series[0]}
                fillOpacity={0.2}
              />
              <Radar
                name="Target"
                dataKey="target"
                stroke={chart.series[1]}
                strokeWidth={2}
                strokeDasharray="5 4"
                fill={chart.series[1]}
                fillOpacity={0}
              />
            </RadarChart>
          </ChartCard>
        </Col>

        <Col xs={24} md={12} xl={12}>
          <ChartCard
            loading={loading}
            title="Profit trend"
            subtitle="Monthly profit, dashed line is the average"
            height={320}
          >
            <AreaChart data={revenue} margin={{ top: 16, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="fillProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chart.series[1]} stopOpacity={0.24} />
                  <stop offset="100%" stopColor={chart.series[1]} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...chart.gridProps} />
              <XAxis dataKey="month" {...chart.axisProps} dy={6} />
              <YAxis {...chart.axisProps} width={44} tickFormatter={compactNumber} />
              <Tooltip
                content={<ChartTooltip formatter={money} />}
                cursor={{ stroke: chart.border, strokeWidth: 1 }}
              />
              <ReferenceLine
                y={averageProfit}
                stroke={chart.axis}
                strokeDasharray="4 4"
                ifOverflow="extendDomain"
              />
              <Area
                type="monotone"
                dataKey="profit"
                name="Profit"
                stroke={chart.series[1]}
                fill="url(#fillProfit)"
                strokeWidth={2}
                activeDot={activeDot}
              />
            </AreaChart>
          </ChartCard>
        </Col>
      </Row>
    </>
  );
};

export default Charts;
