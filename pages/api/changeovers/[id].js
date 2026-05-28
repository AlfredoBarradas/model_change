import supabase from '../../../lib/supabase';
import { authenticate } from '../../../lib/auth';
import { toClient } from './index';

export default async function handler(req, res) {
  const auth = authenticate(req);
  if (!auth) return res.status(401).json({ error: 'No autorizado' });

  const { id } = req.query;

  if (req.method === 'PATCH') {
    const co = req.body;
    const updates = {};
    if (co.status      !== undefined) updates.status      = co.status;
    if (co.departments !== undefined) updates.departments  = co.departments;
    if (co.endTime     !== undefined) updates.end_time     = co.endTime;
    if (co.totalTime   !== undefined) updates.total_time   = co.totalTime;

    const { data, error } = await supabase
      .from('changeovers').update(updates).eq('id', id).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.json(toClient(data));
  }

  res.status(405).end();
}
