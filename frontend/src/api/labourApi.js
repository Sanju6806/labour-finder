import { request } from './client.js';

const BASE = '/api/labours';

export const labourApi = {
  search: (params, signal) => request(BASE, { params, signal }),
  get: (id, signal) => request(`${BASE}/${id}`, { signal }),
  nearby: ({ lat, lng, radiusKm, workType }, signal) =>
    request(`${BASE}/nearby`, { params: { lat, lng, radiusKm, workType }, signal }),
  cities: (signal) => request(`${BASE}/cities`, { signal }),
  workTypes: (signal) => request(`${BASE}/work-types`, { signal }),
  workTypeSummary: ({ lat, lng, radiusKm, city }, signal) =>
    request(`${BASE}/work-types/summary`, { params: { lat, lng, radiusKm, city }, signal }),
  byWorkType: (workType, { lat, lng, radiusKm, city }, signal) =>
    request(`${BASE}/work-types/${workType}`, { params: { lat, lng, radiusKm, city }, signal }),
  register: (payload) => request(BASE, { method: 'POST', body: payload }),
  update: (id, payload) => request(`${BASE}/${id}`, { method: 'PUT', body: payload }),
  setAvailability: (id, available) =>
    request(`${BASE}/${id}/availability`, { method: 'PATCH', body: { available } }),
  remove: (id) => request(`${BASE}/${id}`, { method: 'DELETE' }),
};
