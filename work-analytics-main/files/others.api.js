// ─────────────────────────────────────────────────────────────────────────────
// src/api/dashboard.api.js
// ─────────────────────────────────────────────────────────────────────────────

import api, { unwrap } from './axios';

// ── GET /dashboard/statistics ─────────────────────────────────────────────────
// Roles: Any authenticated
//   MANAGER/ADMIN response: team-wide stats + recent activity + project overview
//   EMPLOYEE response:      own stats only
// Response: {
//   totalTasks, completedTasks, inProgressTasks, pendingTasks, overdueTasks,
//   totalHoursThisWeek, performanceScore,
//   completionRate (0-100),
//   recentActivity: ActivityItem[],
//   upcomingDeadlines: Task[],
//   teamMembers?: TeamMemberSummary[]  (MANAGER only)
// }
export const getDashboardStats = async () => {
  const res = await api.get('/dashboard/statistics');
  return unwrap(res);
};

// ── GET /dashboard/team-performance ──────────────────────────────────────────
// Roles: MANAGER, ADMIN
// Response: {
//   members: [ { userId, name, avatar, role, completedTasks, totalTasks,
//                completionRate, totalHoursLogged, performanceScore } ],
//   topPerformers: same shape, top 3
// }
export const getTeamPerformance = async () => {
  const res = await api.get('/dashboard/team-performance');
  return unwrap(res);
};

// ── GET /dashboard/project-analytics ─────────────────────────────────────────
// Roles: Any authenticated (must be member or manager of the project)
// Query: projectId (required)
// Response: {
//   project: { id, name, status, progress },
//   tasksByStatus: { TODO, IN_PROGRESS, DONE, ... },
//   tasksByPriority: { LOW, MEDIUM, HIGH, CRITICAL },
//   hoursLogged, memberCount,
//   recentActivity: ActivityItem[]
// }
export const getProjectAnalytics = async (projectId) => {
  const res = await api.get('/dashboard/project-analytics', { params: { projectId } });
  return unwrap(res);
};

// ── GET /dashboard/user-analytics ────────────────────────────────────────────
// Roles: Any authenticated
//   MANAGER/ADMIN: pass any userId to see that user's analytics
//   EMPLOYEE:      userId param ignored — always returns own analytics
// Query: userId? (number), period: 'WEEK' | 'MONTH' | 'QUARTER' | 'YEAR'
// Response: {
//   userId, userName, performanceScore,
//   totalTasksAssigned, totalTasksCompleted, completionRate,
//   totalHoursLogged,
//   performanceHistory: [ { period, score, tasksCompleted } ],
//   priorityBreakdown: [ { priority, count } ]
// }
export const getUserAnalytics = async (userId = null, period = 'MONTH') => {
  const res = await api.get('/dashboard/user-analytics', {
    params: { ...(userId && { userId }), period }
  });
  return unwrap(res);
};


// ─────────────────────────────────────────────────────────────────────────────
// src/api/profile.api.js
// ─────────────────────────────────────────────────────────────────────────────

// ── GET /profile ──────────────────────────────────────────────────────────────
// Roles: Any authenticated (own profile)
// Response: {
//   id, name, email, phone, avatar, bio, location,
//   role, department, designation, joiningDate,
//   level, xp, nextLevelXp, performanceScore,
//   settings: UserSettings,
//   stats: { completedTasks, totalTasks, totalHoursLogged, completionRate },
//   topAchievements: Achievement[] (top 3 unlocked)
// }
export const getProfile = async () => {
  const res = await api.get('/profile');
  return unwrap(res);
};

// ── PUT /profile ──────────────────────────────────────────────────────────────
// Request: { name?, phone?, location?, bio? }
// Response: Updated profile
export const updateProfile = async (payload) => {
  const res = await api.put('/profile', payload);
  return unwrap(res);
};

// ── PUT /profile/password ─────────────────────────────────────────────────────
// Request: { currentPassword: string, newPassword: string }
// Response: { message: "Password updated successfully" }
// Side effect: all refresh tokens for this user are revoked — user must re-login everywhere
export const updatePassword = async (currentPassword, newPassword) => {
  const res = await api.put('/profile/password', { currentPassword, newPassword });
  return unwrap(res);
};

// ── PUT /profile/settings ─────────────────────────────────────────────────────
// Request: Partial<UserSettings> — send only the fields you want to change
//   theme:                'LIGHT' | 'DARK' | 'AUTO'
//   language:             'en'
//   timezone:             'Asia/Kolkata'
//   emailNotifications:   boolean
//   pushNotifications:    boolean
//   taskReminders:        boolean
//   weeklyReport:         boolean
//   mentionNotifications: boolean
//   showEmail:            boolean
//   showPhone:            boolean
//   tasksPerPage:         number
//   defaultTaskView:      'LIST' | 'KANBAN' | 'CALENDAR'
//   showCompletedTasks:   boolean
export const updateSettings = async (payload) => {
  const res = await api.put('/profile/settings', payload);
  return unwrap(res);
};

// ── GET /profile/achievements ─────────────────────────────────────────────────
// Response: {
//   achievements: [ {
//     id, name, description, rarity, criteriaType, criteriaValue, icon,
//     progress, unlocked, unlockedAt, xpReward
//   } ]
// }
export const getAchievements = async () => {
  const res = await api.get('/profile/achievements');
  return unwrap(res);
};

// ── GET /profile/activity ─────────────────────────────────────────────────────
// Query: page, limit
// Response: PageResponse { items: ActivityItem[] }
// ActivityItem: { id, action, entityType, entityId, details, createdAt }
export const getActivityHistory = async (params = {}) => {
  const res = await api.get('/profile/activity', { params });
  return unwrap(res);
};

