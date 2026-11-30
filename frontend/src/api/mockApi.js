/**
 * Local Mock API matching the locked CampusFix DynamoDB & API Gateway contract.
 * Used only when VITE_API_BASE_URL is not configured.
 * Every seeded record is explicitly labeled [DEMO] per the CampusFix Playbook.
 */

export const ISSUE_CATEGORIES = [
  'Electrical',
  'Water',
  'Cleanliness',
  'Classroom',
  'Network',
  'Other',
];

export const ISSUE_STATUSES = ['Received', 'In Progress', 'Resolved'];

const STORAGE_KEY = 'campusfix_demo_issues_v1';

const SEED_ISSUES = [
  {
    issueId: '7f4c9a12-3b8e-4d1a-9f21-8c6e4b1029a1',
    category: 'Electrical',
    location: 'Block A - Room 204',
    description: '[DEMO] Ceiling fan above row 3 is not spinning despite power switch on.',
    status: 'Received',
    createdAt: '2026-11-30T08:15:00Z',
    updatedAt: '2026-11-30T08:15:00Z',
  },
  {
    issueId: '3a91e5d0-74c2-48b9-a103-5d2f9e81c4b2',
    category: 'Water',
    location: 'Hostel B - 2nd Floor Corridor',
    description: '[DEMO] Drinking water cooler tap leaking continuously near staircase.',
    status: 'In Progress',
    createdAt: '2026-11-30T06:40:00Z',
    updatedAt: '2026-11-30T09:10:00Z',
  },
  {
    issueId: '9c12b4f8-1e67-42d4-8b59-1a7c3d90e2f3',
    category: 'Classroom',
    location: 'Lecture Hall 3 - Ground Floor',
    description: '[DEMO] HDMI wall port loose; projector drops signal during lectures.',
    status: 'Resolved',
    createdAt: '2026-11-29T11:20:00Z',
    updatedAt: '2026-11-30T07:45:00Z',
  },
  {
    issueId: '5e80d2a4-90f1-46c3-b712-4e9a6c11f8d4',
    category: 'Network',
    location: 'CSE Lab 2 - North Wing',
    description: '[DEMO] Access point AP-04 dropping Wi-Fi packets across back benches.',
    status: 'In Progress',
    createdAt: '2026-11-30T05:05:00Z',
    updatedAt: '2026-11-30T08:50:00Z',
  },
  {
    issueId: '2d64f8c1-5a39-4e7b-9c84-6f1b2d30a7e5',
    category: 'Cleanliness',
    location: 'Central Library - Reading Wing',
    description: '[DEMO] Overflowing waste bin near quiet study bay requires clearing.',
    status: 'Received',
    createdAt: '2026-11-30T07:30:00Z',
    updatedAt: '2026-11-30T07:30:00Z',
  },
];

function delay(ms = 260) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateUuidV4() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const rand = (Math.random() * 16) | 0;
    const val = ch === 'x' ? rand : (rand & 0x3) | 0x8;
    return val.toString(16);
  });
}

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_ISSUES));
      return [...SEED_ISSUES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...SEED_ISSUES];
  } catch {
    return [...SEED_ISSUES];
  }
}

function writeStore(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues in private browsing edge cases
  }
}

export function validateIssuePayload(payload) {
  const category = String(payload?.category ?? '').trim();
  const location = String(payload?.location ?? '').trim();
  const description = String(payload?.description ?? '').trim();

  if (!ISSUE_CATEGORIES.includes(category)) {
    return { valid: false, error: 'Please select a valid maintenance category.' };
  }
  if (!location || location.length < 3 || location.length > 120) {
    return {
      valid: false,
      error: 'Building / location must be between 3 and 120 characters.',
    };
  }
  if (!description || description.length < 8 || description.length > 500) {
    return {
      valid: false,
      error: 'Issue description must be between 8 and 500 characters.',
    };
  }
  return { valid: true, cleaned: { category, location, description } };
}

export async function mockCreateIssue(payload) {
  await delay(300);
  const check = validateIssuePayload(payload);
  if (!check.valid) {
    const err = new Error(check.error);
    err.status = 400;
    throw err;
  }

  const now = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const record = {
    issueId: generateUuidV4(),
    category: check.cleaned.category,
    location: check.cleaned.location,
    description: check.cleaned.description,
    status: 'Received',
    createdAt: now,
    updatedAt: now,
  };

  const current = readStore();
  writeStore([record, ...current]);
  return record;
}

export async function mockGetIssueById(issueId) {
  await delay(220);
  const cleaned = String(issueId ?? '').trim();
  if (!cleaned) {
    const err = new Error('Please enter a tracking ID.');
    err.status = 400;
    throw err;
  }

  const current = readStore();
  const match = current.find(
    (item) => item.issueId.toLowerCase() === cleaned.toLowerCase()
  );

  if (!match) {
    const err = new Error(`No issue found for tracking ID "${cleaned}".`);
    err.status = 404;
    throw err;
  }
  return match;
}

export async function mockListIssues() {
  await delay(240);
  const issues = readStore().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return {
    issues,
    counts: computeIssueCounts(issues),
  };
}

export function computeIssueCounts(issues) {
  return issues.reduce(
    (acc, item) => {
      acc.total += 1;
      if (item.status === 'Received') acc.received += 1;
      else if (item.status === 'In Progress') acc.inProgress += 1;
      else if (item.status === 'Resolved') acc.resolved += 1;
      return acc;
    },
    { total: 0, received: 0, inProgress: 0, resolved: 0 }
  );
}
