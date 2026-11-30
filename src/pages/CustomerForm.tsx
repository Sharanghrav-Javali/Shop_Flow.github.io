import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { Customer, errorMessage } from '../lib/types';

type CustomerFormValues = Omit<Customer, 'id'>;

export default function CustomerForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<CustomerFormValues>({ name: '', phone: '', email: '', address: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editing) {
      api<Customer[]>('/api/customers').then((rows) => {
        const c = rows.find((r) => String(r.id) === String(id));
        if (c) setForm(c);
      });
    }
  }, [id, editing]);

  const change = <K extends keyof CustomerFormValues>(key: K, value: CustomerFormValues[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) { setError('Customer name is required'); return; }
    setSaving(true);
    try {
      await api('/api/customers', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(editing ? { ...form, id } : form),
      });
      navigate('/customers');
    } catch (e: unknown) { setError(errorMessage(e)); setSaving(false); }
  };

  return (
    <>
      <div className="topbar">
        <div>
          <div className="page-title">{editing ? 'Edit Customer' : 'Add Customer'}</div>
          <div className="page-sub">Fill in the customer details</div>
        </div>
        <Link className="btn btn-light" to="/customers">&larr; Back</Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ maxWidth: 720 }}>
        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="field full"><label>Full Name *</label><input value={form.name} onChange={(e) => change('name', e.target.value)} placeholder="e.g. Ravi Kumar" required /></div>
            <div className="field"><label>Phone</label><input value={form.phone || ''} onChange={(e) => change('phone', e.target.value)} placeholder="e.g. 9876543210" /></div>
            <div className="field"><label>Email</label><input type="email" value={form.email || ''} onChange={(e) => change('email', e.target.value)} placeholder="e.g. ravi@example.com" /></div>
            <div className="field full"><label>Address</label><textarea rows={2} value={form.address || ''} onChange={(e) => change('address', e.target.value)} placeholder="Address" /></div>
          </div>
          <div className="form-actions">
            <button className="btn" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Customer'}</button>
            <Link className="btn btn-light" to="/customers">Cancel</Link>
          </div>
        </form>
      </div>
    </>
  );
}
