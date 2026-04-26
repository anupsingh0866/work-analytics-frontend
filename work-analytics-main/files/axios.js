// ─────────────────────────────────────────────────────────────────────────────
// src/api/axios.js
// Central Axios instance — handles base URL, auth headers, token refresh
// ─────────────────────────────────────────────────────────────────────────────

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage'; // React Native
// For React web: import { localStorage } from storage helpers or use js-cookie

// ── Config ───────────────────────────────────────────────────────────────────

const BASE_URL = __DEV__
  ? 'http://192.168.1.X:8080/api/v1'          // replace with your local IP for device testing
  : 'https://workanalytics-backend.onrender.com/api/v1';

// Token storage keys
export const TOKEN_KEYS = {
  ACCESS: 'wa_access_token',
  REFRESH: 'wa_refresh_token',
  USER: 'wa_user',
};

// ── Token helpers ─────────────────────────────────────────────────────────────

export const TokenStorage = {
  async getAccess() { return AsyncStorage.getItem(TOKEN_KEYS.ACCESS); },
  async getRefresh() { return AsyncStorage.getItem(TOKEN_KEYS.REFRESH); },
  async getUser() { const u = await AsyncStorage.getItem(TOKEN_KEYS.USER); return u ? JSON.parse(u) : null; },
  async setTokens(access, refresh) {
    await AsyncStorage.multiSet([
      [TOKEN_KEYS.ACCESS, access],
      [TOKEN_KEYS.REFRESH, refresh],
    ]);
  },
  async setUser(user) { return AsyncStorage.setItem(TOKEN_KEYS.USER, JSON.stringify(user)); },
  async clearAll() { return AsyncStorage.multiRemove(Object.values(TOKEN_KEYS)); },
};

// ── Axios Instance ────────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request Interceptor — attach access token ─────────────────────────────────

api.interceptors.request.use(
  async (config) => {
    const token = await TokenStorage.getAccess();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response Interceptor — handle 401, refresh token ─────────────────────────

let isRefreshing = false;
let failedQueue = [];   // requests waiting while refresh is in progress

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    error ? prom.reject(error) : prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and we haven't retried this request yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await TokenStorage.getRefresh();
        if (!refreshToken) throw new Error('No refresh token');

        // Call refresh endpoint directly (not via api instance to avoid loop)
        const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefresh } = res.data.data.tokens;

        await TokenStorage.setTokens(accessToken, newRefresh);
        api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        await TokenStorage.clearAll();
        // Navigate to login — hook this into your navigation
        // navigationRef.current?.reset({ index: 0, routes: [{ name: 'Login' }] });
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

// ── Response unwrapper ────────────────────────────────────────────────────────
// All our APIs return { success, data } or { success, error }
// This unwraps to just the data, or throws a clean error

export const unwrap = (response) => {
  if (response.data.success) return response.data.data;
  const err = response.data.error;
  throw new Error(err?.message || 'Something went wrong');
};

export default api;
