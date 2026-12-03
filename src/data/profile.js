import { seeded } from './dashboard';

/** Fixtures behind the Profile page. The signed in user supplies name and email. */

export const PROFILE_DETAILS = {
  bio: 'Product owner who likes small pull requests, fast dashboards, and documentation that explains why.',
  phone: '+92 300 0000000',
  location: 'Lahore, Pakistan',
  website: 'https://vitedash.msyb.dev',
  github: 'shehari007',
  linkedin: '',
  x: '',
  joinedMonthsAgo: 34,
};

export const PROFILE_SKILLS = [
  { name: 'Product strategy', level: 92 },
  { name: 'React', level: 86 },
  { name: 'UX research', level: 74 },
  { name: 'Data analysis', level: 68 },
  { name: 'Team leadership', level: 81 },
];

export const PROFILE_TAGS = [
  'React',
  'Ant Design',
  'Vite',
  'Accessibility',
  'Roadmaps',
  'Analytics',
];

export const PROFILE_PROJECTS = [
  {
    id: 'p-1',
    name: 'Dashboard 3.0',
    description: 'Rebuild the home dashboard around sparkline KPIs and themed charts.',
    status: 'active',
    progress: 72,
    dueInDays: 9,
    members: ['Emma Wilson', 'Liam Carter', 'Ava Martinez'],
  },
  {
    id: 'p-2',
    name: 'Chat and Mail apps',
    description: 'Ship the messaging suite with reactions, replies, and a reading pane.',
    status: 'active',
    progress: 88,
    dueInDays: 3,
    members: ['Liam Carter', 'Olivia Chen'],
  },
  {
    id: 'p-3',
    name: 'Right to left audit',
    description: 'Walk every page in Arabic and fix anything that does not mirror.',
    status: 'on_hold',
    progress: 35,
    dueInDays: 21,
    members: ['Noah Patel'],
  },
  {
    id: 'p-4',
    name: 'Bundle diet',
    description: 'Split every route and keep first load under 350 kB gzipped.',
    status: 'completed',
    progress: 100,
    dueInDays: -40,
    members: ['William Turner', 'Liam Carter'],
  },
  {
    id: 'p-5',
    name: 'Role based access',
    description: 'Route guards, a permission matrix, and a role aware sidebar.',
    status: 'completed',
    progress: 100,
    dueInDays: -95,
    members: ['Olivia Chen', 'Sophia Lee', 'Emma Wilson'],
  },
  {
    id: 'p-6',
    name: 'Onboarding tour',
    description: 'A short, skippable product tour for first time visitors.',
    status: 'active',
    progress: 18,
    dueInDays: 30,
    members: ['Emma Wilson', 'Ava Martinez'],
  },
];

export const PROFILE_CONNECTIONS = [
  { name: 'Emma Wilson', role: 'Product Designer', mutual: 12, following: true },
  { name: 'Liam Carter', role: 'Frontend Engineer', mutual: 8, following: true },
  { name: 'Olivia Chen', role: 'Backend Engineer', mutual: 5, following: false },
  { name: 'Ava Martinez', role: 'Marketing Lead', mutual: 9, following: true },
  { name: 'Noah Patel', role: 'QA Engineer', mutual: 3, following: false },
  { name: 'Sophia Lee', role: 'Customer Success', mutual: 6, following: false },
];

export const PROFILE_ACTIVITY = [
  { id: 'pa-1', color: 'green', text: 'Completed the Bundle diet project', minutesAgo: 180 },
  {
    id: 'pa-2',
    color: 'blue',
    text: 'Commented on Dashboard 3.0: "Ship the sparklines."',
    minutesAgo: 1440,
  },
  { id: 'pa-3', color: 'blue', text: 'Invited Sophia Lee to Role based access', minutesAgo: 4320 },
  { id: 'pa-4', color: 'gray', text: 'Updated the Q4 roadmap', minutesAgo: 10080 },
  { id: 'pa-5', color: 'red', text: 'Closed 14 stale issues', minutesAgo: 20160 },
];

export const PROFILE_BADGES = [
  { key: 'streak', title: '30 day streak', description: 'Active every day for a month' },
  { key: 'shipper', title: 'Shipper', description: 'Closed 10 projects' },
  { key: 'mentor', title: 'Mentor', description: 'Reviewed 100 pull requests' },
];

/**
 * 26 weeks of contribution counts, oldest first, generated from a seed so the
 * heatmap is the same on every load. Weekends are quieter, as they should be.
 */
export const contributionWeeks = (weeks = 26, seed = 7) => {
  const random = seeded(seed);
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const weekend = day === 0 || day === 6;
      const roll = random();
      if (roll < (weekend ? 0.55 : 0.12)) return 0;
      const base = weekend ? 2 : 4 + Math.round((week / weeks) * 4);
      return Math.round(base * (0.4 + random() * 1.4));
    })
  );
};
