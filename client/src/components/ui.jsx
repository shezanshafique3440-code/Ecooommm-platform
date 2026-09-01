import { useState } from 'react';
import { Chevron, Sad, Star } from './Icons';
import { placeholderImage } from '../lib/format';

/** White rounded panel with an optional heading, used by every screen. */
export function Card({ title, action, className = '', bodyClass = '', children }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 px-5 pt-4">
          {title ? <h2 className="text-[15px] font-semibold text-ink">{title}</h2> : <span />}
          {action}
        </header>
      )}
      <div className={`px-5 pb-5 ${title || action ? 'pt-3' : 'pt-5'} ${bodyClass}`}>{children}</div>
    </section>
  );
}

export function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-ink-mute">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-ink-line border-t-brand-500" />
      <span className="text-[12.5px]">{label}…</span>
    </div>
  );
}

/** The panel's "Nothing found" state — a grey block with a sad face. */
export function EmptyState({ message = 'Nothing found', icon = true }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded bg-[#f5f7fa] py-14 text-ink-mute">
      {icon && <Sad size={26} />}
      <p className="text-[13px]">{message}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded bg-[#fdf3f3] py-10 text-center">
      <p className="px-6 text-[13px] text-danger">{message}</p>
      {onRetry && (
        <button type="button" className="btn-ghost" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

/** Five stars with half-star support, as shown under the Dashboard heading. */
export function Rating({ value = 0, size = 18 }) {
  return (
    <div className="flex items-center gap-[2px]">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          filled={value >= i}
          half={value >= i - 0.75 && value < i}
        />
      ))}
    </div>
  );
}

/** Small star row used on product cards. */
export function MiniRating({ value = 0 }) {
  return <Rating value={value} size={11} />;
}

export function Badge({ tone = 'bg-[#f0f3f8] text-ink-soft', children }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

/** Product image that quietly falls back to a generated tile when offline. */
export function ProductImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  const source = !src || failed ? placeholderImage(alt || 'product') : src;
  return (
    <img
      src={source}
      alt={alt || ''}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`bg-[#f2f5f9] object-cover ${className}`}
    />
  );
}

/**
 * Numbered pager matching the panel: first pages, an ellipsis, then the last two.
 */
export function Pagination({ page, lastPage, onChange }) {
  if (!lastPage || lastPage < 2) return null;

  const pages = [];
  const head = Math.min(10, lastPage);
  for (let i = 1; i <= head; i += 1) pages.push(i);
  if (lastPage > head + 2) pages.push('…');
  for (let i = Math.max(head + 1, lastPage - 1); i <= lastPage; i += 1) {
    if (!pages.includes(i)) pages.push(i);
  }

  const cell = 'flex h-8 min-w-8 items-center justify-center rounded px-2 text-[12.5px] transition';

  return (
    <nav className="flex flex-wrap items-center justify-center gap-1 pt-5" aria-label="Pagination">
      <button
        type="button"
        className={`${cell} text-ink-soft hover:bg-canvas disabled:opacity-40`}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        ‹
      </button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className={`${cell} text-ink-mute`}>
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            aria-current={p === page ? 'page' : undefined}
            className={`${cell} ${p === page ? 'bg-brand-500 text-white' : 'text-ink-soft hover:bg-canvas'}`}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        )
      )}
      <button
        type="button"
        className={`${cell} text-ink-soft hover:bg-canvas disabled:opacity-40`}
        disabled={page >= lastPage}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        ›
      </button>
    </nav>
  );
}

/**
 * The "+" toggle in the first column of every list table, revealing the
 * secondary details that do not fit the row on small screens.
 */
export function RowExpander({ open, onToggle, label = 'Toggle details' }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={label}
      className="flex h-5 w-5 items-center justify-center rounded bg-brand-50 text-brand-600 transition hover:bg-brand-100"
    >
      <span className="text-[14px] leading-none">{open ? '−' : '+'}</span>
    </button>
  );
}

export function Select({ value, onChange, options, placeholder, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field appearance-none pr-8"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-ink-mute">
        <Chevron size={16} />
      </span>
    </div>
  );
}
