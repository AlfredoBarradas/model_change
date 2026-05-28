import supabase from '../../../lib/supabase';
import { authenticate } from '../../../lib/auth';

export default async function handler(req, res) {
  const auth = authenticate(req);
  if (!auth) return res.status(401).json({ error: 'No autorizado' });

  const { id } = req.query;

  if (req.method === 'PATCH') {
    const { currentPart, status } = req.body;
    const updates = {};
    if (currentPart !== undefined) updates.current_part = currentPart;
    if (status      !== undefined) updates.status       = status;
    const { data, error } = await supabase
      .from('press_lines').update(updates).eq('id', id).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.json({ id:data.id, name:data.name, tonnage:data.tonnage, currentPart:data.current_part, status:data.status });
  }

  res.status(405).end();
}
