import supabase from '../../../lib/supabase';
import { signToken, checkPassword } from '../../../lib/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: 'Credenciales requeridas' });

  const { data: user, error } = await supabase
    .from('app_users')
    .select('*')
    .eq('username', username.trim())
    .eq('active', true)
    .single();

  if (error || !user)
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });

  const ok = await checkPassword(password, user.password_hash);
  if (!ok)
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });

  const token = signToken(user);
  const { password_hash, ...safeUser } = user;
  return res.json({ user: safeUser, token });
}
