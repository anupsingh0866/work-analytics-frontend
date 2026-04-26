// ─────────────────────────────────────────────────────────────────────────────
// src/api/worklogs.api.js
// ─────────────────────────────────────────────────────────────────────────────

import api, { unwrap } from './axios';

// ── GET /work-logs ────────────────────────────────────────────────────────────
// Roles: Any authenticated
//   MANAGER/ADMIN: all logs across their projects
//   EMPLOYEE:      own logs only
// Query params (all optional):
//   page, limit, taskId, startDate (YYYY-MM-DD), endDate (YYYY-MM-DD)
// Response: PageResponse { items: WorkLogResponse[], pagination }
// WorkLogResponse: { id, user, task, project, hours, description, logDate, createdAt }
export const getWorkLogs = async (params = {}) => {
  const res = await api.get('/work-logs', { params });
  return unwrap(res);
};

// ── POST /work-logs ───────────────────────────────────────────────────────────
// Roles: Any authenticated
// Request:
//   taskId:      number (required — must be assigned to task or manager)
//   hours:       number (required — decimal, e.g. 4.5)
//   description: string
//   logDate:     'YYYY-MM-DD' (default today)
// Response: WorkLogResponse
// Side effect: tasks.logged_hours auto-updated by DB trigger
export const logWork = async (taskId, hours, description = '', logDate = null) => {
  const res = await api.post('/work-logs', {
    taskId, hours, description,
    logDate: logDate || new Date().toISOString().split('T')[0],
  });
  return unwrap(res);
};

// ── PUT /work-logs/:id ────────────────────────────────────────────────────────
// Roles: Log owner or MANAGER
// Request: { hours?, description?, logDate? } — all optional
// Response: Updated WorkLogResponse
export const updateWorkLog = async (id, payload) => {
  const res = await api.put(`/work-logs/${id}`, payload);
  return unwrap(res);
};

// ── DELETE /work-logs/:id ─────────────────────────────────────────────────────
// Roles: Log owner or MANAGER — soft delete
// Response: { message: "Work log deleted" }
export const deleteWorkLog = async (id) => {
  const res = await api.delete(`/work-logs/${id}`);
  return unwrap(res);
};

// ── GET /work-logs/summary ────────────────────────────────────────────────────
// Roles: Any authenticated (EMPLOYEE sees own, MANAGER sees team)
// Query: startDate, endDate
// Response: {
//   totalHours, thisWeekHours, thisMonthHours,
//   dailyBreakdown: [ { date, hours } ],
//   projectBreakdown: [ { projectId, projectName, hours } ]
// }
export const getWorkLogSummary = async (startDate, endDate) => {
  const res = await api.get('/work-logs/summary', { params: { startDate, endDate } });
  return unwrap(res);
};
