import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, money } from '../lib/api';
import { Customer, Product, errorMessage } from '../lib/types';

interface Line { productId: string; quantity: number; }

export default function Billing() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [gstRate, setGstRate] = useState(18);
  const [lines, setLines] = useState<Line[]>([{ productId: '', quantity: 1 }]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api<Customer[]>('/api/customers'), api<Product[]>('/api/products')])
      .then(([c, p]) => { setCustomers(c); setProducts(p); })
      .catch((e: unknown) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const productById = useMemo(() => {
    const m: Record<string, Product> = {};
    products.forEach((p) => { m[p.id] = p; });
    return m;
  }, [products]);

  // Only products that are in stock (stock > 0) can be selected on a bill.
  // Out-of-stock products are removed from the dropdown.
  const availableProducts = useMemo(() => products.filter((p) => p.stock > 0), [products]);

  const addLine = () => setLines((l) => [...l, { productId: '', quantity: 1 }]);
  const removeLine = (i: number) => setLines((l) => l.filter((_, idx) => idx !== i));
  const setLine = (i: number, patch: Partial<Line>) =>
    setLines((l) => l.map((ln, idx) => (idx === i ? { ...ln, ...patch } : ln)));

  const subtotal = lines.reduce((s, ln) => {
    const p = productById[ln.productId];
    return s + (p ? p.price * (ln.quantity || 0) : 0);
  }, 0);
  const gst = subtotal * gstRate / 100;
  const total = subtotal + gst;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerId) { setError('Please select a customer'); return; }
    const valid = lines.filter((l) => l.productId && l.quantity > 0);
    if (valid.length === 0) { setError('Add at least one product with a valid quantity'); return; }
    setSaving(true);
    try {
      const res = await api<{ id: number }>('/api/bills', {
        method: 'POST',
        body: JSON.stringify({ customerId: Number(customerId), gstRate: Number(gstRate), lines: valid.map((l) => ({ productId: Number(l.productId), quantity: Number(l.quantity) })) }),
      });
      navigate(`/billing/invoice/${res.id}`);
    } catch (e: unknown) { setError(errorMessage(e)); setSaving(false); }
  };

  if (loading) return <div className="spinner" />;

  return (
    <>
      <div className="topbar">
        <div>
          <div className="page-title">Create New Bill</div>
          <div className="page-sub">Select a customer, add products and generate an invoice</div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={submit}>
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="form-grid">
            <div className="field">
              <label>Customer *</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} required>
                <option value="">-- select customer --</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
              </select>
            </div>
            <div className="field">
              <label>GST Rate (%)</label>
              <input type="number" step="0.1" min="0" value={gstRate} onChange={(e) => setGstRate(Number(e.target.value))} />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 18 }}>
          <div className="flex-between" style={{ marginBottom: 14 }}>
            <div className="card-title" style={{ margin: 0 }}>Products</div>
            <button type="button" className="btn btn-light btn-sm" onClick={addLine}>+ Add Product</button>
          </div>
          <div className="line-row line-head"><div>Product</div><div>Unit Price</div><div>Qty</div><div>Amount</div><div></div></div>
          {lines.map((ln, i) => {
            const p = productById[ln.productId];
            const amount = p ? p.price * (ln.quantity || 0) : 0;
            return (
              <div className="line-row" key={i}>
                <select value={ln.productId} onChange={(e) => setLine(i, { productId: e.target.value })}>
                  <option value="">-- select product --</option>
                  {availableProducts.map((pr) => <option key={pr.id} value={pr.id}>{pr.name} (stock: {pr.stock})</option>)}
                </select>
                <input readOnly value={p ? p.price.toFixed(2) : '0.00'} />
                <input type="number" min="1" value={ln.quantity}
                  onChange={(e) => {
                    let q = Number(e.target.value);
                    if (p && q > p.stock) { q = p.stock; alert(`Only ${p.stock} in stock for this product.`); }
                    setLine(i, { quantity: q });
                  }} />
                <input readOnly value={money(amount)} />
                <button type="button" className="remove-line" onClick={() => removeLine(i)}>✕</button>
              </div>
            );
          })}
        </div>

        <div className="card" style={{ maxWidth: 380, marginLeft: 'auto' }}>
          <div className="totals" style={{ width: '100%', margin: 0 }}>
            <div className="row"><span className="muted">Subtotal</span><span>{money(subtotal)}</span></div>
            <div className="row"><span className="muted">GST</span><span>{money(gst)}</span></div>
            <div className="row grand"><span>Total</span><span>{money(total)}</span></div>
          </div>
          <button className="btn btn-success" type="submit" disabled={saving} style={{ width: '100%', justifyContent: 'center', marginTop: 14 }}>
            {saving ? 'Generating...' : 'Generate Bill'}
          </button>
        </div>
      </form>
    </>
  );
}
