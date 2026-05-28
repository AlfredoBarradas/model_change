import supabase from '../../../lib/supabase';
import { authenticate } from '../../../lib/auth';

export default async function handler(req, res) {
  const auth = authenticate(req);
  if (!auth || auth.role !== 'admin')
    return res.status(403).json({ error: 'Solo el administrador' });

  const { id } = req.query;

  if (req.method === 'PUT') {
    const { task, estimatedTime, responsible } = req.body;
    const { data, error } = await supabase
      .from('task_templates')
      .update({ task, estimated_time: estimatedTime, responsible: responsible || '' })
      .eq('id', id).select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.json(data);
  }

  if (req.method === 'DELETE') {
    const { error } = await supabase.from('task_templates').delete().eq('id', id);
    if (error) return res.status(400).json({ error: error.message });
    return res.json({ ok: true });
  }

  res.status(405).end();
}
