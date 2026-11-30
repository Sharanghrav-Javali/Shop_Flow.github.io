import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, money, formatDate } from '../lib/api';
import { BillDetail, errorMessage } from '../lib/types';

export default function Invoice() {
  const { id } = useParams();
  const [bill, setBill] = useState<BillDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api<BillDetail>(`/api/bills?id=${id}`).then(setBill).catch((e: unknown) => setError(errorMessage(e))).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="spinner" />;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!bill) return null;

  return (
    <>
      <div className="topbar no-print">
        <div>
          <div className="page-title">Invoice</div>
          <div className="page-sub">Bill generated successfully &mdash; stock has been updated</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn" onClick={() => window.print()}>Print Invoice</button>
          <Link className="btn btn-light" to="/billing">+ New Bill</Link>
        </div>
      </div>

      <div className="card invoice">
        <div className="invoice-head">
          <div>
            <div className="invoice-brand">ShopFlow</div>
            <div className="muted" style={{ fontSize: 13 }}>Inventory &amp; Billing System</div>
          </div>
          <div className="invoice-meta">
            <div><strong>{bill.bill_number}</strong></div>
            <div>{formatDate(bill.created_at)}</div>
          </div>
        </div>

        <div style={{ marginBottom: 18 }}>
          <div className="muted" style={{ fontSize: 12, textTransform: 'uppercase' }}>Billed To</div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{bill.customer?.name}</div>
          <div className="muted" style={{ fontSize: 13 }}>{bill.customer?.phone}</div>
          <div className="muted" style={{ fontSize: 13 }}>{bill.customer?.address}</div>
        </div>

        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Product</th><th className="right">Unit Price</th><th className="right">Qty</th><th className="right">Amount</th></tr></thead>
            <tbody>
              {bill.items.map((it, i) => (
                <tr key={it.id}><td>{i + 1}</td><td>{it.product_name}</td><td className="right">{money(it.unit_price)}</td><td className="right">{it.quantity}</td><td className="right">{money(it.amount)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="totals">
          <div className="row"><span className="muted">Subtotal</span><span>{money(bill.subtotal)}</span></div>
          <div className="row"><span className="muted">GST ({Number(bill.gst_rate).toFixed(1)}%)</span><span>{money(bill.gst_amount)}</span></div>
          <div className="row grand"><span>Total Payable</span><span>{money(bill.total)}</span></div>
        </div>

        <p className="muted" style={{ textAlign: 'center', marginTop: 28, fontSize: 13 }}>Thank you for shopping with ShopFlow!</p>
      </div>
    </>
  );
}
