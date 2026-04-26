// ─────────────────────────────────────────────────────────────────────────────
// src/api/tasks.api.js
// Task management — tasks, subtasks, comments, attachments, watchers
// ─────────────────────────────────────────────────────────────────────────────

import api, { unwrap } from './axios';

// ═════════════════════════════════════════════════════════════════════════════
// TASKS
// ═════════════════════════════════════════════════════════════════════════════

// ── GET /tasks ────────────────────────────────────────────────────────────────
// Roles: Any authenticated
//   MANAGER/ADMIN: all tasks across their projects
//   EMPLOYEE:      tasks assigned to or created by them
// Query params (all optional):
//   page:       number
//   limit:      number
//   projectId:  number
//   assignedTo: number  (userId)
//   status:     'TO_DO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'IN_QA' | 'IN_UAT' | 'READY_FOR_RELEASE' | 'DONE'
//   type:       'STORY' | 'TASK' | 'BUG' | 'FEATURE' | 'IMPROVEMENT' | 'SUB_TASK' | 'RESEARCH' | 'DOCUMENTATION'
//   priority:   'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
//   search:     string  (searches title and description)
// Response: PageResponse { items: Task[], pagination }
export const getTasks = async (params = {}) => {
  const res = await api.get('/tasks', { params });
  return unwrap(res);
};

// ── GET /tasks/:id ────────────────────────────────────────────────────────────
// Roles: Any authenticated (must have project access)
// Response: Full Task with:
//   subtasks:    SubtaskResponse[]
//   attachments: AttachmentResponse[]
//   watcherIds:  number[]
//   tags:        string[]
//   assignedTo:  { id, name, avatar }
//   assignedBy:  { id, name, avatar }
export const getTaskById = async (id) => {
  const res = await api.get(`/tasks/${id}`);
  return unwrap(res);
};

// ── POST /tasks ───────────────────────────────────────────────────────────────
// Roles: Any authenticated
//   MANAGER/ADMIN: can assign to any project member
//   EMPLOYEE:      assignedTo must be own userId
// Request:
//   title:          string (required)
//   description:    string
//   type:           TaskType  (default TASK)
//   status:         TaskStatus (default TO_DO)
//   priority:       PriorityLevel (default MEDIUM)
//   projectId:      number (required)
//   assignedTo:     number (userId)
//   estimatedHours: number (decimal, e.g. 4.5)
//   startDate:      'YYYY-MM-DD'
//   dueDate:        'YYYY-MM-DD'
//   storyPoints:    number
//   tags:           string[]  (tag names — auto-created if don't exist)
// Response: Created Task object
export const createTask = async (payload) => {
  const res = await api.post('/tasks', payload);
  return unwrap(res);
};

// ── PUT /tasks/:id ────────────────────────────────────────────────────────────
// Roles: MANAGER (any task in their project), EMPLOYEE (own tasks only)
// Request: Same fields as createTask — all optional
// Response: Updated Task object
// Note: Fires TASK_UPDATED notification to all watchers
export const updateTask = async (id, payload) => {
  const res = await api.put(`/tasks/${id}`, payload);
  return unwrap(res);
};

// ── DELETE /tasks/:id ─────────────────────────────────────────────────────────
// Roles: MANAGER, or EMPLOYEE who created the task
// Response: { message: "Task deleted" } — also soft-deletes all subtasks
export const deleteTask = async (id) => {
  const res = await api.delete(`/tasks/${id}`);
  return unwrap(res);
};

// ── PATCH /tasks/:id/status ───────────────────────────────────────────────────
// Roles: Any authenticated (must have task access)
// Request: { status: TaskStatus }
// Response: Updated Task object
// Side effects on DONE:
//   - progress set to 100%
//   - completed_date set by DB trigger
//   - XP awarded to assignee
//   - Achievement evaluation runs
//   - TASK_COMPLETED notification sent to all watchers
export const updateTaskStatus = async (id, status) => {
  const res = await api.patch(`/tasks/${id}/status`, { status });
  return unwrap(res);
};

// ── PATCH /tasks/:id/progress ─────────────────────────────────────────────────
// Roles: Any authenticated (must have task access)
// Request: { progress: number }  — 0 to 100
// Response: Updated Task object
// Note: Setting progress to 100 auto-moves status to DONE
export const updateTaskProgress = async (id, progress) => {
  const res = await api.patch(`/tasks/${id}/progress`, { progress });
  return unwrap(res);
};

