import { useEffect, useState, useCallback } from 'react';
import { api } from '../api/client';

export function useAuth() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const load = useCallback(async () => {
        setLoading(true); setError(null);
        try {
            const data = await api.me();
            setUser(data.user);
        } catch (e) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const login = async (email, password) => {
        const { token, user } = await api.login({ email, password });
        localStorage.setItem('token', token);
        setUser(user);
    };
    const register = async (name, email, password) => {
        const { token, user } = await api.register({ name, email, password });
        localStorage.setItem('token', token);
        setUser(user);
    };
    const logout = () => { localStorage.removeItem('token'); setUser(null); };

    return { user, loading, error, login, register, logout, reload: load };
}
