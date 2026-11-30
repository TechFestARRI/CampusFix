import {
  ISSUE_CATEGORIES,
  ISSUE_STATUSES,
  computeIssueCounts,
  mockCreateIssue,
  mockGetIssueById,
  mockListIssues,
  validateIssuePayload,
} from './mockApi';

export { ISSUE_CATEGORIES, ISSUE_STATUSES, validateIssuePayload };

const RAW_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim();
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');
export const IS_LIVE_API = Boolean(API_BASE_URL);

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
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    const networkErr = new Error(
      'Unable to reach the CampusFix API Gateway endpoint. Check your connection or CORS configuration.'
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

  if (!IS_LIVE_API) {
    return mockCreateIssue(validation.cleaned);
  }

  return requestLive('/issues', {
    method: 'POST',
    body: JSON.stringify(validation.cleaned),
  });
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

  if (!IS_LIVE_API) {
    return mockGetIssueById(cleaned);
  }

  return requestLive(`/issues/${encodeURIComponent(cleaned)}`, {
    method: 'GET',
  });
}

/**
 * GET /issues
 */
export async function listIssues() {
  if (!IS_LIVE_API) {
    return mockListIssues();
  }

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
    counts: data?.counts || computeIssueCounts(issues),
  };
}