// ── PATCH /tasks/:id/assign ───────────────────────────────────────────────────
// Roles: MANAGER, ADMIN only
// Request: { assignedTo: number }  — userId (must be project member)
// Response: Updated Task object
// Note: Fires TASK_ASSIGNED notification to new assignee
export const assignTask = async (id, assignedTo) => {
  const res = await api.patch(`/tasks/${id}/assign`, { assignedTo });
  return unwrap(res);
};

// ═════════════════════════════════════════════════════════════════════════════
// SUBTASKS
// ═════════════════════════════════════════════════════════════════════════════

// ── POST /tasks/:id/subtasks ──────────────────────────────────────────────────
// Roles: Any authenticated (same rules as createTask)
// Request:
//   title:          string (required)
//   description:    string
//   priority:       PriorityLevel
//   assignedTo:     number
//   estimatedHours: number
//   dueDate:        'YYYY-MM-DD'
// Response: Created Subtask (type is auto-set to SUB_TASK, parentTaskId set)
export const createSubtask = async (parentTaskId, payload) => {
  const res = await api.post(`/tasks/${parentTaskId}/subtasks`, payload);
  return unwrap(res);
};

// ═════════════════════════════════════════════════════════════════════════════
// COMMENTS
// ═════════════════════════════════════════════════════════════════════════════

// ── GET /tasks/:id/comments ───────────────────────────────────────────────────
// Roles: Any authenticated
// Query: page, limit
// Response: PageResponse { items: CommentResponse[], pagination }
// CommentResponse shape:
//   { id, taskId, user: { id, name, avatar }, parentCommentId,
//     comment, mentions: [ { id, name, avatar } ], isEdited,
//     replies: CommentResponse[], createdAt }
export const getTaskComments = async (taskId, params = {}) => {
  const res = await api.get(`/tasks/${taskId}/comments`, { params });
  return unwrap(res);
};

// ── POST /tasks/:id/comments ──────────────────────────────────────────────────
// Roles: Any authenticated
// Request:
//   comment:        string (required)
//   parentCommentId: number  (null = top-level, number = reply to comment)
//   mentionUserIds:  number[]  — user IDs to @mention
//                               mentioned users get MENTION notification
//                               response includes full { id, name, avatar } for each
// Response: CommentResponse
export const addTaskComment = async (taskId, comment, parentCommentId = null, mentionUserIds = []) => {
  const res = await api.post(`/tasks/${taskId}/comments`, {
    comment,
    parentCommentId,
    mentionUserIds,
  });
  return unwrap(res);
};

// ═════════════════════════════════════════════════════════════════════════════
// ATTACHMENTS
// ═════════════════════════════════════════════════════════════════════════════

// ── POST /tasks/:id/attachments ───────────────────────────────────────────────
// Roles: Any authenticated
// Request: multipart/form-data with field 'file'
// Response: AttachmentResponse { id, fileName, fileUrl, fileSize, fileType, uploadedBy, createdAt }
// Note: File metadata stored in DB; actual file storage not configured (stub)
export const uploadTaskAttachment = async (taskId, file) => {
  const formData = new FormData();
  formData.append('file', {
    uri:  file.uri,
    name: file.name || 'attachment',
    type: file.mimeType || 'application/octet-stream',
  });
  const res = await api.post(`/tasks/${taskId}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return unwrap(res);
};

// ── DELETE /tasks/:id/attachments/:attachmentId ───────────────────────────────
// Roles: Uploader or MANAGER
// Response: { message: "Attachment deleted" }
export const deleteTaskAttachment = async (taskId, attachmentId) => {
  const res = await api.delete(`/tasks/${taskId}/attachments/${attachmentId}`);
  return unwrap(res);
};

// ═════════════════════════════════════════════════════════════════════════════
// WATCHERS
// ═════════════════════════════════════════════════════════════════════════════

// ── POST /tasks/:id/watchers ──────────────────────────────────────────────────
// Roles: Any authenticated — adds YOURSELF as watcher
// Response: { message: "Now watching this task" }
// Effect: You receive TASK_UPDATED, TASK_COMPLETED, COMMENT_ADDED notifications for this task
export const watchTask = async (taskId) => {
  const res = await api.post(`/tasks/${taskId}/watchers`);
  return unwrap(res);
};

// ── DELETE /tasks/:id/watchers/:userId ────────────────────────────────────────
// Roles: Own watcher only (remove yourself)
// Response: { message: "Stopped watching this task" }
export const unwatchTask = async (taskId, userId) => {
  const res = await api.delete(`/tasks/${taskId}/watchers/${userId}`);
  return unwrap(res);
};
