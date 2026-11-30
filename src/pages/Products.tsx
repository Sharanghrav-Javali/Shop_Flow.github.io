import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../lib/api';
import { Product, errorMessage } from '../lib/types';

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: string; text: string } | null>(null);

  const load = (search = '') => {
    setLoading(true);
    api<Product[]>(`/api/products${search ? `?q=${encodeURIComponent(search)}` : ''}`)
      .then(setProducts)
      .catch((e: unknown) => setMsg({ type: 'error', text: errorMessage(e) }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api<Product[]>('/api/products')
      .then(setProducts)
      .catch((e: unknown) => setMsg({ type: 'error', text: errorMessage(e) }))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id: number) => {
    if (!confirm('Delete this product?')) return;
    try {
      await api('/api/products', { method: 'DELETE', body: JSON.stringify({ id }) });
      setMsg({ type: 'success', text: 'Product deleted' });
      load(q);
    } catch (e: unknown) {
      setMsg({ type: 'error', text: errorMessage(e) });
    }
  };

  return (
    <>
      <div className="topbar">
        <div>
          <div className="page-title">Products</div>
          <div className="page-sub">Manage your product catalogue</div>
        </div>
        <Link className="btn" to="/products/new">+ Add Product</Link>
      </div>

      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="card">
        <form className="search-bar" style={{ marginBottom: 16 }} onSubmit={(e) => { e.preventDefault(); load(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by ID or name..." />
          <button className="btn btn-light btn-sm" type="submit">Search</button>
          <button className="btn btn-light btn-sm" type="button" onClick={() => { setQ(''); load(); }}>Reset</button>
        </form>
        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>ID</th><th>Name</th><th>SKU</th><th>Category</th><th className="right">Price</th><th className="right">Stock</th><th>Status</th><th className="right">Actions</th></tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const low = p.stock <= (p.low_stock_threshold ?? 5);
                  return (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      <td className="muted">{p.sku}</td>
                      <td><span className="badge badge-gray">{p.category}</span></td>
                      <td className="right">{money(p.price)}</td>
                      <td className="right">{p.stock}</td>
                      <td>{low ? <span className="badge badge-red">Low</span> : <span className="badge badge-green">OK</span>}</td>
                      <td className="right" style={{ whiteSpace: 'nowrap' }}>
                        <Link className="btn btn-light btn-sm" to={`/products/edit/${p.id}`}>Edit</Link>{' '}
                        <button className="btn btn-danger btn-sm" onClick={() => remove(p.id)}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
                {products.length === 0 && <tr><td colSpan={8} className="empty">No products found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
