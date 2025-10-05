import axios from 'axios';
import { getCookie, setCookie } from '../cookie';

// Track if a refresh is in progress and store the promise
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

// Function to refresh the token (you should implement this based on your backend)
async function refreshToken() {
  try {
    const token = getCookie('auth-token');

    const response = await fetch('https://api.vanish.trade/v3/auth/refresh_token', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      return data.access_token;
    } else {
      console.log('Failed to refresh token');
      return null;
    }
  } catch (error) {
    console.log('Error refreshing token:', error);
    return null;
  }
}

// Request interceptor to add the token to each request
axios.interceptors.request.use(
  (config) => {
    // Get the auth token from local storage
    const token = getCookie('auth-token');
    // If token exists, attach it to the Authorization header
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401 errors and refresh token
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      // If a refresh is already in progress, wait for it
      if (isRefreshing && refreshPromise) {
        try {
          const newToken = await refreshPromise;
          if (newToken) {
            // Update the failed request with the new token and retry
            error.config.headers['Authorization'] = `Bearer ${newToken}`;
            return axios(error.config);
          }
        } catch (refreshError) {
          console.log('Error waiting for token refresh:', refreshError);
        }
        return Promise.reject(error);
      }

      // Start a new refresh process
      if (!isRefreshing) {
        isRefreshing = true;
        refreshPromise = refreshToken()
          .then((newToken) => {
            if (newToken) {
              setCookie('auth-token', newToken);
            }
            return newToken;
          })
          .finally(() => {
            // Reset the refresh state
            isRefreshing = false;
            refreshPromise = null;
          });

        try {
          const newToken = await refreshPromise;
          if (newToken) {
            // Update the failed request with the new token and retry
            error.config.headers['Authorization'] = `Bearer ${newToken}`;
            return axios(error.config);
          }
        } catch (refreshError) {
          console.log('Error during token refresh:', refreshError);
        }
      }
    }
    return Promise.reject(error);
  }
);

export default axios;
