import api, { unwrap } from './axios';

export const getUsers = async (params = {}) => {
    const res = await api.get('/users', { params });
    return unwrap(res);
};

export const getUserById = async (id: number) => {
    const res = await api.get(`/users/${id}`);
    return unwrap(res);
};

export const updateUserRole = async (id: number, role: string) => {
    const res = await api.patch(`/users/${id}/role`, { role });
    return unwrap(res);
};

export const approveUser = async (id: number) => {
    const res = await api.patch(`/users/${id}/approve`);
    return unwrap(res);
};

export const rejectUser = async (id: number) => {
    const res = await api.patch(`/users/${id}/reject`);
    return unwrap(res);
};
