import { useEffect, useState } from 'react';
import api, { errorMessage } from '../lib/api';
import useApi from '../lib/useApi';
import { money } from '../lib/format';
import { Card, ErrorState, Pagination, ProductImage, Select, Spinner } from '../components/ui';

/** One selectable tile in the supplier catalogue. */
function StoreCard({ product, selected, onToggle }) {
  return (
    <button
      type="button"
      onClick={() => !product.alreadyAdded && onToggle(product.id)}
      disabled={product.alreadyAdded}
      className={`flex gap-3 rounded border p-2.5 text-left transition
        ${product.alreadyAdded ? 'cursor-not-allowed border-ink-line bg-[#f7f9fc] opacity-70' : ''}
        ${selected ? 'border-brand-500 bg-brand-50' : 'border-ink-line bg-white hover:border-brand-300'}`}
    >
      <ProductImage src={product.thumbnail} alt={product.name} className="h-16 w-16 shrink-0 rounded" />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[12px] leading-snug text-ink">{product.name}</p>
        <p className="mt-1 text-[12.5px] font-semibold text-brand-600">{money(product.costPrice)}</p>
        <p className="text-[11px] text-ink-mute">
          {product.category?.name} · {product.brand?.name}
        </p>
        {product.alreadyAdded && (
          <span className="mt-1 inline-block text-[10.5px] font-medium text-success">
            Already in your shop
          </span>
        )}
      </div>
    </button>
  );
}

export default function Storehouse() {
  const [page, setPage] = useState(1);
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [selected, setSelected] = useState(() => new Set());
  const [filters, setFilters] = useState({ categories: [], brands: [] });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const { data, loading, error, reload } = useApi('/storehouse', {
    page,
    ...(search ? { search } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(brandId ? { brandId } : {}),
  });

  useEffect(() => {
    api.get('/storehouse/filters').then(({ data: d }) => setFilters(d)).catch(() => {});
  }, []);

  const toggle = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const addToShop = async (ids) => {
    if (!ids.length) {
      setNotice('Select at least one product first');
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      const { data: res } = await api.post('/storehouse/add', { ids });
      setNotice(res.message);
      setSelected(new Set());
      reload();
    } catch (err) {
      setNotice(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const rows = data?.data ?? [];
  const selectable = rows.filter((p) => !p.alreadyAdded);
  const chosen = rows.filter((p) => selected.has(p.id));

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setSearch(term);
            }}
            className="min-w-[190px] flex-1"
          >
            <input
              className="field"
              placeholder="Search by Product Name/Barcode"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
          </form>

          <Select
            className="w-[140px]"
            value={categoryId}
            onChange={(v) => {
              setPage(1);
              setCategoryId(v);
            }}
            placeholder="All categories"
            options={filters.categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Select
            className="w-[130px]"
            value={brandId}
            onChange={(v) => {
              setPage(1);
              setBrandId(v);
            }}
            placeholder="All Brands"
            options={filters.brands.map((b) => ({ value: b.id, label: b.name }))}
          />
        </div>

        {loading && <Spinner label="Loading storehouse" />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {data && !loading && !error && (
          <>
            {rows.length === 0 ? (
              <p className="rounded bg-brand-50 px-4 py-2.5 text-center text-[12.5px] font-medium text-brand-600">
                Nothing more found.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {rows.map((p) => (
                  <StoreCard
                    key={p.id}
                    product={p}
                    selected={selected.has(p.id)}
                    onToggle={toggle}
                  />
                ))}
              </div>
            )}

            <Pagination page={data.meta.page} lastPage={data.meta.lastPage} onChange={setPage} />
          </>
        )}
      </div>

      {/* ------------------------------------------- selection side panel */}
      <div className="flex flex-col gap-3">
        <div className="card min-h-[420px] flex-1 p-4">
          <h2 className="text-[13px] font-semibold text-ink">Selected products</h2>

          {chosen.length === 0 ? (
            <p className="mt-3 text-[12px] text-ink-mute">
              Pick products on the left to copy them into your shop. Your selling price is set
              automatically from your package profit limit.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {chosen.map((p) => (
                <li key={p.id} className="flex gap-2">
                  <ProductImage src={p.thumbnail} alt={p.name} className="h-10 w-10 rounded" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[11.5px] leading-snug text-ink">{p.name}</p>
                    <p className="text-[11.5px] text-brand-600">{money(p.costPrice)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {notice && <p className="mt-4 text-[11.5px] text-ink-soft">{notice}</p>}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className="btn-soft"
            disabled={busy || selectable.length === 0}
            onClick={() => addToShop(selectable.map((p) => p.id))}
          >
            Add all to My Product
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={busy}
            onClick={() => addToShop([...selected])}
          >
            Add to My Product
          </button>
        </div>
      </div>
    </div>
  );
}
