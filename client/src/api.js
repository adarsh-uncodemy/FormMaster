const API = '/api';

function getToken() {
  return localStorage.getItem('fm_token');
}

export async function api(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    err.errors = data.errors;
    throw err;
  }
  return data;
}

export const authApi = {
  register: (body) => api('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => api('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => api('/auth/me'),
};

export const projectApi = {
  list: () => api('/projects'),
  create: (body) => api('/projects', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => api(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id) => api(`/projects/${id}`, { method: 'DELETE' }),
};

export const runApi = {
  list: (projectId) => api(projectId ? `/runs?projectId=${projectId}` : '/runs'),
  create: (body) => api('/runs', { method: 'POST', body: JSON.stringify(body) }),
  get: (id) => api(`/runs/${id}`),
};
