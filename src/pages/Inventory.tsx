import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Product, errorMessage } from '../lib/types';

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [edits, setEdits] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: string; text: string } | null>(null);

  const load = () => {
    setLoading(true);
    api<Product[]>('/api/inventory').then((rows) => {
      setProducts(rows);
      const e: Record<number, number> = {};
      rows.forEach((p) => { e[p.id] = p.stock; });
      setEdits(e);
    }).catch((err: unknown) => setMsg({ type: 'error', text: errorMessage(err) })).finally(() => setLoading(false));
  };

  useEffect(() => {
    api<Product[]>('/api/inventory').then((rows) => {
      setProducts(rows);
      const initialEdits: Record<number, number> = {};
      rows.forEach((product) => { initialEdits[product.id] = product.stock; });
      setEdits(initialEdits);
    }).catch((err: unknown) => setMsg({ type: 'error', text: errorMessage(err) })).finally(() => setLoading(false));
  }, []);

  const update = async (id: number) => {
    const newStock = Number(edits[id]);
    if (newStock < 0) { setMsg({ type: 'error', text: 'Stock cannot be negative' }); return; }
    try {
      await api('/api/inventory', { method: 'PUT', body: JSON.stringify({ id, newStock }) });
      setMsg({ type: 'success', text: 'Stock updated' });
      load();
    } catch (e: unknown) { setMsg({ type: 'error', text: errorMessage(e) }); }
  };

  const lowStock = products.filter((p) => p.stock <= (p.low_stock_threshold ?? 5));

  return (
    <>
      <div className="topbar">
        <div>
          <div className="page-title">Inventory</div>
          <div className="page-sub">Track and adjust stock levels</div>
        </div>
      </div>

      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {lowStock.length > 0 && (
        <div className="card" style={{ borderLeft: '4px solid var(--danger)', marginBottom: 18 }}>
          <div className="card-title" style={{ color: 'var(--danger)' }}>⚠ Low Stock Products ({lowStock.length})</div>
          <div>
            {lowStock.map((p) => (
              <span key={p.id} className="badge badge-amber" style={{ margin: '3px 6px 3px 0' }}>{p.name} &middot; {p.stock} left</span>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-title">Stock Levels</div>
        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>SKU</th><th className="right">Current Stock</th><th>Status</th><th>Update Stock</th></tr></thead>
              <tbody>
                {products.map((p) => {
                  const low = p.stock <= (p.low_stock_threshold ?? 5);
                  return (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      <td className="muted">{p.sku}</td>
                      <td className="right">{p.stock}</td>
                      <td>{low ? <span className="badge badge-red">Low</span> : <span className="badge badge-green">OK</span>}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <input type="number" min="0" style={{ width: 100 }} value={edits[p.id] ?? p.stock}
                            onChange={(e) => setEdits((prev) => ({ ...prev, [p.id]: Number(e.target.value) }))} />
                          <button className="btn btn-sm" onClick={() => update(p.id)}>Set</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {products.length === 0 && <tr><td colSpan={5} className="empty">No products yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
