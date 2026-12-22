/** Fixtures behind the File Manager page. Sizes are in bytes. */

const MB = 1024 * 1024;
const GB = 1024 * MB;

export const STORAGE_QUOTA = 100 * GB;

export const FILE_FOLDERS = [
  { id: 'design', name: 'Design', color: '#be185d' },
  { id: 'documents', name: 'Documents', color: '#1d4ed8' },
  { id: 'marketing', name: 'Marketing', color: '#c2410c' },
  { id: 'engineering', name: 'Engineering', color: '#0f766e' },
  { id: 'finance', name: 'Finance', color: '#a16207' },
  { id: 'media', name: 'Media', color: '#6d28d9' },
];

/**
 * Space taken by files that are not listed individually. A real account has
 * thousands of files; the table below shows the recent ones, and this makes
 * the storage meter read like a real account rather than a nearly empty one.
 */
export const UNLISTED_USAGE = {
  doc: 6.2 * GB,
  image: 14.8 * GB,
  video: 21.4 * GB,
  archive: 9.1 * GB,
  file: 3.3 * GB,
};

export const FILES = [
  {
    id: 'f-1',
    name: 'dashboard-v3.fig',
    folderId: 'design',
    size: 42 * MB,
    owner: 'Emma Wilson',
    minutesAgo: 35,
    starred: true,
  },
  {
    id: 'f-2',
    name: 'brand-guidelines.pdf',
    folderId: 'design',
    size: 18.4 * MB,
    owner: 'Emma Wilson',
    minutesAgo: 2880,
    starred: false,
  },
  {
    id: 'f-3',
    name: 'icon-set.zip',
    folderId: 'design',
    size: 126 * MB,
    owner: 'Liam Carter',
    minutesAgo: 10080,
    starred: false,
  },
  {
    id: 'f-4',
    name: 'Q4-roadmap.docx',
    folderId: 'documents',
    size: 1.2 * MB,
    owner: 'Muhammad Sheharyar Butt',
    minutesAgo: 90,
    starred: true,
  },
  {
    id: 'f-5',
    name: 'onboarding-checklist.pdf',
    folderId: 'documents',
    size: 640 * 1024,
    owner: 'Sophia Lee',
    minutesAgo: 4320,
    starred: false,
  },
  {
    id: 'f-6',
    name: 'meeting-notes.md',
    folderId: 'documents',
    size: 24 * 1024,
    owner: 'Olivia Chen',
    minutesAgo: 600,
    starred: false,
  },
  {
    id: 'f-7',
    name: 'launch-video.mp4',
    folderId: 'marketing',
    size: 1.4 * GB,
    owner: 'Ava Martinez',
    minutesAgo: 1440,
    starred: false,
  },
  {
    id: 'f-8',
    name: 'campaign-banner.png',
    folderId: 'marketing',
    size: 3.8 * MB,
    owner: 'Ava Martinez',
    minutesAgo: 300,
    starred: false,
  },
  {
    id: 'f-9',
    name: 'social-calendar.xlsx',
    folderId: 'marketing',
    size: 220 * 1024,
    owner: 'Ava Martinez',
    minutesAgo: 5760,
    starred: false,
  },
  {
    id: 'f-10',
    name: 'api-spec-v2.pdf',
    folderId: 'engineering',
    size: 2.6 * MB,
    owner: 'Olivia Chen',
    minutesAgo: 180,
    starred: true,
  },
  {
    id: 'f-11',
    name: 'db-backup-nov.tar',
    folderId: 'engineering',
    size: 4.2 * GB,
    owner: 'William Turner',
    minutesAgo: 8640,
    starred: false,
  },
  {
    id: 'f-12',
    name: 'architecture.png',
    folderId: 'engineering',
    size: 2.1 * MB,
    owner: 'Liam Carter',
    minutesAgo: 2000,
    starred: false,
  },
  {
    id: 'f-13',
    name: 'budget-2027.xlsx',
    folderId: 'finance',
    size: 480 * 1024,
    owner: 'Muhammad Sheharyar Butt',
    minutesAgo: 1200,
    starred: false,
  },
  {
    id: 'f-14',
    name: 'invoices-november.zip',
    folderId: 'finance',
    size: 12 * MB,
    owner: 'Sophia Lee',
    minutesAgo: 3000,
    starred: false,
  },
  {
    id: 'f-15',
    name: 'podcast-episode-12.mp3',
    folderId: 'media',
    size: 86 * MB,
    owner: 'Ava Martinez',
    minutesAgo: 7200,
    starred: false,
  },
  {
    id: 'f-16',
    name: 'team-offsite.jpg',
    folderId: 'media',
    size: 6.4 * MB,
    owner: 'Noah Patel',
    minutesAgo: 14400,
    starred: true,
  },
];
