import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getDashboard } from './dashboardService';
import { makeSeries, seeded } from '@/data/dashboard';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const load = async (range) => {
  const promise = getDashboard({ range });
  await vi.runAllTimersAsync();
  return promise;
};

describe('seeded data', () => {
  it('produces the same sequence for the same seed', () => {
    const a = seeded(42);
    const b = seeded(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('makes a series of the requested length', () => {
    expect(makeSeries({ length: 12, base: 100 })).toHaveLength(12);
  });
});

describe('getDashboard', () => {
  it('returns one point per day or month in the range', async () => {
    expect((await load('7d')).revenueSeries).toHaveLength(7);
    expect((await load('30d')).revenueSeries).toHaveLength(30);
    expect((await load('12m')).revenueSeries).toHaveLength(12);
  });

  it('keeps the KPI total equal to the sum of the chart', async () => {
    const data = await load('30d');
    const sum = data.revenueSeries.reduce((total, row) => total + row.revenue, 0);
    expect(data.kpis.revenue.value).toBe(sum);
    expect(data.kpis.revenue.series).toHaveLength(30);
  });

  it('splits revenue across channels without losing much to rounding', async () => {
    const data = await load('7d');
    const channels = data.channels.reduce((total, row) => total + row.value, 0);
    expect(Math.abs(channels - data.kpis.revenue.value)).toBeLessThanOrEqual(data.channels.length);
  });

  it('falls back to 30 days for an unknown range', async () => {
    expect((await load('5y')).revenueSeries).toHaveLength(30);
  });
});
