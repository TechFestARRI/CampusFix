export const ISSUE_CATEGORIES = [
  'Electrical',
  'Water',
  'Cleanliness',
  'Classroom',
  'Network',
  'Other',
];

export const ISSUE_STATUSES = ['Received', 'In Progress', 'Resolved'];

const LIVE_BACKEND_URL =
  'https://jmvk86h1h6.execute-api.ap-southeast-2.amazonaws.com';

const ENV_API_URL = (import.meta.env.VITE_API_BASE_URL || '').trim();

export const API_BASE_URL = (ENV_API_URL || LIVE_BACKEND_URL).replace(
  /\/+$/,
  ''
);

export function validateIssuePayload(payload) {
  const category = String(payload?.category ?? '').trim();
  const location = String(payload?.location ?? '').trim();
  const description = String(payload?.description ?? '').trim();

  if (!ISSUE_CATEGORIES.includes(category)) {
    return { valid: false, error: 'Please select a valid maintenance category.' };
  }
  if (!location || location.length > 150) {
    return {
      valid: false,
      error: 'Building / location must be between 1 and 150 characters.',
    };
  }
  if (!description || description.length > 1000) {
    return {
      valid: false,
      error: 'Issue description must be between 1 and 1000 characters.',
    };
  }
  return { valid: true, cleaned: { category, location, description } };
}

function computeIssueCounts(issues) {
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

async function parseJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function requestLive(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch {
    const networkErr = new Error(
      'Unable to reach the CampusFix API Gateway endpoint. Verify internet access and API Gateway CORS configuration.'
    );
    networkErr.status = 0;
    throw networkErr;
  }

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      `Request failed with HTTP ${response.status}.`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }
  return data;
}

function normalizeCounts(data, issues) {
  if (data?.counts && typeof data.counts.Received === 'number') {
    return {
      total:
        typeof data.totalReports === 'number'
          ? data.totalReports
          : issues.length,
      received: data.counts.Received ?? 0,
      inProgress: data.counts['In Progress'] ?? 0,
      resolved: data.counts.Resolved ?? 0,
    };
  }

  if (data?.counts && typeof data.counts.total === 'number') {
    return data.counts;
  }

  return computeIssueCounts(issues);
}

/**
 * POST /issues
 */
export async function createIssue(payload) {
  const validation = validateIssuePayload(payload);
  if (!validation.valid) {
    const err = new Error(validation.error);
    err.status = 400;
    throw err;
  }

  const data = await requestLive('/issues', {
    method: 'POST',
    body: JSON.stringify(validation.cleaned),
  });

  if (data?.issue && typeof data.issue === 'object') {
    return data.issue;
  }
  return data;
}

/**
 * GET /issues/{issueId}
 */
export async function getIssueById(issueId) {
  const cleaned = String(issueId ?? '').trim();
  if (!cleaned) {
    const err = new Error('Please enter a tracking ID.');
    err.status = 400;
    throw err;
  }

  const data = await requestLive(`/issues/${encodeURIComponent(cleaned)}`, {
    method: 'GET',
  });
  return data?.issue ?? data;
}

/**
 * GET /issues
 */
export async function listIssues() {
  const data = await requestLive('/issues', { method: 'GET' });
  const issues = Array.isArray(data)
    ? data
    : Array.isArray(data?.issues)
      ? data.issues
      : Array.isArray(data?.items)
        ? data.items
        : [];

  return {
    issues,
    counts: normalizeCounts(data, issues),
  };
}

/**
 * PATCH /issues/{issueId} - Admin-only status update.
 */
export async function updateIssueStatus(issueId, status, idToken) {
  if (!idToken) {
    const err = new Error('Please sign in as an administrator.');
    err.status = 401;
    throw err;
  }
  if (!ISSUE_STATUSES.includes(status)) {
    const err = new Error('Please select a valid issue status.');
    err.status = 400;
    throw err;
  }
  const cleaned = String(issueId ?? '').trim();
  if (!cleaned) {
    const err = new Error('Missing issue ID.');
    err.status = 400;
    throw err;
  }
  return requestLive(`/issues/${encodeURIComponent(cleaned)}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${idToken}` },
    body: JSON.stringify({ status }),
  });
}
