import supabase from '../../lib/supabase';
import { hashPassword } from '../../lib/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  // Solo ejecutar si no hay usuarios
  const { count } = await supabase
    .from('app_users')
    .select('*', { count: 'exact', head: true });

  if (count > 0)
    return res.json({ message: 'Ya inicializado. Base de datos tiene datos existentes.' });

  // Usuarios predeterminados
  const users = [
    { username: 'admin',       password: 'Admin2024!',  name: 'Administrador',       role: 'admin' },
    { username: 'produccion',  password: 'Prod2024!',   name: 'Equipo Producción',   role: 'produccion' },
    { username: 'tooling',     password: 'Tool2024!',   name: 'Equipo Tooling',      role: 'tooling' },
    { username: 'tecnicos',    password: 'Tec2024!',    name: 'Técnicos de Proceso', role: 'tecnicos' },
    { username: 'qm',          password: 'QM2024!',     name: 'Quality Management',  role: 'qm' },
    { username: 'keyposition', password: 'Key2024!',    name: 'Key Position',        role: 'keyposition' },
  ];
  for (const u of users) {
    const hash = await hashPassword(u.password);
    const { error } = await supabase.from('app_users')
      .insert({ username: u.username, password_hash: hash, name: u.name, role: u.role });
    if (error) return res.status(500).json({ error: error.message });
  }

  // Plantillas predeterminadas
  const templates = [
    // Tooling
    { department:'tooling', task:'Revisar estado del molde en almacén',         estimated_time:15, responsible:'Tooling Tech 1', order_index:0 },
    { department:'tooling', task:'Preparar herramental y accesorios',           estimated_time:20, responsible:'Tooling Tech 1', order_index:1 },
    { department:'tooling', task:'Transportar molde al área de prensa',         estimated_time:10, responsible:'Tooling Tech 2', order_index:2 },
    { department:'tooling', task:'Instalar y fijar molde en prensa',            estimated_time:30, responsible:'Tooling Tech 1', order_index:3 },
    { department:'tooling', task:'Verificar anclaje y centraje del molde',      estimated_time:10, responsible:'Tooling Tech 1', order_index:4 },
    { department:'tooling', task:'Retirar molde saliente y almacenar',          estimated_time:20, responsible:'Tooling Tech 2', order_index:5 },
    // Técnicos
    { department:'tecnicos', task:'Ajuste de parámetros de prensa',              estimated_time:20, responsible:'Técnico A', order_index:0 },
    { department:'tecnicos', task:'Configurar alimentador de tira de aluminio',  estimated_time:15, responsible:'Técnico B', order_index:1 },
    { department:'tecnicos', task:'Prueba de golpe en vacío (sin material)',     estimated_time:10, responsible:'Técnico A', order_index:2 },
    { department:'tecnicos', task:'Producir primera pieza de setup',             estimated_time:15, responsible:'Técnico A', order_index:3 },
    { department:'tecnicos', task:'Ajuste fino en conjunto con Tooling',         estimated_time:20, responsible:'Técnico B', order_index:4 },
    { department:'tecnicos', task:'Verificar sistemas de seguridad activos',     estimated_time:10, responsible:'Técnico A', order_index:5 },
    // QM
    { department:'qm', task:'Revisión del plan de control del modelo',          estimated_time:15, responsible:'Inspector QM 1', order_index:0 },
    { department:'qm', task:'Medición dimensional primera pieza (CMM)',         estimated_time:30, responsible:'Inspector QM 1', order_index:1 },
    { department:'qm', task:'Verificación tolerancias críticas GD&T',          estimated_time:20, responsible:'Inspector QM 2', order_index:2 },
    { department:'qm', task:'Inspección visual de superficies y acabado',       estimated_time:10, responsible:'Inspector QM 1', order_index:3 },
    { department:'qm', task:'Registro en base de datos calidad (PPAP)',         estimated_time:15, responsible:'QM Lead',        order_index:4 },
    { department:'qm', task:'Aprobación muestra inicial y etiquetado',          estimated_time:10, responsible:'QM Lead',        order_index:5 },
  ];
  const { error: tErr } = await supabase.from('task_templates').insert(templates);
  if (tErr) return res.status(500).json({ error: tErr.message });

  return res.json({
    message: '¡Setup completado! Usuarios y plantillas creados.',
    credentials: users.map(u => ({ username: u.username, password: u.password })),
  });
}
