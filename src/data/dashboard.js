/**
 * Fixtures behind the dashboard home page.
 *
 * Series are generated from a seeded random function rather than typed out, so
 * the 30 day view has thirty believable points without thirty lines of
 * numbers, and the same seed always produces the same chart. Dates are built
 * relative to today when the service runs, which keeps the demo from ever
 * showing last year's data.
 */

/** A tiny seeded generator (Park and Miller). Same seed, same sequence. */
export const seeded = (seed) => {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
};

/**
 * `length` points starting near `base`, drifting up by `growth` over the
 * period, with `noise` as the relative wobble around that line.
 */
export const makeSeries = ({ length, base, growth = 0.2, noise = 0.25, seed = 1 }) => {
  const random = seeded(seed);
  return Array.from({ length }, (_, index) => {
    const trend = 1 + (growth * index) / Math.max(1, length - 1);
    const wobble = 1 + (random() - 0.5) * noise;
    return Math.round(base * trend * wobble);
  });
};

export const RANGES = {
  '7d': {
    label: 'Last 7 days',
    points: 7,
    unit: 'day',
    format: 'ddd',
    revenue: 7400,
    orders: 64,
    customers: 22,
    trends: { revenue: 12.4, orders: 8.1, customers: 5.6, conversion: -0.4 },
  },
  '30d': {
    label: 'Last 30 days',
    points: 30,
    unit: 'day',
    format: 'MMM D',
    revenue: 6900,
    orders: 58,
    customers: 19,
    trends: { revenue: 18.2, orders: 11.7, customers: 9.3, conversion: 0.6 },
  },
  '12m': {
    label: 'Last 12 months',
    points: 12,
    unit: 'month',
    format: 'MMM',
    revenue: 168000,
    orders: 1420,
    customers: 480,
    trends: { revenue: 34.5, orders: 27.9, customers: 21.4, conversion: 1.2 },
  },
};

export const SALES_CHANNELS = [
  { name: 'Online store', share: 0.46 },
  { name: 'Marketplace', share: 0.24 },
  { name: 'Retail', share: 0.18 },
  { name: 'Wholesale', share: 0.12 },
];

export const RECENT_ORDERS = [
  {
    id: 'ORD-1048',
    customer: 'Ava Martinez',
    email: 'ava@northwind.io',
    product: 'Studio Wireless Headphones',
    amount: 349,
    status: 'paid',
    minutesAgo: 14,
  },
  {
    id: 'ORD-1047',
    customer: 'Noah Patel',
    email: 'noah@lumen.dev',
    product: 'Ergonomic Desk Chair',
    amount: 489,
    status: 'shipped',
    minutesAgo: 52,
  },
  {
    id: 'ORD-1046',
    customer: 'Olivia Chen',
    email: 'olivia@acme.co',
    product: 'Mechanical Keyboard',
    amount: 159,
    status: 'pending',
    minutesAgo: 130,
  },
  {
    id: 'ORD-1045',
    customer: 'Liam Carter',
    email: 'liam@brightpath.com',
    product: '4K Monitor 27 inch',
    amount: 629,
    status: 'paid',
    minutesAgo: 260,
  },
  {
    id: 'ORD-1044',
    customer: 'Sophia Lee',
    email: 'sophia@fable.studio',
    product: 'USB C Docking Station',
    amount: 199,
    status: 'refunded',
    minutesAgo: 410,
  },
  {
    id: 'ORD-1043',
    customer: 'James Park',
    email: 'james@kiteworks.io',
    product: 'Noise Cancelling Earbuds',
    amount: 229,
    status: 'shipped',
    minutesAgo: 720,
  },
];

export const TOP_PRODUCTS = [
  { name: 'Studio Wireless Headphones', category: 'Audio', sold: 412, revenue: 143788 },
  { name: '4K Monitor 27 inch', category: 'Displays', sold: 198, revenue: 124542 },
  { name: 'Ergonomic Desk Chair', category: 'Furniture', sold: 176, revenue: 86064 },
  { name: 'Mechanical Keyboard', category: 'Accessories', sold: 341, revenue: 54219 },
  { name: 'USB C Docking Station', category: 'Accessories', sold: 233, revenue: 46367 },
];

export const GOALS = [
  { key: 'revenue', label: 'Monthly revenue', current: 182400, target: 220000, currency: true },
  { key: 'customers', label: 'New customers', current: 486, target: 600 },
  { key: 'nps', label: 'Customer satisfaction', current: 92, target: 95, suffix: '%' },
];

export const DASHBOARD_ACTIVITY = [
  { id: 'd-1', color: 'green', text: 'Ava Martinez paid ORD-1048', minutesAgo: 14 },
  { id: 'd-2', color: 'blue', text: 'Liam Carter published the Q4 roadmap', minutesAgo: 48 },
  { id: 'd-3', color: 'gray', text: 'Weekly revenue report generated', minutesAgo: 95 },
  { id: 'd-4', color: 'red', text: 'Refund issued for ORD-1044', minutesAgo: 410 },
  { id: 'd-5', color: 'green', text: 'Olivia Chen joined the Engineering team', minutesAgo: 1260 },
];

export const DASHBOARD_TASKS = [
  { id: 't-1', title: 'Review the Black Friday campaign', due: 'Today', done: false },
  { id: 't-2', title: 'Approve three pending refunds', due: 'Today', done: false },
  { id: 't-3', title: 'Prepare the Q4 investor update', due: 'Tomorrow', done: false },
  { id: 't-4', title: 'Interview for the support lead role', due: 'Friday', done: true },
];
