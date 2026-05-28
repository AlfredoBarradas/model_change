import supabase from '../../../lib/supabase';
import { authenticate, hashPassword } from '../../../lib/auth';

const SAFE = 'id, username, name, role, active, created_at';

export default async function handler(req, res) {
  const auth = authenticate(req);
  if (!auth) return res.status(401).json({ error: 'No autorizado' });

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('app_users').select(SAFE).order('created_at');
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  }

  if (req.method === 'POST') {
    if (auth.role !== 'admin') return res.status(403).json({ error: 'Solo el administrador puede crear usuarios' });
    const { username, password, name, role } = req.body;
    if (!username || !password || !role)
      return res.status(400).json({ error: 'Campos requeridos: username, password, role' });
    const hash = await hashPassword(password);
    const { data, error } = await supabase
      .from('app_users').insert({ username, password_hash: hash, name, role })
      .select(SAFE).single();
    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json(data);
  }

  res.status(405).end();
}
