/* SkillSync — API client */
/* All requests include credentials (cookies) automatically */

const BASE = '';  // same origin — Flask serves both frontend and API

async function request(method, path, body = null) {
  const opts = {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  };
  if (body !== null) opts.body = JSON.stringify(body);

  const res  = await fetch(BASE + path, opts);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  get:    (path)        => request('GET',    path),
  post:   (path, body)  => request('POST',   path, body),
  put:    (path, body)  => request('PUT',    path, body),
  delete: (path)        => request('DELETE', path),
};

/* ── Auth ──────────────────────────────────────── */
export const auth = {
  register: (email, password) => api.post('/api/auth/register', { email, password }),
  login:    (email, password) => api.post('/api/auth/login',    { email, password }),
  logout:   ()                => api.post('/api/auth/logout'),
  me:       ()                => api.get('/api/auth/me'),
};

/* ── Profiles ──────────────────────────────────── */
export const profiles = {
  list:   (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined))
    ).toString();
    return api.get(`/api/profiles${qs ? '?' + qs : ''}`);
  },
  get:    (slug)    => api.get(`/api/profiles/${slug}`),
  me:     ()        => api.get('/api/profiles/me'),
  create: (data)    => api.post('/api/profiles', data),
  update: (id, data)=> api.put(`/api/profiles/${id}`, data),
  delete: (id)      => api.delete(`/api/profiles/${id}`),
};

/* ── Skills ────────────────────────────────────── */
export const skillsApi = {
  list: () => api.get('/api/skills'),
};
