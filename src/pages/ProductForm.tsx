import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { Product, errorMessage } from '../lib/types';

interface ProductFormValues {
  name: string;
  sku: string;
  category: string;
  price: number | string;
  stock: number | string;
  low_stock_threshold: number | string;
}

export default function ProductForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<ProductFormValues>({ name: '', sku: '', category: '', price: 0, stock: 0, low_stock_threshold: 5 });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editing) {
      api<Product[]>(`/api/products?q=${id}`).then((rows) => {
        const p = rows.find((r) => String(r.id) === String(id));
        if (p) setForm({
          name: p.name,
          sku: p.sku ?? '',
          category: p.category ?? '',
          price: p.price,
          stock: p.stock,
          low_stock_threshold: p.low_stock_threshold ?? 5,
        });
      });
    }
  }, [id, editing]);

  const change = (key: keyof ProductFormValues, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) { setError('Product name is required'); return; }
    if (Number(form.price) < 0 || Number(form.stock) < 0) { setError('Price and stock cannot be negative'); return; }
    setSaving(true);
    try {
      await api('/api/products', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(editing ? { ...form, id } : form),
      });
      navigate('/products');
    } catch (e: unknown) {
      setError(errorMessage(e));
      setSaving(false);
    }
  };

  return (
    <>
      <div className="topbar">
        <div>
          <div className="page-title">{editing ? 'Edit Product' : 'Add Product'}</div>
          <div className="page-sub">Fill in the product details</div>
        </div>
        <Link className="btn btn-light" to="/products">&larr; Back</Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ maxWidth: 720 }}>
        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="field full">
              <label>Product Name *</label>
              <input value={form.name} onChange={(e) => change('name', e.target.value)} placeholder="e.g. Basmati Rice 5kg" required />
            </div>
            <div className="field"><label>SKU / Code</label><input value={form.sku || ''} onChange={(e) => change('sku', e.target.value)} placeholder="e.g. GRO-001" /></div>
            <div className="field"><label>Category</label><input value={form.category || ''} onChange={(e) => change('category', e.target.value)} placeholder="e.g. Groceries" /></div>
            <div className="field"><label>Price (₹) *</label><input type="number" step="0.01" min="0" value={form.price} onChange={(e) => change('price', e.target.value)} required /></div>
            <div className="field"><label>Stock Quantity *</label><input type="number" min="0" value={form.stock} onChange={(e) => change('stock', e.target.value)} required /></div>
            <div className="field"><label>Low Stock Threshold</label><input type="number" min="0" value={form.low_stock_threshold} onChange={(e) => change('low_stock_threshold', e.target.value)} /></div>
          </div>
          <div className="form-actions">
            <button className="btn" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Product'}</button>
            <Link className="btn btn-light" to="/products">Cancel</Link>
          </div>
        </form>
      </div>
    </>
  );
}
