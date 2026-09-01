const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
});

export const money = (value) => currency.format(Number(value) || 0);

export const number = (value) => new Intl.NumberFormat('en-US').format(Number(value) || 0);

/** 19-08-2026 04:26 PM — the format the panel uses on order screens. */
export function dateTime(value) {
  if (!value) return '';
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  let hours = d.getHours();
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(hours)}:${pad(d.getMinutes())} ${suffix}`;
}

/** 2031-12-21 */
export function isoDate(value) {
  if (!value) return '';
  return new Date(value).toISOString().slice(0, 10);
}

const DELIVERY_LABELS = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  ON_THE_WAY: 'On The Way',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

const DELIVERY_TONES = {
  PENDING: 'bg-[#f0f3f8] text-ink-soft',
  CONFIRMED: 'bg-brand-50 text-brand-600',
  ON_THE_WAY: 'bg-[#2f9fe8] text-white',
  DELIVERED: 'bg-success text-white',
  CANCELLED: 'bg-danger text-white',
};

export const deliveryLabel = (s) => DELIVERY_LABELS[s] || s;
export const deliveryTone = (s) => DELIVERY_TONES[s] || 'bg-[#f0f3f8] text-ink-soft';

export const pickupLabel = (s) => (s === 'PICKED_UP' ? 'Picked Up' : 'Pending');

/** Deterministic offline fallback tile when a remote product photo fails. */
export function placeholderImage(text = '?') {
  const initials = String(text).replace(/[^A-Za-z0-9]/g, ' ').trim().slice(0, 2).toUpperCase() || '?';
  let hash = 0;
  for (let i = 0; i < String(text).length; i += 1) hash = (hash * 31 + String(text).charCodeAt(i)) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="hsl(${hash} 45% 90%)"/>
    <text x="100" y="118" font-family="Poppins,sans-serif" font-size="64" font-weight="600"
      fill="hsl(${hash} 40% 45%)" text-anchor="middle">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
