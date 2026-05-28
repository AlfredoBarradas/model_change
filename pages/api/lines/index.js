import supabase from '../../../lib/supabase';
import { authenticate } from '../../../lib/auth';

const toClient = (l) => ({
  id: l.id, name: l.name, tonnage: l.tonnage,
  currentPart: l.current_part, status: l.status,
});

export default async function handler(req, res) {
  const auth = authenticate(req);
  if (!auth) return res.status(401).json({ error: 'No autorizado' });

  if (req.method === 'GET') {
    const { data, error } = await supabase.from('press_lines').select('*').order('id');
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data.map(toClient));
  }

  res.status(405).end();
}
