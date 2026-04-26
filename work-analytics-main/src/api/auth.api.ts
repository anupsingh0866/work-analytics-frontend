import api, { unwrap, TokenStorage } from './axios';

export const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    const data = unwrap(res);
    TokenStorage.setTokens(data.tokens.accessToken, data.tokens.refreshToken);
    TokenStorage.setUser(data.user);
    return data;
};

export const register = async (payload: any) => {
    const res = await api.post('/auth/register', payload);
    return unwrap(res);
};

export const refreshTokens = async (refreshToken: string) => {
    const res = await api.post('/auth/refresh', { refreshToken });
    const data = unwrap(res);
    TokenStorage.setTokens(data.tokens.accessToken, data.tokens.refreshToken);
    return data;
};

export const logout = async () => {
    const refreshToken = TokenStorage.getRefresh();
    try {
        await api.post('/auth/logout', { refreshToken });
    } catch (_) {
        // Soft ignore
    }
    TokenStorage.clearAll();
};

export const forgotPassword = async (email: string) => {
    const res = await api.post('/auth/forgot-password', { email });
    return unwrap(res);
};

export const resetPassword = async (token: string, newPassword: string) => {
    const res = await api.post('/auth/reset-password', { token, newPassword });
    return unwrap(res);
};

export const changePassword = async (payload: any) => {
    const res = await api.post('/auth/change-password', payload);
    return unwrap(res);
};
