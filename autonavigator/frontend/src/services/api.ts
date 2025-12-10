import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const auth = {
    register: (data: any) => api.post('/api/auth/register', data),
    login: (data: any) => api.post('/api/auth/login', data),
};

export const mazes = {
    list: () => api.get('/mazes'),
    create: (data: any) => api.post('/mazes', data),
    get: (id: string) => api.get(`/mazes/${id}`),
};

export const runs = {
    list: () => api.get('/runs'),
    create: (data: any) => api.post('/runs', data),
};

export default api;
