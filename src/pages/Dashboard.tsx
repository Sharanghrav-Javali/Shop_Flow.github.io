import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money, formatDate } from '../lib/api';
import { DashboardStats, errorMessage } from '../lib/types';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api<DashboardStats>('/api/dashboard')
      .then(setStats)
      .catch((e: unknown) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) return null;

  return (
    <>
      <div className="topbar">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-sub">Overview of your shop at a glance</div>
        </div>
        <Link className="btn" to="/billing">+ New Bill</Link>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{stats.totalProducts}</div>
          <div className="stat-foot">Items in catalogue</div>
        </div>
        <div className="stat">
          <div className="stat-label">Total Stock</div>
          <div className="stat-value">{stats.totalStock}</div>
          <div className="stat-foot">Units across all products</div>
        </div>
        <div className="stat">
          <div className="stat-label">Total Sales</div>
          <div className="stat-value">{money(stats.totalSales)}</div>
          <div className="stat-foot">{stats.totalBills} bills generated</div>
        </div>
        <div className="stat">
          <div className="stat-label">Customers</div>
          <div className="stat-value">{stats.totalCustomers}</div>
          <div className="stat-foot">Registered customers</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="flex-between">
            <div className="card-title">Recent Bills</div>
            <Link className="muted" to="/sales" style={{ fontSize: 13, fontWeight: 600 }}>View all &rarr;</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Bill No.</th><th>Customer</th><th>Date</th><th className="right">Total</th></tr></thead>
              <tbody>
                {stats.recentBills.map((b) => (
                  <tr key={b.id}>
                    <td><Link className="link" to={`/sales/${b.id}`}>{b.bill_number}</Link></td>
                    <td>{b.customer_name}</td>
                    <td className="muted">{formatDate(b.created_at)}</td>
                    <td className="right">{money(b.total)}</td>
                  </tr>
                ))}
                {stats.recentBills.length === 0 && (
                  <tr><td colSpan={4} className="empty">No bills yet. Create your first bill!</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Low Stock Alerts</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th className="right">Stock</th></tr></thead>
              <tbody>
                {stats.lowStock.map((p) => (
                  <tr key={p.id}><td>{p.name}</td><td className="right"><span className="badge badge-red">{p.stock}</span></td></tr>
                ))}
                {stats.lowStock.length === 0 && (
                  <tr><td colSpan={2} className="empty">All products are well stocked.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
