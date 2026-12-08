const TOKEN_KEY = 'mn_looms_admin_token';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/**
 * Resolves uploaded image paths (/uploads/...) against VITE_API_URL in production
 * when frontend and backend are deployed on separate domains.
 */
export function resolveImageUrl(path) {
  if (!path) return '';
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('blob:') ||
    path.startsWith('data:')
  ) {
    return path;
  }
  if (path.startsWith('/uploads/') && API_BASE) {
    return `${API_BASE}${path}`;
  }
  return path;
}

/**
 * Simple helper around fetch for JSON and FormData API requests.
 */
export async function apiRequest(url, options = {}) {
  const { method = 'GET', body = null, auth = false, isFormData = false } = options;

  const headers = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = getAdminToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const targetUrl = url.startsWith('/api') ? `${API_BASE}${url}` : url;

  const response = await fetch(targetUrl, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : null,
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Cannot reach the backend API server. Make sure the backend is running and VITE_API_URL is set if deployed separately.'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }

  return data;
}
