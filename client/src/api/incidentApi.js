const API_BASE = '/api/incidents';

async function handleResponse(res) {
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = payload?.error?.message || `Request failed with status ${res.status}`;
    const error = new Error(message);
    error.details = payload?.error?.details || [];
    error.status = res.status;
    throw error;
  }
  return payload;
}

export async function fetchIncidents({ status, severity, search, sort } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status);
  if (severity && severity !== 'all') params.set('severity', severity);
  if (search && search.trim()) params.set('search', search.trim());
  if (sort) params.set('sort', sort);

  const query = params.toString();
  const res = await fetch(`${API_BASE}${query ? `?${query}` : ''}`);
  return handleResponse(res);
}

export async function createIncident(data) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function updateIncident(id, data) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function addTimelineNote(id, data) {
  const res = await fetch(`${API_BASE}/${id}/timeline`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function deleteIncident(id) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}
