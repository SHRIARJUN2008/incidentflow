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

async function handleFetchError(err, defaultMessage) {
  // Network error (backend unreachable, CORS, DNS, etc.)
  if (err instanceof TypeError && err.message === 'Failed to fetch') {
    const error = new Error(
      'Cannot reach the backend server. Please ensure the API is running and accessible.'
    );
    error.isNetworkError = true;
    throw error;
  }
  // Any other unexpected error
  const error = new Error(err.message || defaultMessage);
  error.isNetworkError = true;
  throw error;
}

export async function fetchIncidents({ status, severity, search, sort } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status);
  if (severity && severity !== 'all') params.set('severity', severity);
  if (search && search.trim()) params.set('search', search.trim());
  if (sort) params.set('sort', sort);

  const query = params.toString();
  try {
    const res = await fetch(`${API_BASE}${query ? `?${query}` : ''}`);
    return handleResponse(res);
  } catch (err) {
    throw await handleFetchError(err, 'Failed to load incidents.');
  }
}

export async function createIncident(data) {
  try {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  } catch (err) {
    throw await handleFetchError(err, 'Failed to create incident.');
  }
}

export async function updateIncident(id, data) {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  } catch (err) {
    throw await handleFetchError(err, 'Failed to update incident.');
  }
}

export async function addTimelineNote(id, data) {
  try {
    const res = await fetch(`${API_BASE}/${id}/timeline`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  } catch (err) {
    throw await handleFetchError(err, 'Failed to add timeline note.');
  }
}

export async function deleteIncident(id) {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  } catch (err) {
    throw await handleFetchError(err, 'Failed to delete incident.');
  }
}
