import supabase from '../../../lib/supabase';
import { authenticate } from '../../../lib/auth';

export default async function handler(req, res) {
  const auth = authenticate(req);
  if (!auth) return res.status(401).json({ error: 'No autorizado' });

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('task_templates').select('*').order('department').order('order_index');
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  }

  if (req.method === 'POST') {
    if (auth.role !== 'admin') return res.status(403).json({ error: 'Solo el administrador' });
    const { department, task, estimatedTime, responsible } = req.body;
    if (!department || !task) return res.status(400).json({ error: 'department y task requeridos' });
    const { data, error } = await supabase
      .from('task_templates')
      .insert({ department, task, estimated_time: estimatedTime || 15, responsible: responsible || '' })
      .select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json(data);
  }

  res.status(405).end();
}
