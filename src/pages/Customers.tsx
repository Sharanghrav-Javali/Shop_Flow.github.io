import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { Customer, errorMessage } from '../lib/types';

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: string; text: string } | null>(null);

  const load = (search = '') => {
    setLoading(true);
    api<Customer[]>(`/api/customers${search ? `?q=${encodeURIComponent(search)}` : ''}`)
      .then(setCustomers)
      .catch((e: unknown) => setMsg({ type: 'error', text: errorMessage(e) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api<Customer[]>('/api/customers')
      .then(setCustomers)
      .catch((e: unknown) => setMsg({ type: 'error', text: errorMessage(e) }))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id: number) => {
    if (!confirm('Delete this customer?')) return;
    try {
      await api('/api/customers', { method: 'DELETE', body: JSON.stringify({ id }) });
      setMsg({ type: 'success', text: 'Customer deleted' });
      load(q);
    } catch (e: unknown) { setMsg({ type: 'error', text: errorMessage(e) }); }
  };

  return (
    <>
      <div className="topbar">
        <div>
          <div className="page-title">Customers</div>
          <div className="page-sub">Manage your customer records</div>
        </div>
        <Link className="btn" to="/customers/new">+ Add Customer</Link>
      </div>

      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="card">
        <form className="search-bar" style={{ marginBottom: 16 }} onSubmit={(e) => { e.preventDefault(); load(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or phone..." />
          <button className="btn btn-light btn-sm" type="submit">Search</button>
          <button className="btn btn-light btn-sm" type="button" onClick={() => { setQ(''); load(); }}>Reset</button>
        </form>
        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Phone</th><th>Email</th><th>Address</th><th className="right">Actions</th></tr></thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td style={{ fontWeight: 600 }}>{c.name}</td>
                    <td>{c.phone}</td>
                    <td className="muted">{c.email}</td>
                    <td className="muted">{c.address}</td>
                    <td className="right" style={{ whiteSpace: 'nowrap' }}>
                      <Link className="btn btn-light btn-sm" to={`/customers/edit/${c.id}`}>Edit</Link>{' '}
                      <button className="btn btn-danger btn-sm" onClick={() => remove(c.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {customers.length === 0 && <tr><td colSpan={6} className="empty">No customers found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