// ── GET /profile/performance ──────────────────────────────────────────────────
// Query: period: 'MONTH' | 'YEAR'
// Response: {
//   history: [ { period, score, tasksCompleted, tasksTotal } ]
// }
export const getPerformanceHistory = async (period = 'MONTH') => {
  const res = await api.get('/profile/performance', { params: { period } });
  return unwrap(res);
};


// ─────────────────────────────────────────────────────────────────────────────
// src/api/notifications.api.js
// ─────────────────────────────────────────────────────────────────────────────

// ── GET /notifications ────────────────────────────────────────────────────────
// Query: page, limit, unreadOnly (boolean)
// Response: PageResponse { items: NotificationResponse[] }
// NotificationResponse: {
//   id, type, title, message, isRead, data (jsonb payload), createdAt
// }
// Notification types:
//   TASK_ASSIGNED, TASK_UPDATED, TASK_COMPLETED, COMMENT_ADDED,
//   MENTION, DEADLINE_REMINDER, PROJECT_UPDATED, ACHIEVEMENT_UNLOCKED
export const getNotifications = async (params = {}) => {
  const res = await api.get('/notifications', { params });
  return unwrap(res);
};

// ── GET /notifications/unread-count ──────────────────────────────────────────
// Response: { count: number }
// Use this to drive the badge on the notification bell icon
export const getUnreadCount = async () => {
  const res = await api.get('/notifications/unread-count');
  return unwrap(res);
};

// ── PATCH /notifications/:id/read ─────────────────────────────────────────────
// Response: { message: "Notification marked as read" }
export const markAsRead = async (id) => {
  const res = await api.patch(`/notifications/${id}/read`);
  return unwrap(res);
};

// ── PATCH /notifications/read-all ────────────────────────────────────────────
// Response: { message: "All notifications marked as read" }
export const markAllAsRead = async () => {
  const res = await api.patch('/notifications/read-all');
  return unwrap(res);
};

// ── DELETE /notifications/:id ─────────────────────────────────────────────────
// Response: { message: "Notification deleted" }
export const deleteNotification = async (id) => {
  const res = await api.delete(`/notifications/${id}`);
  return unwrap(res);
};


// ─────────────────────────────────────────────────────────────────────────────
// src/api/team.api.js
// ─────────────────────────────────────────────────────────────────────────────

// ── GET /team ─────────────────────────────────────────────────────────────────
// Roles: Any authenticated
// Query: projectId? (filter by project), search? (name)
// Response: Array of team member summaries
export const getTeam = async (params = {}) => {
  const res = await api.get('/team', { params });
  return unwrap(res);
};

// ── GET /team/:userId ─────────────────────────────────────────────────────────
// Response: Full member profile with stats: { activeTasks, completedTasks, hoursThisMonth }
export const getTeamMember = async (userId) => {
  const res = await api.get(`/team/${userId}`);
  return unwrap(res);
};

// ── GET /team/performance ─────────────────────────────────────────────────────
// Roles: MANAGER, ADMIN
// Query: period: 'WEEK' | 'MONTH' | 'QUARTER'
// Response: performance comparison across all team members
export const getTeamPerformanceReport = async (period = 'MONTH') => {
  const res = await api.get('/team/performance', { params: { period } });
  return unwrap(res);
};

// ── GET /team/workload ────────────────────────────────────────────────────────
// Roles: Any authenticated
// Query: userId? (MANAGER can query others)
// Response: {
//   userId, name,
//   activeTasks: number, overdueTasks: number,
//   estimatedHoursRemaining: number, loggedHoursThisWeek: number,
//   tasksByPriority: { LOW, MEDIUM, HIGH, CRITICAL }
// }
export const getWorkload = async (userId = null) => {
  const res = await api.get('/team/workload', { params: userId ? { userId } : {} });
  return unwrap(res);
};


// ─────────────────────────────────────────────────────────────────────────────
// src/api/reports.api.js
// ─────────────────────────────────────────────────────────────────────────────

// ── POST /reports/tasks ───────────────────────────────────────────────────────
// Roles: MANAGER, ADMIN
// Request: { projectId?, startDate, endDate, format: 'JSON' }
// Response: Task report data
export const getTaskReport = async (payload) => {
  const res = await api.post('/reports/tasks', payload);
  return unwrap(res);
};

// ── POST /reports/performance ─────────────────────────────────────────────────
// Roles: MANAGER, ADMIN
// Request: { startDate, endDate }
// Response: Team performance report
export const getPerformanceReport = async (startDate, endDate) => {
  const res = await api.post('/reports/performance', { startDate, endDate });
  return unwrap(res);
};

// ── POST /reports/timesheet ───────────────────────────────────────────────────
// Roles: Any authenticated (EMPLOYEE sees own, MANAGER sees team)
// Request: { startDate, endDate }
// Response: Timesheet report with daily hour breakdown
export const getTimesheetReport = async (startDate, endDate) => {
  const res = await api.post('/reports/timesheet', { startDate, endDate });
  return unwrap(res);
};

// ── GET /reports/export ───────────────────────────────────────────────────────
// Query: type: 'TASKS' | 'PERFORMANCE' | 'TIMESHEET', format: 'CSV', projectId?
// Response: CSV download
export const exportReport = async (type, format = 'CSV', projectId = null) => {
  const res = await api.get('/reports/export', {
    params: { type, format, ...(projectId && { projectId }) },
    responseType: 'blob',
  });
  return res.data;
};
