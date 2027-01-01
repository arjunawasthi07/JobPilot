export const API = import.meta.env.VITE_API_URL || 'http://localhost:4200';

export async function api(path, body) {
  const res = await fetch(`${API}/api${path}`, body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => { throw new Error('Cannot reach the API. Check that it is running.'); });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
