// ─────────────────────────────────────────────────────────────────────────────
// src/api/auth.api.js
// All authentication endpoints
// ─────────────────────────────────────────────────────────────────────────────

import api, { unwrap, TokenStorage } from './axios';

// ── POST /auth/login ──────────────────────────────────────────────────────────
// Request:  { email: string, password: string }
// Response: { user: { id, name, email, role, canManageUsers, avatar, department, designation },
//             tokens: { accessToken, refreshToken, expiresIn } }
export const login = async (email, password) => {
  const res = await api.post('/auth/login', { email, password });
  const data = unwrap(res);
  // Persist tokens and user immediately after login
  await TokenStorage.setTokens(data.tokens.accessToken, data.tokens.refreshToken);
  await TokenStorage.setUser(data.user);
  return data;
};

// ── POST /auth/register ───────────────────────────────────────────────────────
// Request:  { name, email, password, phone?, department?, designation?, requestedRole }
// Response: { message: "Registration submitted. Awaiting approval." }
// Note: Creates a pending_user — admin/manager must approve before they can login
export const register = async (payload) => {
  const res = await api.post('/auth/register', payload);
  return unwrap(res);
};

// ── POST /auth/refresh ────────────────────────────────────────────────────────
// Request:  { refreshToken: string }
// Response: { tokens: { accessToken, refreshToken, expiresIn } }
// Note: Called automatically by Axios interceptor — you rarely call this manually
export const refreshTokens = async (refreshToken) => {
  const res = await api.post('/auth/refresh', { refreshToken });
  const data = unwrap(res);
  await TokenStorage.setTokens(data.tokens.accessToken, data.tokens.refreshToken);
  return data;
};

// ── POST /auth/logout ─────────────────────────────────────────────────────────
// Request:  { refreshToken: string }  — revokes the specific refresh token
// Response: { message: "Logged out successfully" }
export const logout = async () => {
  const refreshToken = await TokenStorage.getRefresh();
  try {
    await api.post('/auth/logout', { refreshToken });
  } catch (_) {
    // Even if server call fails, clear local storage
  }
  await TokenStorage.clearAll();
};

// ── POST /auth/forgot-password ────────────────────────────────────────────────
// Request:  { email: string }
// Response: { message: "Password reset email sent" }
// Note: In dev, reset token is logged to server console (email not configured)
export const forgotPassword = async (email) => {
  const res = await api.post('/auth/forgot-password', { email });
  return unwrap(res);
};

// ── POST /auth/reset-password ─────────────────────────────────────────────────
// Request:  { token: string, newPassword: string }
// Response: { message: "Password reset successfully" }
export const resetPassword = async (token, newPassword) => {
  const res = await api.post('/auth/reset-password', { token, newPassword });
  return unwrap(res);
};
