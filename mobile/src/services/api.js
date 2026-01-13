import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// IMPORTANT: Change this to your server's IP address
// On Android emulator, use 10.0.2.2 for localhost
// On physical device, use your computer's local IP (e.g., 192.168.1.x)
const API_URL = 'http://192.168.1.40:5000/api';

const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 errors
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('user');
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    signup: (data) => api.post('/auth/signup', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
};

// User API
export const userAPI = {
    updateProfile: (data) => api.put('/users/profile', data),
    updatePhoto: async (imageUri) => {
        const formData = new FormData();
        formData.append('image', {
            uri: imageUri,
            type: 'image/jpeg',
            name: 'profile.jpg',
        });
        return api.put('/users/profile-photo', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    getProfile: (username) => api.get(`/users/${username}`),
    searchUsers: (query) => api.get(`/users/search/${query}`),
};

// Rituals API
export const ritualsAPI = {
    getAll: (activeOnly = true) => api.get(`/rituals?activeOnly=${activeOnly}`),
    getToday: () => api.get('/rituals/today'),
    get: (id) => api.get(`/rituals/${id}`),
    create: (data) => api.post('/rituals', data),
    update: (id, data) => api.put(`/rituals/${id}`, data),
    delete: (id) => api.delete(`/rituals/${id}`),
};

// Check-ins API
export const checkInsAPI = {
    create: async ({ ritualId, imageUri, note }) => {
        const formData = new FormData();
        formData.append('ritualId', ritualId);
        formData.append('image', {
            uri: imageUri,
            type: 'image/jpeg',
            name: 'checkin.jpg',
        });
        if (note) formData.append('note', note);
        return api.post('/checkins', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    getAll: (params) => api.get('/checkins', { params }),
    like: (id) => api.post(`/checkins/${id}/like`),
    comment: (id, text) => api.post(`/checkins/${id}/comment`, { text }),
};

// Friends API
export const friendsAPI = {
    getAll: () => api.get('/friends'),
    getRequests: () => api.get('/friends/requests'),
    getSent: () => api.get('/friends/sent'),
    sendRequest: (userId) => api.post(`/friends/request/${userId}`),
    acceptRequest: (requestId) => api.put(`/friends/accept/${requestId}`),
    rejectRequest: (requestId) => api.put(`/friends/reject/${requestId}`),
    removeFriend: (friendId) => api.delete(`/friends/${friendId}`),
};

// Feed API
export const feedAPI = {
    get: (params) => api.get('/feed', { params }),
    discover: (params) => api.get('/feed/discover', { params }),
    getStats: () => api.get('/feed/stats'),
};

// Notifications API
export const notificationsAPI = {
    getAll: (params) => api.get('/notifications', { params }),
    markRead: (id) => api.put(`/notifications/read/${id}`),
    markAllRead: () => api.put('/notifications/read-all'),
};

export default api;
