import api from '../../boot/axios';

export const login = async (credentials) => {
    return await api.post('/auth/login', credentials);
};