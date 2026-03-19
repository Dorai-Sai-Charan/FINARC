export interface User {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    preferred_name?: string;
    mobile_number?: string;
    is_active: boolean;
    created_at: string;
}

export interface Account {
    id: string;
    user_id: string;
    name: string;
    balance: number;
    account_type: 'SAVINGS' | 'WALLET' | 'CREDIT';
    currency: string;
    created_at: string;
}

export interface Category {
    id: string;
    name: string;
    user_id: string;
}

export interface Transaction {
    id: string;
    user_id: string;
    sender_account_id?: string;
    receiver_account_id?: string;
    amount: number;
    type: 'DEPOSIT' | 'WITHDRAW' | 'TRANSFER';
    status: 'PENDING' | 'COMPLETED' | 'FAILED';
    category_id?: string;
    goal_id?: string;
    description?: string;
    tags?: string;
    created_at: string;
    category_name?: string;
    account_name?: string;
}

export interface Budget {
    id: string;
    user_id: string;
    category_id: string;
    amount: number;
    current_spent: number;
    month?: number;
    year?: number;
    period: string;
    alert_threshold: number;
    created_at: string;
    category_name?: string;
}

export interface Goal {
    id: string;
    user_id: string;
    name: string;
    target_amount: number;
    current_amount: number;
    deadline?: string;
    created_at: string;
}

export interface Subscription {
    id: string;
    user_id: string;
    name: string;
    amount: number;
    billing_cycle: string;
    next_billing_date: string;
    is_active: boolean;
    created_at: string;
}

export interface SIPInvestment {
    id: string;
    user_id: string;
    investment_name: string;
    monthly_amount: number;
    start_date: string;
    current_valuation: number;
    is_active: boolean;
    created_at: string;
}

export interface Notification {
    id: string;
    user_id: string;
    title: string;
    description: string;
    type: 'ALERT' | 'TIP' | 'MILESTONE';
    is_read: boolean;
    created_at: string;
}

export interface AnalyticsSummary {
    total_balance: number;
    monthly_income: number;
    monthly_expense: number;
    savings_progress: number;
}

export interface HealthScore {
    score: number;
    breakdown: {
        savings_rate: number;
        budget_adherence: number;
        goal_progress: number;
        expense_ratio: number;
    };
}

export interface ComparisonData {
    this_month: number;
    last_month: number;
    difference: number;
    percentage: number;
    // UI sometimes expects these
    expense_change?: number;
    savings_change?: number;
}

export interface GoalSimulation {
    months: number;
    remaining_amount: number;
    estimated_date?: string | null;
    message?: string;
    // UI sometimes expects these
    months_to_target?: number;
    projected_completion_date?: string;
}

export interface NetWorthPoint {
    date: string;
    balance: number;
}

export interface HeatmapPoint {
    date: string;
    amount: number;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface RegisterData extends Partial<User> {
    password: string;
}
