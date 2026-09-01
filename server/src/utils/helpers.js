/** Shared helpers used across routes. */

const money = (n) => Math.round((Number(n) || 0) * 100) / 100;

/** Order codes in the panel look like 20260819-16264733 */
function generateOrderCode(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = String(Math.floor(Math.random() * 100000000)).padStart(8, '0');
  return `${y}${m}${d}-${rand}`;
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** The panel masks customer contact details in the order detail view. */
function maskEmail(email) {
  if (!email) return '';
  const [name, domain] = email.split('@');
  if (!domain) return email;
  const head = name.slice(0, 3);
  return `${head}${'*'.repeat(Math.max(6, name.length))}${domain.slice(-3)}`;
}

function maskPhone(phone) {
  if (!phone) return '';
  const str = String(phone);
  if (str.length <= 6) return str;
  return `${str.slice(0, 3)}${'*'.repeat(str.length - 6)}${str.slice(-3)}`;
}

function maskAddress(address) {
  if (!address) return '';
  const parts = String(address).split(',');
  return parts
    .map((part, i) => {
      const t = part.trim();
      if (i === 0) return `${t.slice(0, 4)}${'*'.repeat(Math.max(8, t.length - 8))}${t.slice(-4)}`;
      return `${'*'.repeat(Math.min(10, Math.max(4, t.length)))}`;
    })
    .join(' , ');
}

const parseJson = (value, fallback = []) => {
  try {
    return JSON.parse(value ?? '');
  } catch {
    return fallback;
  }
};

/** Pagination params -> { skip, take, page, perPage } */
function paginate(query, defaultPerPage = 10) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const perPage = Math.min(100, Math.max(1, parseInt(query.perPage, 10) || defaultPerPage));
  return { page, perPage, skip: (page - 1) * perPage, take: perPage };
}

function meta(total, page, perPage) {
  return { total, page, perPage, lastPage: Math.max(1, Math.ceil(total / perPage)) };
}

const dayKey = (date) => new Date(date).toISOString().slice(0, 10);

module.exports = {
  money,
  generateOrderCode,
  slugify,
  maskEmail,
  maskPhone,
  maskAddress,
  parseJson,
  paginate,
  meta,
  dayKey,
};
