// ─────────────────────────────────────────────────────────────────────────────
// src/api/index.js
// Central export — import everything from here in your components
// Usage: import { authApi, taskApi, projectApi } from '../api';
// ─────────────────────────────────────────────────────────────────────────────

export * as authApi        from './auth.api';
export * as userApi        from './users.api';
export * as projectApi     from './projects.api';
export * as taskApi        from './tasks.api';
export * as workLogApi     from './worklogs.api';
export * as dashboardApi   from './dashboard.api';
export * as profileApi     from './profile.api';
export * as notificationApi from './notifications.api';
export * as teamApi        from './team.api';
export * as reportApi      from './reports.api';

export { default as api, TokenStorage } from './axios';


// ─────────────────────────────────────────────────────────────────────────────
// REACT QUERY HOOKS (if you use @tanstack/react-query — recommended)
//
// Install: npm install @tanstack/react-query
// Wrap your app: <QueryClientProvider client={queryClient}><App /></QueryClientProvider>
// ─────────────────────────────────────────────────────────────────────────────

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as projectApiFns     from './projects.api';
import * as taskApiImport     from './tasks.api';
import * as dashboardApiFns   from './dashboard.api';
import * as notifApiFns       from './notifications.api';
import * as profileApiImport  from './profile.api';
import * as worklogApiImport  from './worklogs.api';

// Query key constants — prevents typos and enables precise cache invalidation
export const QUERY_KEYS = {
  DASHBOARD_STATS:      ['dashboard', 'stats'],
  TEAM_PERFORMANCE:     ['dashboard', 'team-performance'],
  PROJECT_ANALYTICS:    (id)    => ['dashboard', 'project-analytics', id],
  USER_ANALYTICS:       (id)    => ['dashboard', 'user-analytics', id],

  PROJECTS:             (p)     => ['projects', p],
  PROJECT:              (id)    => ['projects', id],
  PROJECT_STATS:        (id)    => ['projects', id, 'statistics'],

  TASKS:                (p)     => ['tasks', p],
  TASK:                 (id)    => ['tasks', id],
  TASK_COMMENTS:        (id, p) => ['tasks', id, 'comments', p],

  WORK_LOGS:            (p)     => ['work-logs', p],
  WORK_LOG_SUMMARY:     (p)     => ['work-logs', 'summary', p],

  NOTIFICATIONS:        (p)     => ['notifications', p],
  UNREAD_COUNT:         ['notifications', 'unread-count'],

  PROFILE:              ['profile'],
  ACHIEVEMENTS:         ['profile', 'achievements'],
  ACTIVITY:             (p)     => ['profile', 'activity', p],
  PERFORMANCE_HISTORY:  (period)=> ['profile', 'performance', period],

  TEAM:                 (p)     => ['team', p],
  TEAM_MEMBER:          (id)    => ['team', id],
  WORKLOAD:             (id)    => ['team', 'workload', id],
};

// ── Dashboard Hooks ──────────────────────────────────────────────────────────

export const useDashboardStats = () =>
  useQuery({ queryKey: QUERY_KEYS.DASHBOARD_STATS, queryFn: dashboardApiFns.getDashboardStats });

export const useTeamPerformance = () =>
  useQuery({ queryKey: QUERY_KEYS.TEAM_PERFORMANCE, queryFn: dashboardApiFns.getTeamPerformance });

export const useProjectAnalytics = (projectId) =>
  useQuery({ queryKey: QUERY_KEYS.PROJECT_ANALYTICS(projectId), queryFn: () => dashboardApiFns.getProjectAnalytics(projectId), enabled: !!projectId });

export const useUserAnalytics = (userId, period = 'MONTH') =>
  useQuery({ queryKey: QUERY_KEYS.USER_ANALYTICS(userId), queryFn: () => dashboardApiFns.getUserAnalytics(userId, period) });

// ── Project Hooks ─────────────────────────────────────────────────────────────

export const useProjects = (params) =>
  useQuery({ queryKey: QUERY_KEYS.PROJECTS(params), queryFn: () => projectApiFns.getProjects(params) });

