import axios from 'axios';

const api = axios.create({
    baseURL: (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '') + '/',
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && [401, 403].includes(error.response.status)) {
            localStorage.removeItem('token');
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;

export const authApi = {
    login: (data: any) => {
        const formData = new FormData();
        formData.append('username', data.email);
        formData.append('password', data.password);
        return api.post('auth/login', formData);
    },
    register: (data: any) => api.post('auth/register', data),
    me: () => api.get('auth/me'),
};

export const accountsApi = {
    list: () => api.get('accounts'),
    create: (data: any) => api.post('accounts', data),
    update: (id: string, data: any) => api.put(`accounts/${id}`, data),
    delete: (id: string) => api.delete(`accounts/${id}`),
};

export const transactionsApi = {
    list: (params?: any) => api.get('transactions', { params }),
    create: (data: any) => api.post('transactions', data),
    update: (id: string, data: any) => api.put(`transactions/${id}`, data),
    delete: (id: string) => api.delete(`transactions/${id}`),
};

export const notificationsApi = {
    list: () => api.get('notifications'),
    create: (data: any) => api.post('notifications', data),
    markAsRead: (id: string) => api.put(`notifications/${id}/read`),
    delete: (id: string) => api.delete(`notifications/${id}`),
};

export const analyticsApi = {
    summary: () => api.get('analytics/summary'),
    incomeExpense: () => api.get('analytics/income-expense'),
    spending: () => api.get('analytics/monthly-spending'),
    categories: () => api.get('analytics/category-breakdown'),
};

export const financeApi = {
    budgets: () => api.get('finance/budgets'),
    createBudget: (data: any) => api.post('finance/budgets', data),
    updateBudget: (id: string, data: any) => api.put(`finance/budgets/${id}`, data),
    deleteBudget: (id: string) => api.delete(`finance/budgets/${id}`),

    goals: () => api.get('finance/goals'),
    createGoal: (data: any) => api.post('finance/goals', data),
    updateGoal: (id: string, data: any) => api.put(`finance/goals/${id}`, data),
    deleteGoal: (id: string) => api.delete(`finance/goals/${id}`),

    categories: () => api.get('finance/categories'),
    createCategory: (data: any) => api.post('finance/categories', data),
};
