import supabase from '../../../lib/supabase';
import { authenticate } from '../../../lib/auth';

export const toClient = (d) => ({
  id: d.id, status: d.status, pressLine: d.press_line,
  startTime: d.start_time, endTime: d.end_time, totalTime: d.total_time,
  createdAt: d.created_at, modelOut: d.model_out, modelIn: d.model_in,
  departments: d.departments,
});

export default async function handler(req, res) {
  const auth = authenticate(req);
  if (!auth) return res.status(401).json({ error: 'No autorizado' });

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('changeovers').select('*').order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data.map(toClient));
  }

  if (req.method === 'POST') {
    const co = req.body;
    const { data, error } = await supabase
      .from('changeovers')
      .insert({
        id:          co.id,
        status:      co.status,
        press_line:  co.pressLine,
        start_time:  co.startTime,
        model_out:   co.modelOut,
        model_in:    co.modelIn,
        departments: co.departments,
      })
      .select().single();
    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json(toClient(data));
  }

  res.status(405).end();
}
