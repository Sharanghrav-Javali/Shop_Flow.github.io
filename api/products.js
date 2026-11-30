import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const q = (req.query.q || '').trim();
      let query = supabase.from('products').select('*').order('id', { ascending: true });
      if (q) {
        if (/^\d+$/.test(q)) {
          query = supabase.from('products').select('*').eq('id', Number(q));
        } else {
          query = supabase.from('products').select('*').ilike('name', `%${q}%`).order('id');
        }
      }
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { name, sku, category, price, stock, low_stock_threshold } = req.body;
      if (!name || String(name).trim() === '') return res.status(400).json({ error: 'Product name is required' });
      if (Number(price) < 0 || Number(stock) < 0) return res.status(400).json({ error: 'Price and stock cannot be negative' });
      const { data, error } = await supabase.from('products').insert({
        name, sku, category,
        price: Number(price) || 0,
        stock: Number(stock) || 0,
        low_stock_threshold: Number(low_stock_threshold) || 5,
      }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, name, sku, category, price, stock, low_stock_threshold } = req.body;
      if (Number(price) < 0 || Number(stock) < 0) return res.status(400).json({ error: 'Price and stock cannot be negative' });
      const { data, error } = await supabase.from('products').update({
        name, sku, category,
        price: Number(price) || 0,
        stock: Number(stock) || 0,
        low_stock_threshold: Number(low_stock_threshold) || 5,
      }).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
