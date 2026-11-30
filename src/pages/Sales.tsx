import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money, formatDate } from '../lib/api';
import { BillSummary, errorMessage } from '../lib/types';

export default function Sales() {
  const [bills, setBills] = useState<BillSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api<BillSummary[]>('/api/bills').then(setBills).catch((e: unknown) => setError(errorMessage(e))).finally(() => setLoading(false));
  }, []);

  const totalSales = bills.reduce((s, b) => s + (b.total || 0), 0);

  return (
    <>
      <div className="topbar">
        <div>
          <div className="page-title">Sales</div>
          <div className="page-sub">All completed bills and totals</div>
        </div>
        <Link className="btn" to="/billing">+ New Bill</Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats" style={{ gridTemplateColumns: 'repeat(2, 1fr)', maxWidth: 520 }}>
        <div className="stat"><div className="stat-label">Total Sales</div><div className="stat-value">{money(totalSales)}</div></div>
        <div className="stat"><div className="stat-label">Total Bills</div><div className="stat-value">{bills.length}</div></div>
      </div>

      <div className="card">
        <div className="card-title">All Bills</div>
        {loading ? <div className="spinner" /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Bill No.</th><th>Customer</th><th>Date</th><th className="right">Items</th><th className="right">Subtotal</th><th className="right">GST</th><th className="right">Total</th><th className="right">Action</th></tr></thead>
              <tbody>
                {bills.map((b) => (
                  <tr key={b.id}>
                    <td style={{ fontWeight: 600 }}>{b.bill_number}</td>
                    <td>{b.customer_name}</td>
                    <td className="muted">{formatDate(b.created_at)}</td>
                    <td className="right">{b.item_count}</td>
                    <td className="right">{money(b.subtotal)}</td>
                    <td className="right">{money(b.gst_amount)}</td>
                    <td className="right" style={{ fontWeight: 700 }}>{money(b.total)}</td>
                    <td className="right"><Link className="btn btn-light btn-sm" to={`/sales/${b.id}`}>View</Link></td>
                  </tr>
                ))}
                {bills.length === 0 && <tr><td colSpan={8} className="empty">No sales recorded yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
