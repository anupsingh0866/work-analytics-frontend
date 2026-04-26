import api, { unwrap } from './axios';

export const getWorkLogs = async (params = {}) => {
    const res = await api.get('/work-logs', { params });
    return unwrap(res);
};

export const logWork = async (taskId: number | string, hours: number, description = '', logDate: string | null = null) => {
    const res = await api.post('/work-logs', {
        taskId, hours, description,
        logDate: logDate || new Date().toISOString().split('T')[0],
    });
    return unwrap(res);
};

export const updateWorkLog = async (id: number | string, payload: any) => {
    const res = await api.put(`/work-logs/${id}`, payload);
    return unwrap(res);
};

export const deleteWorkLog = async (id: number | string) => {
    const res = await api.delete(`/work-logs/${id}`);
    return unwrap(res);
};

export const getWorkLogSummary = async (startDate: string, endDate: string) => {
    const res = await api.get('/work-logs/summary', { params: { startDate, endDate } });
    return unwrap(res);
};
