// ─────────────────────────────────────────────────────────────────────────────
// src/api/users.api.js
// User management endpoints — most require MANAGER or ADMIN role
// ─────────────────────────────────────────────────────────────────────────────

import api, { unwrap } from './axios';

// ── GET /users ────────────────────────────────────────────────────────────────
// Roles: MANAGER, ADMIN
// Query params (all optional):
//   page:   number  (1-based, default 1)
//   limit:  number  (default 20)
//   role:   'EMPLOYEE' | 'MANAGER' | 'ADMIN'
//   status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
//   search: string  (searches name and email)
// Response: PageResponse { items: User[], pagination: { total, page, limit, totalPages } }
export const getUsers = async (params = {}) => {
  const res = await api.get('/users', { params });
  return unwrap(res);
};

// ── GET /users/:id ────────────────────────────────────────────────────────────
// Roles: MANAGER, ADMIN (or own profile)
// Response: Full User object with task count stats
export const getUserById = async (id) => {
  const res = await api.get(`/users/${id}`);
  return unwrap(res);
};

// ── POST /users ───────────────────────────────────────────────────────────────
// Roles: MANAGER, ADMIN — creates user directly (no approval needed)
// Request: { name, email, password, role, phone?, department?, designation?, canManageUsers }
// Response: Created User object
export const createUser = async (payload) => {
  const res = await api.post('/users', payload);
  return unwrap(res);
};

// ── PUT /users/:id ────────────────────────────────────────────────────────────
// Roles: MANAGER, ADMIN
// Request: { name?, phone?, department?, designation? } — partial update, null = ignore
// Response: Updated User object
export const updateUser = async (id, payload) => {
  const res = await api.put(`/users/${id}`, payload);
  return unwrap(res);
};

// ── DELETE /users/:id ─────────────────────────────────────────────────────────
// Roles: MANAGER, ADMIN — soft delete (sets deleted_at)
// Response: { message: "User deleted successfully" }
export const deleteUser = async (id) => {
  const res = await api.delete(`/users/${id}`);
  return unwrap(res);
};

// ── PATCH /users/:id/status ───────────────────────────────────────────────────
// Roles: MANAGER, ADMIN
// Request: { isActive: boolean }
// Response: { message: "User activated/deactivated" }
export const toggleUserStatus = async (id, isActive) => {
  const res = await api.patch(`/users/${id}/status`, { isActive });
  return unwrap(res);
};

// ── PATCH /users/:id/role ─────────────────────────────────────────────────────
// Roles: ADMIN only
// Request: { role: 'EMPLOYEE' | 'MANAGER' | 'ADMIN', canManageUsers: boolean }
// Response: { message: "Role updated successfully" }
export const updateUserRole = async (id, role, canManageUsers) => {
  const res = await api.patch(`/users/${id}/role`, { role, canManageUsers });
  return unwrap(res);
};

// ── GET /users/pending ────────────────────────────────────────────────────────
// Roles: MANAGER, ADMIN
// Response: Array of PendingUser objects with { id, name, email, requestedRole, requestDate }
export const getPendingUsers = async () => {
  const res = await api.get('/users/pending');
  return unwrap(res);
};

// ── POST /users/pending/:id/approve ──────────────────────────────────────────
// Roles: MANAGER, ADMIN
// Request: { role: 'EMPLOYEE' | 'MANAGER', canManageUsers: boolean }
// Response: Created User object (moved from pending to active)
export const approvePendingUser = async (pendingId, role, canManageUsers = false) => {
  const res = await api.post(`/users/pending/${pendingId}/approve`, { role, canManageUsers });
  return unwrap(res);
};

// ── DELETE /users/pending/:id/reject ─────────────────────────────────────────
// Roles: MANAGER, ADMIN
// Response: { message: "User request rejected" }
export const rejectPendingUser = async (pendingId) => {
  const res = await api.delete(`/users/pending/${pendingId}/reject`);
  return unwrap(res);
};

// ── GET /users/managers ───────────────────────────────────────────────────────
// Roles: Any authenticated
// Response: Array of { id, name, email, avatar } — for dropdown/select
export const getManagers = async () => {
  const res = await api.get('/users/managers');
  return unwrap(res);
};

// ── GET /users/employees ──────────────────────────────────────────────────────
// Roles: Any authenticated
// Response: Array of { id, name, email, avatar, department } — for assign dropdown
export const getEmployees = async () => {
  const res = await api.get('/users/employees');
  return unwrap(res);
};
