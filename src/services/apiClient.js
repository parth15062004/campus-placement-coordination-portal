/**
 * Centralized HTTP API Client for Campus Placement Coordination Portal
 * Handles automatic JWT Bearer authentication, HttpOnly cookie credentials,
 * single in-flight token refresh mutex, error handling, and file uploads.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// In-memory access token storage (cleared on tab close / refreshed via HttpOnly cookie)
let accessToken = null;
let refreshPromise = null;

export const tokenStore = {
  get: () => accessToken,
  set: (token) => {
    accessToken = token;
    if (token) {
      try {
        sessionStorage.setItem('cpcp_auth_session', 'active');
      } catch (e) {
        // Ignore sessionStorage restrictions if any
      }
    } else {
      try {
        sessionStorage.removeItem('cpcp_auth_session');
      } catch (e) {}
    }
  },
  clear: () => {
    accessToken = null;
    try {
      sessionStorage.removeItem('cpcp_auth_session');
    } catch (e) {}
  },
  hasActiveSession: () => {
    try {
      return sessionStorage.getItem('cpcp_auth_session') === 'active';
    } catch (e) {
      return false;
    }
  }
};

/**
 * Attempts a single in-flight refresh using rotating refresh token in HttpOnly cookie.
 */
async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      });

      if (!response.ok) {
        tokenStore.clear();
        return null;
      }

      const result = await response.json();
      if (result.success && result.data?.accessToken) {
        tokenStore.set(result.data.accessToken);
        return result.data.accessToken;
      }

      tokenStore.clear();
      return null;
    } catch (err) {
      console.warn('[ApiClient] Token refresh attempt failed:', err.message);
      tokenStore.clear();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Main request executor with Bearer token injection and 401 retry interceptor.
 */
async function request(endpoint, options = {}, isRetry = false) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const headers = {
    ...(options.headers || {})
  };

  // Attach Content-Type for JSON payloads if not multipart FormData
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  // Inject Bearer token if present
  const currentToken = tokenStore.get();
  if (currentToken && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${currentToken}`;
  }

  const fetchOptions = {
    ...options,
    headers,
    credentials: 'include' // Always include cookies for HttpOnly refresh tokens
  };

  let response;
  try {
    response = await fetch(url, fetchOptions);
  } catch (netErr) {
    console.error(`[ApiClient] Network connection failure to ${url}:`, netErr);
    throw new Error('Unable to connect to the backend server. Please verify the server is running on port 5000.');
  }

  // Handle 401 Unauthorized by attempting a token refresh
  if (response.status === 401 && !isRetry && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/refresh')) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      const retryHeaders = {
        ...headers,
        'Authorization': `Bearer ${newToken}`
      };
      return request(endpoint, { ...options, headers: retryHeaders }, true);
    }
  }

  // Parse response
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/pdf') || contentType.includes('application/octet-stream')) {
    if (!response.ok) {
      throw new Error(`File download failed with status ${response.status}`);
    }
    return response.blob();
  }

  let body;
  try {
    body = await response.json();
  } catch (err) {
    if (!response.ok) {
      throw new Error(`Server returned HTTP ${response.status}`);
    }
    return null;
  }

  if (!response.ok) {
    const errorMsg = body?.message || body?.error || `Request failed with HTTP ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = body;
    throw error;
  }

  return body;
}

export const apiClient = {
  get: (url, options = {}) => request(url, { method: 'GET', ...options }),
  post: (url, data, options = {}) => {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return request(url, { method: 'POST', body, ...options });
  },
  put: (url, data, options = {}) => {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return request(url, { method: 'PUT', body, ...options });
  },
  patch: (url, data, options = {}) => {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return request(url, { method: 'PATCH', body, ...options });
  },
  delete: (url, options = {}) => request(url, { method: 'DELETE', ...options }),
  
  // File upload helper
  upload: (url, formData, options = {}) => {
    return request(url, {
      method: 'POST',
      body: formData,
      ...options
    });
  },

  // Token management shortcuts
  token: tokenStore,
  refreshAccessToken
};

export default apiClient;
