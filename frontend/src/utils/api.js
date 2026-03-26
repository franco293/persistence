const BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
  return res.json();
}

export const api = {
  getOverview: (siteId = 'default', hours = 24) =>
    request(`/api/dashboard/overview?site_id=${siteId}&hours=${hours}`),

  getSessions: (siteId = 'default', page = 1, phenotype = '') =>
    request(`/api/dashboard/sessions?site_id=${siteId}&page=${page}${phenotype ? `&phenotype=${phenotype}` : ''}`),

  getSessionEvents: (sessionId) =>
    request(`/api/dashboard/session/${sessionId}/events`),

  getEntropyWaveform: (siteId = 'default', minutes = 60) =>
    request(`/api/dashboard/entropy-waveform?site_id=${siteId}&minutes=${minutes}`),

  getModelInfo: () => request('/api/model/info'),

  getArrays: (siteId = 'default') =>
    request(`/api/arrays?site_id=${siteId}`),

  createArray: (data) =>
    request('/api/arrays', { method: 'POST', body: JSON.stringify(data) }),

  getPOPIAInfo: (siteId = 'default') =>
    request(`/api/popia/info?site_id=${siteId}`),

  exportData: (sessionHash, siteId = 'default') =>
    request('/api/popia/data-export', {
      method: 'POST',
      body: JSON.stringify({ session_hash: sessionHash, site_id: siteId }),
    }),

  deleteData: (sessionHash, siteId = 'default') =>
    request('/api/popia/data-delete', {
      method: 'POST',
      body: JSON.stringify({ session_hash: sessionHash, site_id: siteId }),
    }),

  health: () => request('/api/health'),
};
