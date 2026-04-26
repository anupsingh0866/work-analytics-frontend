import api, { unwrap } from './axios';

export const getProfile = async () => {
    const res = await api.get('/profile');
    return unwrap(res);
};

export const updateProfile = async (payload: any) => {
    const res = await api.put('/profile', payload);
    return unwrap(res);
};

export const updatePassword = async (currentPassword: string, newPassword: string) => {
    const res = await api.put('/profile/password', { currentPassword, newPassword });
    return unwrap(res);
};

export const updateSettings = async (payload: any) => {
    const res = await api.put('/profile/settings', payload);
    return unwrap(res);
};

export const getAchievements = async () => {
    const res = await api.get('/profile/achievements');
    return unwrap(res);
};

export const getActivityHistory = async (params = {}) => {
    const res = await api.get('/profile/activity', { params });
    return unwrap(res);
};

export const getPerformanceHistory = async (period = 'MONTH') => {
    const res = await api.get('/profile/performance', { params: { period } });
    return unwrap(res);
};
