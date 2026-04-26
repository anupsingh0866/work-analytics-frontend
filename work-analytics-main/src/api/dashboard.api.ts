import api, { unwrap } from './axios';

export const getDashboardStats = async () => {
    const res = await api.get('/dashboard/statistics');
    return unwrap(res);
};

export const getTeamPerformance = async () => {
    const res = await api.get('/dashboard/team-performance');
    return unwrap(res);
};

export const getProjectAnalytics = async (projectId: number | string) => {
    const res = await api.get('/dashboard/project-analytics', { params: { projectId } });
    return unwrap(res);
};

export const getUserAnalytics = async (userId: number | string | null = null, period = 'MONTH') => {
    const res = await api.get('/dashboard/user-analytics', {
        params: { ...(userId && { userId }), period }
    });
    return unwrap(res);
};
