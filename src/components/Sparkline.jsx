import { useId } from 'react';

/**
 * A trend line small enough to sit inside a stat tile.
 *
 * Plain SVG rather than Recharts on purpose: the dashboard renders four of
 * these above the fold, and pulling the chart library into the first paint for
 * four lines would cost more than the rest of the page. It is decorative, the
 * number next to it carries the meaning, so it is hidden from screen readers.
 *
 *   <Sparkline data={[4, 6, 5, 9, 12]} color={token.colorSuccess} />
 */
const Sparkline = ({ data = [], color = 'currentColor', width = 96, height = 32, area = true }) => {
  const gradientId = useId();
  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  // A flat series would divide by zero and draw nothing. Centre it instead.
  const range = max - min || 1;
  const pad = 2;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = max === min ? height / 2 : pad + (1 - (value - min) / range) * (height - pad * 2);
    return [Number(x.toFixed(2)), Number(y.toFixed(2))];
  });

  const line = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  const fill = `${line} L${width} ${height} L0 ${height} Z`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {area && (
        <>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={fill} fill={`url(#${gradientId})`} />
        </>
      )}
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};

export default Sparkline;
