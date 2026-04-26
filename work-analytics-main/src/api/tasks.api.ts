import api, { unwrap } from './axios';

export const getTasks = async (params = {}) => {
    const res = await api.get('/tasks', { params });
    return unwrap(res);
};

export const getTaskById = async (id: number | string) => {
    const res = await api.get(`/tasks/${id}`);
    return unwrap(res);
};

export const createTask = async (payload: any) => {
    const res = await api.post('/tasks', payload);
    return unwrap(res);
};

export const updateTask = async (id: number | string, payload: any) => {
    const res = await api.put(`/tasks/${id}`, payload);
    return unwrap(res);
};

export const deleteTask = async (id: number | string) => {
    const res = await api.delete(`/tasks/${id}`);
    return unwrap(res);
};

export const updateTaskStatus = async (id: number | string, status: string) => {
    const res = await api.patch(`/tasks/${id}/status`, { status });
    return unwrap(res);
};

export const updateTaskProgress = async (id: number | string, progress: number) => {
    const res = await api.patch(`/tasks/${id}/progress`, { progress });
    return unwrap(res);
};

export const assignTask = async (id: number | string, assignedTo: number) => {
    const res = await api.patch(`/tasks/${id}/assign`, { assignedTo });
    return unwrap(res);
};

export const createSubtask = async (parentTaskId: number | string, payload: any) => {
    const res = await api.post(`/tasks/${parentTaskId}/subtasks`, payload);
    return unwrap(res);
};

export const getTaskComments = async (taskId: number | string, params = {}) => {
    const res = await api.get(`/tasks/${taskId}/comments`, { params });
    return unwrap(res);
};

export const addTaskComment = async (taskId: number | string, comment: string, parentCommentId: number | null = null, mentionUserIds: number[] = []) => {
    const res = await api.post(`/tasks/${taskId}/comments`, {
        comment,
        parentCommentId,
        mentionUserIds,
    });
    return unwrap(res);
};

export const uploadTaskAttachment = async (taskId: number | string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post(`/tasks/${taskId}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap(res);
};

export const deleteTaskAttachment = async (taskId: number | string, attachmentId: number) => {
    const res = await api.delete(`/tasks/${taskId}/attachments/${attachmentId}`);
    return unwrap(res);
};

export const watchTask = async (taskId: number | string) => {
    const res = await api.post(`/tasks/${taskId}/watchers`);
    return unwrap(res);
};

export const unwatchTask = async (taskId: number | string, userId: number) => {
    const res = await api.delete(`/tasks/${taskId}/watchers/${userId}`);
    return unwrap(res);
};
