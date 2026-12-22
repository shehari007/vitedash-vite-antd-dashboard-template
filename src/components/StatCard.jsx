import { Card, Statistic, theme } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import Sparkline from './Sparkline';
import { hexToRgba } from '@/context/theme-mode-context';

/**
 * The metric tile used across the dashboard pages.
 *
 * `trend` is a signed number: positive renders green with an up arrow,
 * negative renders red with a down arrow, and omitting it hides the row.
 * `sparkline` is an optional array of numbers drawn as a small trend line, and
 * `accent` tints the icon and the line, defaulting to the primary colour.
 *
 *   <StatCard title="Revenue" value={92400} prefix="$" trend={12.4} icon={<DollarOutlined />} />
 *
 * Set `invertTrend` for metrics where going up is bad, such as churn or refund
 * rate, so a rise renders red rather than green.
 */
const StatCard = ({
  title,
  value,
  prefix,
  suffix,
  precision,
  formatter,
  trend,
  trendLabel,
  invertTrend = false,
  icon,
  accent,
  sparkline,
  loading,
}) => {
  const { token } = theme.useToken();
  const color = accent || token.colorPrimary;

  const hasTrend = typeof trend === 'number';
  const isUp = hasTrend && trend >= 0;
  const isGood = invertTrend ? !isUp : isUp;

  return (
    <Card loading={loading} className="vd-stat" styles={{ body: { padding: 20 } }}>
      <div className="vd-stat__top">
        {icon && (
          <span
            className="vd-stat__icon"
            aria-hidden="true"
            style={{
              color,
              background: color.startsWith('#') ? hexToRgba(color, 0.12) : token.colorFillTertiary,
            }}
          >
            {icon}
          </span>
        )}
        <span className="vd-stat__title">{title}</span>
      </div>

      <div className="vd-stat__body">
        <Statistic
          value={value}
          prefix={prefix}
          suffix={suffix}
          precision={precision}
          formatter={formatter}
          className="vd-stat__value"
        />
        {sparkline && (
          <span className="vd-stat__spark">
            <Sparkline data={sparkline} color={color} width={104} height={38} />
          </span>
        )}
      </div>

      {hasTrend && (
        <div className="vd-stat__foot">
          <span className={`vd-stat__trend vd-tone--${isGood ? 'green' : 'red'}`}>
            {isUp ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
            {Math.abs(trend)}%
          </span>
          {trendLabel && <span className="vd-stat__label">{trendLabel}</span>}
        </div>
      )}
    </Card>
  );
};

export default StatCard;
