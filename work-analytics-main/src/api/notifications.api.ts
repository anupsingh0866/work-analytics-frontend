import api, { unwrap } from './axios';

export const getNotifications = async (params = {}) => {
    const res = await api.get('/notifications', { params });
    return unwrap(res);
};

export const getUnreadCount = async () => {
    const res = await api.get('/notifications/unread-count');
    return unwrap(res);
};

export const markAsRead = async (id: number | string) => {
    const res = await api.patch(`/notifications/${id}/read`);
    return unwrap(res);
};

export const markAllAsRead = async () => {
    const res = await api.patch('/notifications/read-all');
    return unwrap(res);
};

export const deleteNotification = async (id: number | string) => {
    const res = await api.delete(`/notifications/${id}`);
    return unwrap(res);
};
