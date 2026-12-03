import dayjs from 'dayjs';
import {
  DASHBOARD_ACTIVITY,
  GOALS,
  RANGES,
  RECENT_ORDERS,
  SALES_CHANNELS,
  TOP_PRODUCTS,
  makeSeries,
} from '@/data/dashboard';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sum = (values) => values.reduce((total, value) => total + value, 0);

/**
 * Everything the dashboard home page draws, for one period, in one call.
 *
 * One request per screen rather than one per card is how most real dashboard
 * endpoints are shaped, because a page that fires eight requests on load
 * renders eight times and shows eight spinners.
 *
 * Swap the body for `apiClient.get(`/dashboard?range=${range}`)` once a backend
 * exists. The page only cares about the shape returned here.
 */
export const getDashboard = async ({ range = '30d' } = {}) => {
  await delay(400);
  const config = RANGES[range] || RANGES['30d'];
  const { points, unit, format } = config;

  const revenue = makeSeries({ length: points, base: config.revenue, growth: 0.32, seed: 11 });
  const expenses = revenue.map((value, index) =>
    Math.round(value * (0.58 + ((index * 7) % 10) / 100))
  );
  const orders = makeSeries({ length: points, base: config.orders, growth: 0.24, seed: 23 });
  const customers = makeSeries({ length: points, base: config.customers, growth: 0.3, seed: 37 });
  const conversion = makeSeries({ length: points, base: 32, growth: 0.04, noise: 0.12, seed: 41 });

  const labels = Array.from({ length: points }, (_, index) =>
    dayjs()
      .subtract(points - 1 - index, unit)
      .format(format)
  );

  const totalRevenue = sum(revenue);

  return {
    range,
    rangeLabel: config.label,
    kpis: {
      revenue: { value: totalRevenue, trend: config.trends.revenue, series: revenue },
      orders: { value: sum(orders), trend: config.trends.orders, series: orders },
      customers: { value: sum(customers), trend: config.trends.customers, series: customers },
      conversion: {
        // Stored as basis points so the integer series above can be reused.
        value: sum(conversion) / conversion.length / 10,
        trend: config.trends.conversion,
        series: conversion,
      },
    },
    revenueSeries: labels.map((label, index) => ({
      label,
      revenue: revenue[index],
      expenses: expenses[index],
      profit: revenue[index] - expenses[index],
    })),
    channels: SALES_CHANNELS.map((channel) => ({
      name: channel.name,
      value: Math.round(totalRevenue * channel.share),
    })),
    orders: RECENT_ORDERS,
    topProducts: TOP_PRODUCTS,
    goals: GOALS,
    activity: DASHBOARD_ACTIVITY,
  };
};
