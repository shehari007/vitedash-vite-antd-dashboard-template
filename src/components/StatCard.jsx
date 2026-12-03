import { Card, Flex, Space, Statistic, Typography, theme } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import Sparkline from './Sparkline';
import { hexToRgba } from '@/context/theme-mode-context';

const { Text } = Typography;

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
    <Card loading={loading} style={{ height: '100%' }} styles={{ body: { padding: 20 } }}>
      <Flex justify="space-between" align="flex-start" gap={16}>
        <div style={{ minWidth: 0 }}>
          <Text type="secondary" style={{ fontSize: 13 }}>
            {title}
          </Text>
          <Statistic
            value={value}
            prefix={prefix}
            suffix={suffix}
            precision={precision}
            formatter={formatter}
            styles={{ content: { fontSize: 26, fontWeight: 600, lineHeight: 1.3 } }}
          />
        </div>

        {icon && (
          <div
            aria-hidden="true"
            style={{
              width: 44,
              height: 44,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: token.borderRadiusLG,
              background: color.startsWith('#')
                ? hexToRgba(color, 0.12)
                : token.colorFillQuaternary,
              color,
              fontSize: 20,
            }}
          >
            {icon}
          </div>
        )}
      </Flex>

      {(hasTrend || sparkline) && (
        <Flex justify="space-between" align="flex-end" gap={12} style={{ marginTop: 6 }}>
          {hasTrend ? (
            <Space size={4} wrap>
              <Text style={{ color: isGood ? token.colorSuccess : token.colorError, fontSize: 13 }}>
                {isUp ? <ArrowUpOutlined /> : <ArrowDownOutlined />} {Math.abs(trend)}%
              </Text>
              {trendLabel && (
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {trendLabel}
                </Text>
              )}
            </Space>
          ) : (
            <span />
          )}
          {sparkline && <Sparkline data={sparkline} color={color} />}
        </Flex>
      )}
    </Card>
  );
};

export default StatCard;
