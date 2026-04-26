import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as authApi from './auth.api';
import * as userApi from './users.api';
import * as projectApi from './projects.api';
import * as taskApi from './tasks.api';
import * as workLogApi from './worklogs.api';
import * as dashboardApi from './dashboard.api';
import * as profileApi from './profile.api';
import * as notificationApi from './notifications.api';
import * as teamApi from './team.api';
import * as reportApi from './reports.api';

export { authApi, userApi, projectApi, taskApi, workLogApi, dashboardApi, profileApi, notificationApi, teamApi, reportApi };
export { default as api, TokenStorage } from './axios';

// ── Query Keys ───────────────────────────────────────────────────────────────

export const QUERY_KEYS = {
    DASHBOARD_STATS: ['dashboard', 'stats'],
    TEAM_PERFORMANCE: ['dashboard', 'team-performance'],
    PROJECT_ANALYTICS: (id: any) => ['dashboard', 'project-analytics', id],
    USER_ANALYTICS: (id: any) => ['dashboard', 'user-analytics', id],

    PROJECTS: (p: any) => ['projects', p],
    PROJECT: (id: any) => ['projects', id],
    PROJECT_STATS: (id: any) => ['projects', id, 'statistics'],

    TASKS: (p: any) => ['tasks', p],
    TASK: (id: any) => ['tasks', id],
    TASK_COMMENTS: (id: any, p: any) => ['tasks', id, 'comments', p],

    WORK_LOGS: (p: any) => ['work-logs', p],
    WORK_LOG_SUMMARY: (p: any) => ['work-logs', 'summary', p],

    NOTIFICATIONS: (p: any) => ['notifications', p],
    UNREAD_COUNT: ['notifications', 'unread-count'],

    PROFILE: ['profile'],
    ACHIEVEMENTS: ['profile', 'achievements'],
    ACTIVITY: (p: any) => ['profile', 'activity', p],
    PERFORMANCE_HISTORY: (period: any) => ['profile', 'performance', period],

    TEAM: (p: any) => ['team', p],
    TEAM_MEMBER: (id: any) => ['team', id],
    WORKLOAD: (id: any) => ['team', 'workload', id],
};

// ── Team Hooks ───────────────────────────────────────────────────────────────

export const useTeam = (params?: any) =>
    useQuery({ queryKey: QUERY_KEYS.TEAM(params), queryFn: () => teamApi.getTeam(params) });

export const useTeamMember = (id: string | number) =>
    useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBER(String(id)), queryFn: () => teamApi.getTeamMember(id), enabled: !!id });

// ── Dashboard Hooks ──────────────────────────────────────────────────────────

export const useDashboardStats = () =>
    useQuery({ queryKey: QUERY_KEYS.DASHBOARD_STATS, queryFn: dashboardApi.getDashboardStats });

export const useTeamPerformance = () =>
    useQuery({ queryKey: QUERY_KEYS.TEAM_PERFORMANCE, queryFn: dashboardApi.getTeamPerformance });

export const useUserAnalytics = (id: string | number) =>
    useQuery({ queryKey: QUERY_KEYS.USER_ANALYTICS(String(id)), queryFn: () => dashboardApi.getUserAnalytics(id), enabled: !!id });

// ── User Management Hooks ───────────────────────────────────────────────────

export const useUsers = (params?: any) =>
    useQuery({ queryKey: ['users', params], queryFn: () => userApi.getUsers(params) });

export const useApproveUser = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: userApi.approveUser,
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['users'] });
            qc.invalidateQueries({ queryKey: ['team'] });
        },
    });
};

export const useRejectUser = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: userApi.rejectUser,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
    });
};

export const useUpdateUserRole = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, role }: { id: number; role: string }) => userApi.updateUserRole(id, role),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['users'] });
            qc.invalidateQueries({ queryKey: ['team'] });
        },
    });
};

// ── Project Hooks ─────────────────────────────────────────────────────────────

export const useProjects = (params?: any) =>
    useQuery({ queryKey: QUERY_KEYS.PROJECTS(params), queryFn: () => projectApi.getProjects(params) });

