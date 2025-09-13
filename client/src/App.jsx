import { useEffect, useState } from 'react';
import { useAuthContext } from './context/AuthProvider.jsx';
import { api } from './api/client';
import './App.css';

function LoginRegister({ onDone }) {
  const { login, register } = useAuthContext();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      onDone();
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="panel">
      <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit}>
        {mode === 'register' && (
          <input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        )}
        <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        <input placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
        <button type="submit">{mode === 'login' ? 'Login' : 'Create Account'}</button>
      </form>
      <button className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'Need an account? Register' : 'Have an account? Login'}
      </button>
    </div>
  );
}

function Expenses() {
  const { user, logout } = useAuthContext();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ amount: '', category: '', date: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());
  const [monthly, setMonthly] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!form.category && user?.categories?.length) {
      setForm(f => ({ ...f, category: user.categories[0] }));
    }
  }, [user, form.category]);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const data = await api.listExpenses({ limit: 100 });
      setItems(data.items);
      const rep = await api.reportsMonthly(year);
      setMonthly(rep);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [year]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.createExpense({ ...form, amount: parseFloat(form.amount) });
      setForm({ amount: '', category: '', date: '', description: '' });
      load();
    } catch (e) { alert(e.message); }
  };

  const del = async (id) => { if (window.confirm('Delete?')) { await api.deleteExpense(id); load(); } };

  // Export CSV handler
  const exportCsv = async () => {
    try {
      const res = await api.exportCsv();
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'expenses.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="layout">
      <header>
        <h1>Expenses</h1>
        <div>
          <button onClick={exportCsv} style={{ marginRight: '.75rem' }}>Export CSV</button>
          <span>{user?.name}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>
      {error && <div className="error">{error}</div>}
      <section className="add-expense">
        <form onSubmit={submit}>
          <input placeholder="Amount" type="number" step="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required>
            <option value="">Select category</option>
            {user.categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input placeholder="Date" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
          <input placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <button>Add</button>
        </form>
      </section>
      <section className="summary">
        <h3>Monthly Summary ({year})</h3>
        <div>
          <input type="number" value={year} onChange={e => setYear(e.target.value)} style={{ width: 100 }} />
        </div>
        {monthly && (
          <table>
            <thead><tr><th>Month</th><th>Total</th><th>Categories</th></tr></thead>
            <tbody>
              {monthly.months.map(m => (
                <tr key={m.month}>
                  <td>{m.month}</td>
                  <td>{m.total.toFixed(2)}</td>
                  <td>{Object.entries(m.byCategory).map(([c, v]) => `${c}:${v}`).join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <section className="list">
        <h3>Latest Expenses {loading && '...'}</h3>
        <ul>
          {items.map(e => (
            <li key={e._id}>
              <strong>{e.amount}</strong> {e.category} {e.date?.substring(0, 10)} {e.description}
              <button onClick={() => del(e._id)}>x</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function App() {
  const { user, loading } = useAuthContext();
  if (loading) return <div style={{ padding: 40 }}>Loading...</div>;
  return user ? <Expenses /> : <LoginRegister onDone={() => { }} />;
}

export default App;
