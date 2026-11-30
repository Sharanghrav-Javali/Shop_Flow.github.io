import supabase from './db-client.js';

function round(n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; }

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      // Single bill with its items.
      if (req.query.id) {
        const id = Number(req.query.id);
        const { data: bill, error: be } = await supabase.from('bills').select('*').eq('id', id).single();
        if (be) throw be;
        const { data: items, error: ie } = await supabase.from('bill_items').select('*').eq('bill_id', id).order('id');
        if (ie) throw ie;
        let customer = null;
        if (bill.customer_id) {
          const { data: c } = await supabase.from('customers').select('*').eq('id', bill.customer_id).single();
          customer = c || null;
        }
        return res.status(200).json({ ...bill, items: items || [], customer });
      }

      // List of bills (most recent first) with customer name + item count.
      const { data: bills, error } = await supabase.from('bills').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      const { data: customers } = await supabase.from('customers').select('id,name');
      const custMap = {};
      (customers || []).forEach((c) => { custMap[c.id] = c.name; });
      const { data: allItems } = await supabase.from('bill_items').select('bill_id');
      const countMap = {};
      (allItems || []).forEach((it) => { countMap[it.bill_id] = (countMap[it.bill_id] || 0) + 1; });
      const enriched = (bills || []).map((b) => ({
        ...b,
        customer_name: custMap[b.customer_id] || '-',
        item_count: countMap[b.id] || 0,
      }));
      return res.status(200).json(enriched);
    }

    if (req.method === 'POST') {
      const { customerId, gstRate, lines } = req.body;
      if (!customerId) return res.status(400).json({ error: 'Please select a valid customer' });
      const validLines = (lines || []).filter((l) => l.productId && Number(l.quantity) > 0);
      if (validLines.length === 0) return res.status(400).json({ error: 'Add at least one product with a valid quantity' });

      const { data: customer, error: ce } = await supabase.from('customers').select('*').eq('id', customerId).single();
      if (ce || !customer) return res.status(400).json({ error: 'Please select a valid customer' });

      // 1) Load all products and validate stock BEFORE changing anything.
      const builtItems = [];
      for (const line of validLines) {
        const { data: product, error: pe } = await supabase.from('products').select('*').eq('id', line.productId).single();
        if (pe || !product) return res.status(400).json({ error: 'Product not found: ' + line.productId });
        const qty = Number(line.quantity);
        if (qty > product.stock) {
          return res.status(400).json({ error: `Not enough stock for ${product.name}. Available: ${product.stock}, requested: ${qty}` });
        }
        builtItems.push({
          product,
          product_id: product.id,
          product_name: product.name,
          unit_price: product.price,
          quantity: qty,
          amount: round(product.price * qty),
        });
      }

      // 2) Totals.
      const subtotal = round(builtItems.reduce((s, it) => s + it.amount, 0));
      const rate = Number(gstRate) || 0;
      const gstAmount = round(subtotal * rate / 100);
      const total = round(subtotal + gstAmount);

      // 3) Create the bill.
      const { count } = await supabase.from('bills').select('*', { count: 'exact', head: true });
      const now = new Date();
      const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
      const billNumber = `INV-${stamp}-${String((count || 0) + 1).padStart(2, '0')}`;

      const { data: bill, error: bErr } = await supabase.from('bills').insert({
        bill_number: billNumber,
        customer_id: customer.id,
        subtotal, gst_rate: rate, gst_amount: gstAmount, total,
        created_at: now.toISOString(),
      }).select().single();
      if (bErr) throw bErr;

      // 4) Insert items + reduce stock.
      for (const it of builtItems) {
        await supabase.from('bill_items').insert({
          bill_id: bill.id,
          product_id: it.product_id,
          product_name: it.product_name,
          unit_price: it.unit_price,
          quantity: it.quantity,
          amount: it.amount,
        });
        await supabase.from('products').update({ stock: it.product.stock - it.quantity }).eq('id', it.product_id);
      }

      return res.status(201).json({ id: bill.id, bill_number: billNumber });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
