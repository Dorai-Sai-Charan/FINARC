import axios, { AxiosResponse } from 'axios';
import * as T from '@/types';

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
    login: (data: T.LoginData): Promise<AxiosResponse<{ access_token: string; token_type: string }>> => {
        const formData = new FormData();
        formData.append('username', data.email);
        formData.append('password', data.password);
        return api.post('auth/login', formData);
    },
    register: (data: T.RegisterData): Promise<AxiosResponse<T.User>> => api.post('auth/register', data),
    me: (): Promise<AxiosResponse<T.User>> => api.get('auth/me'),
};

export const accountsApi = {
    list: (): Promise<AxiosResponse<T.Account[]>> => api.get('accounts'),
    create: (data: Partial<T.Account>): Promise<AxiosResponse<T.Account>> => api.post('accounts', data),
    update: (id: string, data: Partial<T.Account>): Promise<AxiosResponse<T.Account>> => api.put(`accounts/${id}`, data),
    delete: (id: string): Promise<AxiosResponse<{ status: string }>> => api.delete(`accounts/${id}`),
};

export const transactionsApi = {
    list: (params?: Record<string, string | number | undefined>): Promise<AxiosResponse<T.Transaction[]>> => api.get('transactions', { params }),
    create: (data: Partial<T.Transaction>): Promise<AxiosResponse<T.Transaction>> => api.post('transactions', data),
    update: (id: string, data: Partial<T.Transaction>): Promise<AxiosResponse<T.Transaction>> => api.put(`transactions/${id}`, data),
    delete: (id: string): Promise<AxiosResponse<{ status: string }>> => api.delete(`transactions/${id}`),
    import: (formData: FormData): Promise<AxiosResponse<{ count: number }>> => api.post('transactions/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
};

export const notificationsApi = {
    list: (): Promise<AxiosResponse<T.Notification[]>> => api.get('notifications'),
    markAsRead: (id: string): Promise<AxiosResponse<T.Notification>> => api.put(`notifications/${id}/read`),
    delete: (id: string): Promise<AxiosResponse<{ status: string }>> => api.delete(`notifications/${id}`),
};

export const analyticsApi = {
    summary: (): Promise<AxiosResponse<T.AnalyticsSummary>> => api.get('analytics/summary'),
    incomeExpense: (): Promise<AxiosResponse<{ income: number; expense: number }>> => api.get('analytics/income-expense'),
    spending: (): Promise<AxiosResponse<{ month: string; amount: number }[]>> => api.get('analytics/monthly-spending'),
    categories: (): Promise<AxiosResponse<{ category: string; amount: number }[]>> => api.get('analytics/category-breakdown'),
    healthScore: (): Promise<AxiosResponse<T.HealthScore>> => api.get('analytics/health-score'),
    netWorthCurve: (): Promise<AxiosResponse<T.NetWorthPoint[]>> => api.get('analytics/net-worth-curve'),
    dailyHeatmap: (): Promise<AxiosResponse<T.HeatmapPoint[]>> => api.get('analytics/daily-heatmap'),
    comparison: (): Promise<AxiosResponse<T.ComparisonData>> => api.get('analytics/comparison'),
    goalSimulation: (params: { target_amount: number; monthly_contribution: number; current_amount?: number }): Promise<AxiosResponse<T.GoalSimulation>> =>
        api.get('analytics/goal-simulation', { params }),
};

export const subscriptionsApi = {
    list: (): Promise<AxiosResponse<T.Subscription[]>> => api.get('subscriptions'),
    create: (data: Partial<T.Subscription>): Promise<AxiosResponse<T.Subscription>> => api.post('subscriptions', data),
    delete: (id: string): Promise<AxiosResponse<{ status: string }>> => api.delete(`subscriptions/${id}`),
};

export const sipInvestmentsApi = {
    list: (): Promise<AxiosResponse<T.SIPInvestment[]>> => api.get('sip-investments'),
    create: (data: Partial<T.SIPInvestment>): Promise<AxiosResponse<T.SIPInvestment>> => api.post('sip-investments', data),
    delete: (id: string): Promise<AxiosResponse<{ status: string }>> => api.delete(`sip-investments/${id}`),
};

export const financeApi = {
    budgets: (): Promise<AxiosResponse<T.Budget[]>> => api.get('finance/budgets'),
    createBudget: (data: Partial<T.Budget>): Promise<AxiosResponse<T.Budget>> => api.post('finance/budgets', data),
    updateBudget: (id: string, data: Partial<T.Budget>): Promise<AxiosResponse<T.Budget>> => api.put(`finance/budgets/${id}`, data),
    deleteBudget: (id: string): Promise<AxiosResponse<{ status: string }>> => api.delete(`finance/budgets/${id}`),

    goals: (): Promise<AxiosResponse<T.Goal[]>> => api.get('finance/goals'),
    createGoal: (data: Partial<T.Goal>): Promise<AxiosResponse<T.Goal>> => api.post('finance/goals', data),
    updateGoal: (id: string, data: Partial<T.Goal>): Promise<AxiosResponse<T.Goal>> => api.put(`finance/goals/${id}`, data),
    deleteGoal: (id: string): Promise<AxiosResponse<{ status: string }>> => api.delete(`finance/goals/${id}`),

    categories: (): Promise<AxiosResponse<T.Category[]>> => api.get('finance/categories'),
    createCategory: (data: Partial<T.Category>): Promise<AxiosResponse<T.Category>> => api.post('finance/categories', data),
};

export const searchApi = {
    query: (q: string): Promise<AxiosResponse<{
        transactions: T.Transaction[];
        accounts: T.Account[];
        categories: T.Category[];
    }>> => api.get('search', { params: { q } }),
};

export const profileApi = {
    overview: (): Promise<AxiosResponse<{
        user: T.User;
        total_balance: number;
        total_transactions: number;
        monthly_income: number;
        monthly_expense: number;
    }>> => api.get('profile'),
};

export const reportsApi = {
    performancePdf: (): Promise<AxiosResponse<Blob>> => api.get('reports/performance/pdf', { responseType: 'blob' }),
    transactionsPdf: (): Promise<AxiosResponse<Blob>> => api.get('reports/transactions/pdf', { responseType: 'blob' }),
    exportCsv: (): Promise<AxiosResponse<Blob>> => api.get('reports/export/csv', { responseType: 'blob' }),
};
