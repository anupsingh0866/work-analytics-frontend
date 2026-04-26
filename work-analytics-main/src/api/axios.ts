import axios from 'axios';

// ── Config ───────────────────────────────────────────────────────────────────

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

// Token storage keys
export const TOKEN_KEYS = {
    ACCESS: 'wa_access_token',
    REFRESH: 'wa_refresh_token',
    USER: 'wa_user',
};

// ── Token helpers ─────────────────────────────────────────────────────────────

export const TokenStorage = {
    getAccess() { return localStorage.getItem(TOKEN_KEYS.ACCESS); },
    getRefresh() { return localStorage.getItem(TOKEN_KEYS.REFRESH); },
    getUser() { const u = localStorage.getItem(TOKEN_KEYS.USER); return u ? JSON.parse(u) : null; },
    setTokens(access: string, refresh: string) {
        localStorage.setItem(TOKEN_KEYS.ACCESS, access);
        localStorage.setItem(TOKEN_KEYS.REFRESH, refresh);
    },
    setUser(user: any) { return localStorage.setItem(TOKEN_KEYS.USER, JSON.stringify(user)); },
    clearAll() {
        localStorage.removeItem(TOKEN_KEYS.ACCESS);
        localStorage.removeItem(TOKEN_KEYS.REFRESH);
        localStorage.removeItem(TOKEN_KEYS.USER);
    },
};

// ── Axios Instance ────────────────────────────────────────────────────────────

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 60000,
    headers: { 'Content-Type': 'application/json' },
});

// ── Request Interceptor — attach access token ─────────────────────────────────

api.interceptors.request.use(
    (config) => {
        const token = TokenStorage.getAccess();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error),
);

// ── Response Interceptor — handle 401, refresh token ─────────────────────────

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach((prom) => {
        error ? prom.reject(error) : prom.resolve(token);
    });
    failedQueue = [];
};

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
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
                const refreshToken = TokenStorage.getRefresh();
                if (!refreshToken) throw new Error('No refresh token');

                const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
                const { accessToken, refreshToken: newRefresh } = res.data.data.tokens;

                TokenStorage.setTokens(accessToken, newRefresh);
                api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
                processQueue(null, accessToken);

                originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                TokenStorage.clearAll();
                // Redirect to login if possible, or just reject
                window.location.href = '/login';
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    },
);

// ── Response unwrapper ────────────────────────────────────────────────────────

export const unwrap = (response: any) => {
    if (response.data.success) return response.data.data;
    const err = response.data.error;
    throw new Error(err?.message || 'Something went wrong');
};

export default api;
