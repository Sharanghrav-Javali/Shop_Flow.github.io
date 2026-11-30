import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { data: products } = await supabase.from('products').select('*');
    const { data: customers } = await supabase.from('customers').select('id');
    const { data: bills } = await supabase.from('bills').select('*').order('created_at', { ascending: false });

    const totalProducts = (products || []).length;
    const totalStock = (products || []).reduce((s, p) => s + (p.stock || 0), 0);
    const totalCustomers = (customers || []).length;
    const totalBills = (bills || []).length;
    const totalSales = (bills || []).reduce((s, b) => s + (b.total || 0), 0);
    const lowStock = (products || []).filter((p) => p.stock <= (p.low_stock_threshold ?? 5));

    // Recent 5 bills with customer name.
    const custMap = {};
    const { data: custNames } = await supabase.from('customers').select('id,name');
    (custNames || []).forEach((c) => { custMap[c.id] = c.name; });
    const recentBills = (bills || []).slice(0, 5).map((b) => ({
      id: b.id, bill_number: b.bill_number, total: b.total,
      created_at: b.created_at, customer_name: custMap[b.customer_id] || '-',
    }));

    return res.status(200).json({
      totalProducts, totalStock, totalCustomers, totalBills,
      totalSales: Math.round(totalSales * 100) / 100,
      recentBills, lowStock,
    });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
