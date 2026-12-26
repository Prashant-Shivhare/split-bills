export async function api(path, body) {
  const token = localStorage.getItem('token');
  const res = await fetch(`/api${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) { localStorage.clear(); location.reload(); }
  if (!res.ok) throw new Error(data.error ?? 'Cannot reach the server');
  return data;
}

export const formatRupees = (paise) =>
  (paise / 100).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

// Parses the text directly to avoid floating point errors. Returns null if invalid.
export function toPaise(text) {
  if (!/^\d+(\.\d{1,2})?$/.test(text.trim())) return null;
  const [rupees, paise = ''] = text.trim().split('.');
  return Number(rupees) * 100 + Number(paise.padEnd(2, '0'));
}
