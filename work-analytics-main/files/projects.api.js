// ─────────────────────────────────────────────────────────────────────────────
// src/api/projects.api.js
// Project management endpoints
// ─────────────────────────────────────────────────────────────────────────────

import api, { unwrap } from './axios';

// ── GET /projects ─────────────────────────────────────────────────────────────
// Roles: Any authenticated
//   MANAGER/ADMIN: sees all projects they manage
//   EMPLOYEE:      sees only projects they are a member of
// Query params (all optional):
//   page:   number
//   limit:  number
//   status: 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED'
//   search: string  (project name)
// Response: PageResponse { items: Project[], pagination }
export const getProjects = async (params = {}) => {
  const res = await api.get('/projects', { params });
  return unwrap(res);
};

// ── GET /projects/:id ─────────────────────────────────────────────────────────
// Roles: Any authenticated (must be member or manager)
// Response: Full Project with members array [ { userId, name, avatar, role } ]
export const getProjectById = async (id) => {
  const res = await api.get(`/projects/${id}`);
  return unwrap(res);
};

// ── POST /projects ────────────────────────────────────────────────────────────
// Roles: MANAGER, ADMIN
// Request:
//   name:          string (required)
//   description:   string
//   status:        'TO_DO' | 'IN_PROGRESS' | 'COMPLETED'  (default TO_DO)
//   priority:      'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'  (default MEDIUM)
//   startDate:     'YYYY-MM-DD'
//   endDate:       'YYYY-MM-DD'
//   color:         '#HEX'  (default #9b87f5)
//   icon:          string  (emoji or icon name)
//   teamMemberIds: number[]  (user IDs to add as MEMBER)
// Response: Created Project object
export const createProject = async (payload) => {
  const res = await api.post('/projects', payload);
  return unwrap(res);
};

// ── PUT /projects/:id ─────────────────────────────────────────────────────────
// Roles: MANAGER (own projects), ADMIN
// Request: Same fields as createProject — all optional, null = ignore
// Response: Updated Project object
export const updateProject = async (id, payload) => {
  const res = await api.put(`/projects/${id}`, payload);
  return unwrap(res);
};

// ── DELETE /projects/:id ──────────────────────────────────────────────────────
// Roles: MANAGER (own), ADMIN — soft delete
// Response: { message: "Project deleted successfully" }
export const deleteProject = async (id) => {
  const res = await api.delete(`/projects/${id}`);
  return unwrap(res);
};

// ── PATCH /projects/:id/status ────────────────────────────────────────────────
// Roles: MANAGER (own), ADMIN
// Request: { status: 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED' }
// Response: Updated Project object
// Note: Setting COMPLETED auto-sets actual_end_date = today
export const updateProjectStatus = async (id, status) => {
  const res = await api.patch(`/projects/${id}/status`, { status });
  return unwrap(res);
};

// ── POST /projects/:id/members ────────────────────────────────────────────────
// Roles: MANAGER (own), ADMIN
// Request: { userIds: number[], role: 'MEMBER' | 'LEAD' | 'VIEWER' }
// Response: { message: "Members added successfully", addedCount, skippedCount }
// Note: Skips users who are already members (no error, just skips)
export const addProjectMembers = async (id, userIds, role = 'MEMBER') => {
  const res = await api.post(`/projects/${id}/members`, { userIds, role });
  return unwrap(res);
};

// ── DELETE /projects/:id/members/:userId ──────────────────────────────────────
// Roles: MANAGER (own), ADMIN
// Response: { message: "Member removed successfully" }
// Note: Cannot remove the OWNER (project manager)
export const removeProjectMember = async (projectId, userId) => {
  const res = await api.delete(`/projects/${projectId}/members/${userId}`);
  return unwrap(res);
};

// ── GET /projects/:id/statistics ──────────────────────────────────────────────
// Roles: Any authenticated (must be member or manager)
// Response: {
//   totalTasks, completedTasks, inProgressTasks, pendingTasks,
//   totalHoursLogged, progress (0-100),
//   budget, spentAmount, memberCount
// }
export const getProjectStatistics = async (id) => {
  const res = await api.get(`/projects/${id}/statistics`);
  return unwrap(res);
};
