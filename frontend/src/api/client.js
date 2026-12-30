export const STAGE_META = {
  ORIGINAL: { label: 'File Asli', short: 'ORIG', desc: 'File Desain / Customer Asli' },
  AW: { label: 'Artwork (AW)', short: 'AW', desc: 'File Artwork Prepress Final' },
  ONEUP: { label: 'One-Up', short: '1UP', desc: '1-Up + Bleed + Garis Pisau' },
  LAYOUT: { label: 'Layout', short: 'LAYOUT', desc: 'Montase / Step & Repeat Cetak' },
};

export const STAGES = ['ORIGINAL', 'AW', 'ONEUP', 'LAYOUT'];

export async function apiFetch(url, options = {}) {
  const opts = { ...options };
  if (opts.body && !(opts.body instanceof FormData)) {
    opts.headers = {
      'Content-Type': 'application/json',
      ...(opts.headers || {}),
    };
  }
  const res = await fetch(url, opts);
  if (!res.ok) {
    let errText = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      errText = data.detail || JSON.stringify(data);
    } catch {
      errText = await res.text();
    }
    throw new Error(errText);
  }
  return res.json();
}
