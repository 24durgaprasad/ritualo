import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle response errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    signup: (data) => api.post('/auth/signup', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me')
};

// User API
export const userAPI = {
    updateProfile: (data) => api.put('/users/profile', data),
    updatePhoto: (data) => {
        const formData = new FormData();
        formData.append('photo', data);
        return api.put('/users/profile-photo', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    getProfile: (username) => api.get(`/users/${username}`),
    searchUsers: (query) => api.get(`/users/search/${query}`)
};

// Rituals API
export const ritualsAPI = {
    getAll: (active = true) => api.get(`/rituals?active=${active}`),
    getToday: () => api.get('/rituals/today'),
    getOne: (id) => api.get(`/rituals/${id}`),
    create: (data) => api.post('/rituals', data),
    update: (id, data) => api.put(`/rituals/${id}`, data),
    delete: (id) => api.delete(`/rituals/${id}`)
};

// Check-ins API
export const checkInsAPI = {
    create: (data) => {
        const formData = new FormData();
        formData.append('ritualId', data.ritualId);
        formData.append('image', data.image);
        if (data.note) formData.append('note', data.note);
        return api.post('/checkins', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    getAll: (params) => api.get('/checkins', { params }),
    getToday: () => api.get('/checkins/today'),
    like: (id) => api.post(`/checkins/${id}/like`),
    comment: (id, text) => api.post(`/checkins/${id}/comment`, { text })
};

// Friends API
export const friendsAPI = {
    getAll: () => api.get('/friends'),
    getRequests: () => api.get('/friends/requests'),
    getSent: () => api.get('/friends/sent'),
    sendRequest: (userId) => api.post(`/friends/request/${userId}`),
    acceptRequest: (requestId) => api.put(`/friends/accept/${requestId}`),
    rejectRequest: (requestId) => api.put(`/friends/reject/${requestId}`),
    removeFriend: (friendId) => api.delete(`/friends/${friendId}`)
};

// Feed API
export const feedAPI = {
    get: (params) => api.get('/feed', { params }),
    discover: (params) => api.get('/feed/discover', { params }),
    getStats: () => api.get('/feed/stats')
};

// Notifications API
export const notificationsAPI = {
    getAll: (params) => api.get('/notifications', { params }),
    markRead: (id) => api.put(`/notifications/read/${id}`),
    markAllRead: () => api.put('/notifications/read-all'),
    delete: (id) => api.delete(`/notifications/${id}`)
};

export default api;
