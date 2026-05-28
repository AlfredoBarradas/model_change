import supabase from '../../../lib/supabase';
import { authenticate, hashPassword } from '../../../lib/auth';

const SAFE = 'id, username, name, role, active, created_at';

export default async function handler(req, res) {
  const auth = authenticate(req);
  if (!auth || auth.role !== 'admin')
    return res.status(401).json({ error: 'Solo el administrador puede modificar usuarios' });

  const { id } = req.query;

  if (req.method === 'PUT') {
    const { username, password, name, role, active } = req.body;
    const updates = { username, name, role, active };
    if (password) updates.password_hash = await hashPassword(password);
    const { data, error } = await supabase
      .from('app_users').update(updates).eq('id', id).select(SAFE).single();
    if (error) return res.status(400).json({ error: error.message });
    return res.json(data);
  }

  if (req.method === 'DELETE') {
    const { error } = await supabase.from('app_users').delete().eq('id', id);
    if (error) return res.status(400).json({ error: error.message });
    return res.json({ ok: true });
  }

  res.status(405).end();
}
