import { request } from './client.js';

const BASE = '/api/users';

export const userApi = {
  create: (payload) => request(BASE, { method: 'POST', body: payload }),
  list: (role) => request(BASE, { params: { role } }),
  get: (id) => request(`${BASE}/${id}`),
  findByEmail: (email) => request(`${BASE}/search`, { params: { email } }),
  profile: (id) => request(`${BASE}/${id}/profile`),
  update: (id, payload) => request(`${BASE}/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => request(`${BASE}/${id}`, { method: 'DELETE' }),
};