export const useProject = (id) =>
  useQuery({ queryKey: QUERY_KEYS.PROJECT(id), queryFn: () => projectApiFns.getProjectById(id), enabled: !!id });

export const useProjectStats = (id) =>
  useQuery({ queryKey: QUERY_KEYS.PROJECT_STATS(id), queryFn: () => projectApiFns.getProjectStatistics(id), enabled: !!id });

export const useCreateProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: projectApiFns.createProject,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
};

export const useUpdateProject = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => projectApiFns.updateProject(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PROJECT(id) });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
};

export const useUpdateProjectStatus = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (status) => projectApiFns.updateProjectStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.PROJECT(id) }),
  });
};

// ── Task Hooks ────────────────────────────────────────────────────────────────

export const useTasks = (params) =>
  useQuery({ queryKey: QUERY_KEYS.TASKS(params), queryFn: () => taskApiImport.getTasks(params) });

export const useTask = (id) =>
  useQuery({ queryKey: QUERY_KEYS.TASK(id), queryFn: () => taskApiImport.getTaskById(id), enabled: !!id });

export const useTaskComments = (taskId, params = {}) =>
  useQuery({ queryKey: QUERY_KEYS.TASK_COMMENTS(taskId, params), queryFn: () => taskApiImport.getTaskComments(taskId, params), enabled: !!taskId });

export const useCreateTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: taskApiImport.createTask,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
};

export const useUpdateTaskStatus = (id) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (status) => taskApiImport.updateTaskStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.TASK(id) });
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD_STATS });
    },
  });
};

export const useAddComment = (taskId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ comment, parentCommentId, mentionUserIds }) =>
      taskApiImport.addTaskComment(taskId, comment, parentCommentId, mentionUserIds),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', taskId, 'comments'] }),
  });
};

// ── Work Log Hooks ────────────────────────────────────────────────────────────

export const useWorkLogs = (params) =>
  useQuery({ queryKey: QUERY_KEYS.WORK_LOGS(params), queryFn: () => worklogApiImport.getWorkLogs(params) });

export const useWorkLogSummary = (startDate, endDate) =>
  useQuery({ queryKey: QUERY_KEYS.WORK_LOG_SUMMARY({ startDate, endDate }), queryFn: () => worklogApiImport.getWorkLogSummary(startDate, endDate) });

export const useLogWork = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, hours, description, logDate }) =>
      worklogApiImport.logWork(taskId, hours, description, logDate),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['work-logs'] });
      qc.invalidateQueries({ queryKey: ['tasks'] }); // logged_hours refreshed
    },
  });
};

// ── Notification Hooks ────────────────────────────────────────────────────────

export const useNotifications = (params) =>
  useQuery({ queryKey: QUERY_KEYS.NOTIFICATIONS(params), queryFn: () => notifApiFns.getNotifications(params) });

export const useUnreadCount = () =>
  useQuery({
    queryKey: QUERY_KEYS.UNREAD_COUNT,
    queryFn: notifApiFns.getUnreadCount,
    refetchInterval: 30000, // poll every 30 seconds for new notifications
  });

export const useMarkAsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notifApiFns.markAsRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.UNREAD_COUNT });
    },
  });
};

export const useMarkAllAsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notifApiFns.markAllAsRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.UNREAD_COUNT });
    },
  });
};

// ── Profile Hooks ─────────────────────────────────────────────────────────────

export const useProfile = () =>
  useQuery({ queryKey: QUERY_KEYS.PROFILE, queryFn: profileApiImport.getProfile });

export const useAchievements = () =>
  useQuery({ queryKey: QUERY_KEYS.ACHIEVEMENTS, queryFn: profileApiImport.getAchievements });

export const usePerformanceHistory = (period = 'MONTH') =>
  useQuery({ queryKey: QUERY_KEYS.PERFORMANCE_HISTORY(period), queryFn: () => profileApiImport.getPerformanceHistory(period) });

export const useUpdateProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: profileApiImport.updateProfile,
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.PROFILE }),
  });
};

export const useUpdateSettings = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: profileApiImport.updateSettings,
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.PROFILE }),
  });
};
