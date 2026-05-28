const base = '/api';

const getToken = () =>
  typeof window !== 'undefined' ? localStorage.getItem('cm_token') : null;

const headers = (extra = {}) => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  ...extra,
});

const req = async (method, path, body) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: headers(),
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error desconocido');
  return data;
};

export const api = {
  login:      (u, p)   => req('POST', '/auth/login', { username: u, password: p }),
  setup:      ()       => req('POST', '/setup'),

  users:      {
    list:   ()       => req('GET',    '/users'),
    create: (u)      => req('POST',   '/users', u),
    update: (id, u)  => req('PUT',    `/users/${id}`, u),
    remove: (id)     => req('DELETE', `/users/${id}`),
  },

  templates:  {
    list:   ()       => req('GET',    '/templates'),
    create: (t)      => req('POST',   '/templates', t),
    update: (id, t)  => req('PUT',    `/templates/${id}`, t),
    remove: (id)     => req('DELETE', `/templates/${id}`),
  },

  lines:      {
    list:   ()       => req('GET',   '/lines'),
    patch:  (id, d)  => req('PATCH', `/lines/${id}`, d),
  },

  changeovers: {
    list:   ()       => req('GET',   '/changeovers'),
    create: (co)     => req('POST',  '/changeovers', co),
    patch:  (id, d)  => req('PATCH', `/changeovers/${id}`, d),
  },
};
