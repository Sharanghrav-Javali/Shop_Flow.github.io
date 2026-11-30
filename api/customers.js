import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const q = (req.query.q || '').trim();
      let query = supabase.from('customers').select('*').order('id', { ascending: true });
      if (q) {
        query = supabase.from('customers').select('*')
          .or(`name.ilike.%${q}%,phone.ilike.%${q}%`).order('id');
      }
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { name, phone, email, address } = req.body;
      if (!name || String(name).trim() === '') return res.status(400).json({ error: 'Customer name is required' });
      const { data, error } = await supabase.from('customers')
        .insert({ name, phone, email, address }).select().single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, name, phone, email, address } = req.body;
      if (!name || String(name).trim() === '') return res.status(400).json({ error: 'Customer name is required' });
      const { data, error } = await supabase.from('customers')
        .update({ name, phone, email, address }).eq('id', id).select().single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('customers').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
