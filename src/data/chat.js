/**
 * Fixtures behind the Chat page.
 *
 * Message times are stored as "minutes ago" and turned into real timestamps
 * when the page loads, so the day separators always read Today and Yesterday
 * no matter when the demo is opened.
 */

export const ME = 'me';

export const CHAT_PEOPLE = [
  {
    id: 'emma',
    name: 'Emma Wilson',
    role: 'Product Designer',
    status: 'online',
    email: 'emma@vitedash.dev',
    phone: '+1 415 555 0132',
    location: 'San Francisco, CA',
    timezone: 'America/Los_Angeles',
    bio: 'Designing calm interfaces for busy people. Owns the design system.',
  },
  {
    id: 'liam',
    name: 'Liam Carter',
    role: 'Frontend Engineer',
    status: 'online',
    email: 'liam@vitedash.dev',
    phone: '+1 512 555 0198',
    location: 'Austin, TX',
    timezone: 'America/Chicago',
    bio: 'React, accessibility, and a little too much coffee.',
  },
  {
    id: 'olivia',
    name: 'Olivia Chen',
    role: 'Backend Engineer',
    status: 'away',
    email: 'olivia@vitedash.dev',
    phone: '+1 206 555 0176',
    location: 'Seattle, WA',
    timezone: 'America/Los_Angeles',
    bio: 'APIs, databases, and the occasional midnight bug hunt.',
  },
  {
    id: 'noah',
    name: 'Noah Patel',
    role: 'QA Engineer',
    status: 'offline',
    lastSeenMinutes: 95,
    email: 'noah@vitedash.dev',
    phone: '+1 312 555 0154',
    location: 'Chicago, IL',
    timezone: 'America/Chicago',
    bio: 'If it can break, I will find it first.',
  },
  {
    id: 'ava',
    name: 'Ava Martinez',
    role: 'Marketing Lead',
    status: 'busy',
    email: 'ava@vitedash.dev',
    phone: '+1 646 555 0111',
    location: 'New York, NY',
    timezone: 'America/New_York',
    bio: 'Turning launches into stories worth sharing.',
  },
  {
    id: 'william',
    name: 'William Turner',
    role: 'DevOps Engineer',
    status: 'offline',
    lastSeenMinutes: 1440,
    email: 'william@vitedash.dev',
    phone: '+1 303 555 0187',
    location: 'Denver, CO',
    timezone: 'America/Denver',
    bio: 'Keeping the lights on, one deploy at a time.',
  },
  {
    id: 'sophia',
    name: 'Sophia Lee',
    role: 'Customer Success',
    status: 'online',
    email: 'sophia@vitedash.dev',
    phone: '+44 20 5555 0142',
    location: 'London, UK',
    timezone: 'Europe/London',
    bio: 'Making sure every customer gets an answer within the hour.',
  },
];

const file = (name, size, kind) => ({ name, size, kind });

