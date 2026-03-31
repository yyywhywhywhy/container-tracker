const BASE = '/api/containers';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Request failed');
  return json;
}

export const getContainers = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(qs ? `?${qs}` : '');
};

export const getContainer = (id) => request(`/${id}`);

export const createContainer = (data) =>
  request('', { method: 'POST', body: JSON.stringify(data) });

export const updateContainer = (id, data) =>
  request(`/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteContainer = (id) =>
  request(`/${id}`, { method: 'DELETE' });
