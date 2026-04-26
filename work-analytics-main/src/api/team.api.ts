import api, { unwrap } from './axios';

export const getTeam = async (params = {}) => {
    const res = await api.get('/team', { params });
    return unwrap(res);
};

export const getTeamMember = async (userId: number | string) => {
    const res = await api.get(`/team/${userId}`);
    return unwrap(res);
};

export const getTeamPerformanceReport = async (period = 'MONTH') => {
    const res = await api.get('/team/performance', { params: { period } });
    return unwrap(res);
};

export const getWorkload = async (userId: number | string | null = null) => {
    const res = await api.get('/team/workload', { params: userId ? { userId } : {} });
    return unwrap(res);
};
