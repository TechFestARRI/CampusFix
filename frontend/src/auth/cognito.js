const COGNITO_DOMAIN = 'https://ap-southeast-2006qgynb2.auth.ap-southeast-2.amazoncognito.com';
const CLIENT_ID = '2qbbs5pv9c7aogtr9ogctbrrcn';
const REDIRECT_URI = 'https://main.d1n9uq4g3q2q6f.amplifyapp.com/';
const TOKEN_KEY = 'campusfix_id_token';
const VERIFIER_KEY = 'campusfix_pkce_verifier';
const STATE_KEY = 'campusfix_oauth_state';
const PROCESSING_CODE_KEY = 'campusfix_processing_code';

function base64UrlEncode(bytes) {
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomString(length = 64) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

async function createChallenge(verifier) {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(verifier)
  );
  return base64UrlEncode(new Uint8Array(digest));
}

export async function startAdminLogin() {
  const verifier = randomString(64);
  const state = randomString(24);
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  sessionStorage.setItem(STATE_KEY, state);
  const challenge = await createChallenge(verifier);
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    scope: 'openid email',
    redirect_uri: REDIRECT_URI,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state,
  });
  window.location.assign(`${COGNITO_DOMAIN}/oauth2/authorize?${params.toString()}`);
}

export async function completeAdminLogin() {
  const url = new URL(window.location.href);
  const code = url.searchParams.get('code');
  const returnedState = url.searchParams.get('state');
  if (!code) return false;

  if (sessionStorage.getItem(PROCESSING_CODE_KEY) === code) return false;
  sessionStorage.setItem(PROCESSING_CODE_KEY, code);
  const expectedState = sessionStorage.getItem(STATE_KEY);
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  if (!expectedState || returnedState !== expectedState || !verifier) {
    sessionStorage.removeItem(PROCESSING_CODE_KEY);
    throw new Error('Sign-in session expired or could not be verified. Please sign in again.');
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: CLIENT_ID,
    code,
    redirect_uri: REDIRECT_URI,
    code_verifier: verifier,
  });

  const response = await fetch(`${COGNITO_DOMAIN}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const tokens = await response.json();
  if (!response.ok || !tokens.id_token) {
    sessionStorage.removeItem(PROCESSING_CODE_KEY);
    throw new Error(tokens.error_description || tokens.error || 'Unable to complete Cognito sign-in.');
  }

  localStorage.setItem(TOKEN_KEY, tokens.id_token);
  if (tokens.refresh_token) localStorage.setItem('campusfix_refresh_token', tokens.refresh_token);
  sessionStorage.removeItem(VERIFIER_KEY);
  sessionStorage.removeItem(STATE_KEY);
  window.history.replaceState({}, document.title, `${window.location.origin}${window.location.pathname}${window.location.hash}`);
  window.location.hash = '/admin';
  window.dispatchEvent(new Event('campusfix-auth-changed'));
  return true;
}

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

function decodeJwtPayload(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(atob(payload).split('').map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`).join('')));
  } catch {
    return null;
  }
}

export function isCampusFixAdmin(token = getAdminToken()) {
  if (!token) return false;
  const claims = decodeJwtPayload(token);
  if (!claims || (claims.exp && claims.exp * 1000 <= Date.now())) return false;
  const groups = claims['cognito:groups'] || [];
  return Array.isArray(groups) && groups.includes('CampusFixAdmins');
}

export function signOutAdmin() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('campusfix_refresh_token');
  window.dispatchEvent(new Event('campusfix-auth-changed'));
}
