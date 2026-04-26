import api, { unwrap } from './axios';

export const getTaskReport = async (payload: any) => {
    const res = await api.post('/reports/tasks', payload);
    return unwrap(res);
};

export const getPerformanceReport = async (startDate: string, endDate: string) => {
    const res = await api.post('/reports/performance', { startDate, endDate });
    return unwrap(res);
};

export const getTimesheetReport = async (startDate: string, endDate: string) => {
    const res = await api.post('/reports/timesheet', { startDate, endDate });
    return unwrap(res);
};

export const exportReport = async (type: string, format = 'CSV', projectId: number | string | null = null) => {
    const res = await api.get('/reports/export', {
        params: { type, format, ...(projectId && { projectId }) },
        responseType: 'blob',
    });
    return res.data;
};
