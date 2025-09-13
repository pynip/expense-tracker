const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function authHeader() {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
        headers: {
            'Content-Type': 'application/json',
            ...authHeader(),
            ...(options.headers || {}),
        },
        ...options,
    });
    if (!res.ok) {
        let body;
        try { body = await res.json(); } catch (_) { }
        throw new Error(body?.message || `Error ${res.status}`);
    }
    if (res.status === 204) return null;
    return res.json();
}

export const api = {
    register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    me: () => request('/auth/me'),
    listExpenses: (params = {}) => {
        const qs = new URLSearchParams(params).toString();
        return request(`/expenses?${qs}`);
    },
    createExpense: (data) => request('/expenses', { method: 'POST', body: JSON.stringify(data) }),
    deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),
    reportsMonthly: (year) => request(`/reports/monthly?year=${year}`),
    reportsCategories: (params = {}) => {
        const qs = new URLSearchParams(params).toString();
        return request(`/reports/categories?${qs}`);
    },
    // Added CSV export (returns raw fetch Response, caller handles blob)
    exportCsv: (params = {}) => {
        const qs = new URLSearchParams(params).toString();
        return fetch(`${API_BASE}/exports/expenses.csv${qs ? `?${qs}` : ''}`, {
            headers: {
                ...authHeader(),
                'Accept': 'text/csv'
            }
        });
    }
};