export const useProject = (id: any) =>
    useQuery({ queryKey: QUERY_KEYS.PROJECT(id), queryFn: () => projectApi.getProjectById(id), enabled: !!id });

export const useCreateProject = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: projectApi.createProject,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
    });
};

export const useUpdateProject = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, ...payload }: { id: number | string;[key: string]: any }) => projectApi.updateProject(id, payload),
        onSuccess: (_, variables: any) => {
            qc.invalidateQueries({ queryKey: ['projects'] });
            qc.invalidateQueries({ queryKey: QUERY_KEYS.PROJECT(String(variables.id)) });
        },
    });
};

// ── Task Hooks ────────────────────────────────────────────────────────────────

export const useTasks = (params?: any) =>
    useQuery({ queryKey: QUERY_KEYS.TASKS(params), queryFn: () => taskApi.getTasks(params) });

export const useTask = (id: string | number) =>
    useQuery({ queryKey: QUERY_KEYS.TASK(String(id)), queryFn: () => taskApi.getTaskById(id), enabled: !!id });

export const useCreateTask = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: taskApi.createTask,
        onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
    });
};

export const useUpdateTaskStatus = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status }: { id: string | number; status: string }) => taskApi.updateTaskStatus(id, status),
        onSuccess: (_, variables) => {
            qc.invalidateQueries({ queryKey: QUERY_KEYS.TASK(String(variables.id)) });
            qc.invalidateQueries({ queryKey: ['tasks'] });
            qc.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD_STATS });
        },
    });
};

export const useTaskComments = (taskId: string | number) =>
    useQuery({ queryKey: ['comments', String(taskId)], queryFn: () => taskApi.getTaskComments(taskId) });

export const useAddComment = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ taskId, comment }: { taskId: string | number; comment: string }) => taskApi.addTaskComment(taskId, comment),
        onSuccess: (_, variables) => qc.invalidateQueries({ queryKey: ['comments', String(variables.taskId)] }),
    });
};

// ── Work Log Hooks ────────────────────────────────────────────────────────────

export const useWorkLogs = (params?: any) =>
    useQuery({ queryKey: QUERY_KEYS.WORK_LOGS(params), queryFn: () => workLogApi.getWorkLogs(params) });

export const useLogWork = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ taskId, hours, description, logDate }: any) =>
            workLogApi.logWork(taskId, hours, description, logDate),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['work-logs'] });
            qc.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
};

// ── Notification Hooks ────────────────────────────────────────────────────────

export const useNotifications = (params?: any) =>
    useQuery({ queryKey: QUERY_KEYS.NOTIFICATIONS(params), queryFn: () => notificationApi.getNotifications(params) });

export const useUnreadCount = () =>
    useQuery({
        queryKey: QUERY_KEYS.UNREAD_COUNT,
        queryFn: notificationApi.getUnreadCount,
        refetchInterval: 30000,
    });

// ── Profile Hooks ─────────────────────────────────────────────────────────────

export const useChangePassword = () =>
    useMutation({ mutationFn: authApi.changePassword });

export const useProfile = () =>
    useQuery({ queryKey: QUERY_KEYS.PROFILE, queryFn: profileApi.getProfile });

export const useUpdateProfile = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: profileApi.updateProfile,
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.PROFILE }),
    });
};

export const useAchievements = () =>
    useQuery({ queryKey: QUERY_KEYS.ACHIEVEMENTS, queryFn: profileApi.getAchievements });

export const useActivityHistory = (params?: any) =>
    useQuery({ queryKey: QUERY_KEYS.ACTIVITY(params), queryFn: () => profileApi.getActivityHistory(params) });

export const usePerformanceHistory = (period?: string) =>
    useQuery({ queryKey: QUERY_KEYS.PERFORMANCE_HISTORY(period), queryFn: () => profileApi.getPerformanceHistory(period) });

export const useTaskWorklogs = (taskId: string | number) =>
    useQuery({ queryKey: ['work-logs', 'task', String(taskId)], queryFn: () => workLogApi.getWorkLogs({ taskId }), enabled: !!taskId });
