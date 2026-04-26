import api, { unwrap } from './axios';

export const getProjects = async (params = {}) => {
    const res = await api.get('/projects', { params });
    return unwrap(res);
};

export const getProjectById = async (id: number | string) => {
    const res = await api.get(`/projects/${id}`);
    return unwrap(res);
};

export const createProject = async (payload: any) => {
    const res = await api.post('/projects', payload);
    return unwrap(res);
};

export const updateProject = async (id: number | string, payload: any) => {
    const res = await api.put(`/projects/${id}`, payload);
    return unwrap(res);
};

export const deleteProject = async (id: number | string) => {
    const res = await api.delete(`/projects/${id}`);
    return unwrap(res);
};

export const updateProjectStatus = async (id: number | string, status: string) => {
    const res = await api.patch(`/projects/${id}/status`, { status });
    return unwrap(res);
};

export const addProjectMembers = async (id: number | string, userIds: number[], role = 'MEMBER') => {
    const res = await api.post(`/projects/${id}/members`, { userIds, role });
    return unwrap(res);
};

export const removeProjectMember = async (projectId: number | string, userId: number) => {
    const res = await api.delete(`/projects/${projectId}/members/${userId}`);
    return unwrap(res);
};

export const getProjectStatistics = async (id: number | string) => {
    const res = await api.get(`/projects/${id}/statistics`);
    return unwrap(res);
};
