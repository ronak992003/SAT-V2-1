import { getStoredToken, clearTokens } from './authSlice';
import { API_BASE } from '../config/constants';

interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
}

export const apiClient = async (
  endpoint: string,
  options: FetchOptions = {}
): Promise<Response> => {
  const { skipAuth = false, ...fetchOptions } = options;
  let headers: Headers | undefined = undefined;
  // Only set Content-Type for non-FormData bodies
  if (!(fetchOptions.body instanceof FormData)) {
    headers = new Headers(fetchOptions.headers);
    headers.set('Content-Type', 'application/json; charset=utf-8');
  } else {
    headers = new Headers(fetchOptions.headers);
  }

  // Add auth token if not skipped
  if (!skipAuth) {
    const token = getStoredToken();
    if (token) {
      // Sanitize token: remove non-ASCII characters that might cause encoding issues in headers
      const safeToken = token.replace(/[^\x20-\x7E]/g, '');
      headers.set('Authorization', `Bearer ${safeToken}`);
    }
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
  });

  // If unauthorized, clear tokens and redirect to login
  if (response.status === 401) {
    clearTokens();
    window.location.href = '/login';
  }

  return response;
};

export const apiRequest = async <T = any>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> => {
  // Defensive: If body is a string and Content-Type is JSON, 
  // wrap it in a Blob with explicit charset to force UTF-8 binary transmission.
  if (typeof options.body === 'string' && (!(options.headers as any)?.['Content-Type'] || (options.headers as any)['Content-Type'].includes('json'))) {
    options.body = new Blob([options.body], { type: 'application/json; charset=utf-8' });
  }

  const response = await apiClient(endpoint, options);

  let data: any = null;
  const contentType = response.headers.get('Content-Type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    // Try to extract error message from JSON or text
    const errorMsg = (data && (data.message || data.error || data.Status)) || response.statusText || 'API Error';
    throw new Error(`API Error: ${response.status} - ${errorMsg}`);
  }

  return data as T;
};
