const API_BASE = 'http://localhost:4000/api';

export async function createMockCall(callForm) {
  const response = await fetch(`${API_BASE}/calls/mock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(callForm)
  });
  if (!response.ok) throw new Error('Call failed');
  return response.json();
}