export const CHAT_CONVERSATIONS = [
  {
    id: 'c-design',
    type: 'group',
    name: 'Design Team',
    topic: 'Everything about the 3.0 redesign',
    memberIds: ['emma', 'liam', 'ava'],
    pinned: true,
    muted: false,
    unread: 3,
    messages: [
      {
        id: 'm1',
        senderId: 'emma',
        text: 'Morning all. New dashboard mockups are up.',
        minutesAgo: 1550,
      },
      {
        id: 'm2',
        senderId: 'emma',
        text: 'Dashboard redesign, round two',
        attachment: file('dashboard-v2.fig', 4404019, 'design'),
        minutesAgo: 1549,
      },
      {
        id: 'm3',
        senderId: ME,
        text: 'These look great. The KPI tiles with sparklines are a big step up.',
        minutesAgo: 1530,
        reactions: [{ emoji: '🙏', by: ['emma'] }],
      },
      {
        id: 'm4',
        senderId: 'liam',
        text: 'I can start on the chart cards this afternoon.',
        minutesAgo: 62,
      },
      {
        id: 'm5',
        senderId: 'ava',
        text: 'Can we get a dark mode screenshot for the launch post?',
        minutesAgo: 18,
        reactions: [
          { emoji: '👍', by: ['liam', 'emma'] },
          { emoji: '🎉', by: ['emma'] },
        ],
      },
      {
        id: 'm6',
        senderId: 'emma',
        text: 'On it. I will drop it here before lunch.',
        minutesAgo: 6,
        replyTo: 'm5',
      },
    ],
  },
  {
    id: 'c-emma',
    type: 'direct',
    memberIds: ['emma'],
    pinned: true,
    muted: false,
    unread: 1,
    messages: [
      {
        id: 'e1',
        senderId: 'emma',
        text: 'Are we still on for the design review?',
        minutesAgo: 1510,
      },
      {
        id: 'e2',
        senderId: ME,
        text: 'Yes, I moved it to 3pm. Does that work for you?',
        minutesAgo: 1505,
        status: 'read',
      },
      { id: 'e3', senderId: 'emma', text: 'Perfect, see you then.', minutesAgo: 1503 },
      {
        id: 'e4',
        senderId: 'emma',
        text: 'Sharing the accessibility checklist we talked about.',
        minutesAgo: 25,
      },
      {
        id: 'e5',
        senderId: 'emma',
        text: 'Accessibility checklist',
        attachment: file('a11y-checklist.pdf', 1258291, 'pdf'),
        minutesAgo: 24,
      },
    ],
  },
  {
    id: 'c-liam',
    type: 'direct',
    memberIds: ['liam'],
    pinned: false,
    muted: false,
    unread: 0,
    messages: [
      {
        id: 'l1',
        senderId: 'liam',
        text: 'Pushed the fix for the sidebar flicker, can you review?',
        minutesAgo: 240,
      },
      { id: 'l2', senderId: ME, text: 'On it, checking now.', minutesAgo: 236, status: 'read' },
      {
        id: 'l3',
        senderId: ME,
        text: 'Approved. Nice catch on the reduced motion case.',
        minutesAgo: 205,
        status: 'read',
        reactions: [{ emoji: '❤️', by: ['liam'] }],
      },
    ],
  },
  {
    id: 'c-support',
    type: 'group',
    name: 'Customer Support',
    topic: 'Escalations and customer feedback',
    memberIds: ['sophia', 'noah', 'olivia'],
    pinned: false,
    muted: true,
    unread: 0,
    messages: [
      {
        id: 's1',
        senderId: 'sophia',
        text: 'Two customers asked about exporting invoices to CSV.',
        minutesAgo: 380,
      },
      {
        id: 's2',
        senderId: 'olivia',
        text: 'The endpoint exists, it just is not in the UI yet.',
        minutesAgo: 372,
      },
      {
        id: 's3',
        senderId: ME,
        text: 'Let us add it to next sprint. I will write the ticket.',
        minutesAgo: 360,
        status: 'read',
      },
    ],
  },
  {
    id: 'c-olivia',
    type: 'direct',
    memberIds: ['olivia'],
    pinned: false,
    muted: false,
    unread: 0,
    messages: [
      {
        id: 'o1',
        senderId: 'olivia',
        text: 'Thanks for the quick turnaround on the schema review.',
        minutesAgo: 2900,
      },
      {
        id: 'o2',
        senderId: ME,
        text: 'Any time. Ping me if the migration gives you trouble.',
        minutesAgo: 2890,
        status: 'read',
      },
    ],
  },
  {
    id: 'c-noah',
    type: 'direct',
    memberIds: ['noah'],
    pinned: false,
    muted: false,
    unread: 2,
    messages: [
      {
        id: 'n1',
        senderId: 'noah',
        text: 'Found a regression in the RTL layout on Safari.',
        minutesAgo: 130,
      },
      { id: 'n2', senderId: 'noah', text: 'Can we sync on the QA plan tomorrow?', minutesAgo: 128 },
    ],
  },
];

/** The quick reactions offered on every message. */
export const QUICK_REACTIONS = ['👍', '❤️', '😂', '🎉', '😮', '🙏'];

/** The composer's emoji picker. Short on purpose, it is a demo of the pattern. */
// prettier-ignore
export const EMOJI_SET = [
  '😀', '😄', '😁', '😅', '😂', '🙂', '😉', '😊',
  '😍', '🤩', '😎', '🤔', '😐', '😴', '😮', '😢',
  '👍', '👎', '👏', '🙌', '🙏', '💪', '👀', '🔥',
  '🎉', '✅', '❌', '⭐', '💡', '🚀', '❤️', '☕',
];

/** Canned replies, so sending a message always gets an answer in the demo. */
export const AUTO_REPLIES = [
  'Got it, thanks for the update.',
  'That works for me. I will follow up shortly.',
  'Sounds good, appreciate the heads up.',
  'Makes sense. Let me check and get back to you.',
  'Perfect, talk soon.',
  'Nice, that is exactly what we needed.',
];
