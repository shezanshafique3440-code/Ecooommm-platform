import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../lib/api';
import useApi from '../lib/useApi';
import { money, number } from '../lib/format';
import {
  Card, EmptyState, ErrorState, Pagination, ProductImage, RowExpander, Spinner,
} from '../components/ui';
import { Upload } from '../components/Icons';

/** Blue "Remaining Uploads" tile and the current-package tile beside it. */
function UploadSummary({ uploads, pkg }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
      <div className="flex flex-col items-center justify-center rounded-card bg-gradient-to-r from-brand-600 to-brand-400 py-7 text-white">
        <Upload size={22} />
        <p className="mt-2 text-[30px] font-semibold leading-none">{number(uploads.remaining)}</p>
        <p className="mt-1.5 text-[12px] text-white/85">Remaining Uploads</p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-card bg-white py-6 shadow-card">
        <svg width="46" height="46" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="52" r="44" fill="#7ec8f0" />
          <circle cx="60" cy="52" r="33" fill="#f5a623" />
          <path d="m60 33 6.6 13.4 14.8 2.1-10.7 10.4 2.5 14.7L60 66.7l-13.2 6.9 2.5-14.7-10.7-10.4 14.8-2.1L60 33Z" fill="#fff" />
        </svg>
        <p className="mt-2 text-[12.5px] text-brand-500">
          Current Package: {pkg?.name || 'None'}
        </p>
        <Link to="/packages" className="btn-soft mt-2.5">
          Upgrade Package
        </Link>
      </div>
    </div>
  );
}

/** Extra fields revealed by the "+" toggle at the start of each row. */
function ProductDetails({ product, onSaved, onDeleted }) {
  const [price, setPrice] = useState(String(product.sellingPrice));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const save = async () => {
    setBusy(true);
    setMessage('');
    try {
      const { data } = await api.patch(`/products/${product.id}`, { sellingPrice: Number(price) });
      onSaved(data.data);
      setMessage('Saved');
    } catch (err) {
      setMessage(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/products/${product.id}`);
      onDeleted(product.id);
    } catch (err) {
      setMessage(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-start gap-5 rounded bg-white p-3">
      <ProductImage src={product.thumbnail} alt={product.name} className="h-20 w-20 rounded" />

      <dl className="grid flex-1 grid-cols-2 gap-x-6 gap-y-1.5 text-[12px] sm:grid-cols-3">
        <div>
          <dt className="text-ink-mute">Category</dt>
          <dd className="text-ink">{product.category?.name || '—'}</dd>
        </div>
        <div>
          <dt className="text-ink-mute">Brand</dt>
          <dd className="text-ink">{product.brand?.name || '—'}</dd>
        </div>
        <div>
          <dt className="text-ink-mute">Stock</dt>
          <dd className="text-ink">{number(product.stock)}</dd>
        </div>
        <div>
          <dt className="text-ink-mute">Sold</dt>
          <dd className="text-ink">{number(product.sold)}</dd>
        </div>
        <div>
          <dt className="text-ink-mute">Views</dt>
          <dd className="text-ink">{number(product.views)}</dd>
        </div>
        <div>
          <dt className="text-ink-mute">Status</dt>
          <dd className="text-ink">{product.published ? 'Published' : 'Hidden'}</dd>
        </div>
      </dl>

      <div className="flex items-end gap-2">
        <label className="block">
          <span className="label">Selling price</span>
          <input
            className="field w-28"
            value={price}
            inputMode="decimal"
            onChange={(e) => setPrice(e.target.value)}
          />
        </label>
        <button type="button" className="btn-primary" disabled={busy} onClick={save}>
          Save
        </button>
        <button type="button" className="btn-ghost text-danger" disabled={busy} onClick={remove}>
          Remove
        </button>
      </div>

      {message && <p className="w-full text-[11.5px] text-ink-soft">{message}</p>}
    </div>
  );
}

export default function Products() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const search = params.get('search') || '';
  const categoryId = params.get('categoryId') || '';

  const [term, setTerm] = useState(search);
  const [openRow, setOpenRow] = useState(null);

  const { data, loading, error, reload, setData } = useApi('/products', {
    page,
    ...(search ? { search } : {}),
    ...(categoryId ? { categoryId } : {}),
  });

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next);
  };

  const submitSearch = (e) => {
    e.preventDefault();
    update({ search: term, page: '' });
  };

  const onSaved = (updated) =>
    setData((prev) => ({
      ...prev,
      data: prev.data.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)),
    }));

  const onDeleted = (id) => {
    setOpenRow(null);
    setData((prev) => ({ ...prev, data: prev.data.filter((p) => p.id !== id) }));
  };

  const offset = data ? (data.meta.page - 1) * data.meta.perPage : 0;

  return (
    <div className="space-y-4">
      <h1 className="text-[15px] font-medium text-ink">Products</h1>

      {data && <UploadSummary uploads={data.uploads} pkg={data.package} />}

      <Card
        title="All products"
        action={
          <form onSubmit={submitSearch}>
            <input
              className="field w-[190px] sm:w-[230px]"
              placeholder="Search product"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
          </form>
        }
      >
        {loading && <Spinner label="Loading products" />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {data && !loading && !error && (
          <>
            {data.data.length === 0 ? (
              <EmptyState message="Nothing found" />
            ) : (
              <div className="scroll-x">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th className="w-[56px]">#</th>
                      <th>Name</th>
                      <th className="w-[132px] sm:w-56">Base Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map((product, i) => (
                      <tr key={product.id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <RowExpander
                              open={openRow === product.id}
                              onToggle={() => setOpenRow(openRow === product.id ? null : product.id)}
                            />
                            <span>{offset + i + 1}</span>
                          </div>
                        </td>
                        <td>
                          <p className="leading-snug">{product.name}</p>
                          {openRow === product.id && (
                            <div className="mt-3">
                              <ProductDetails
                                product={product}
                                onSaved={onSaved}
                                onDeleted={onDeleted}
                              />
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap">
                          <p>Selling Price: {product.sellingPrice}</p>
                          <p>Cost Price: {product.costPrice}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <Pagination
              page={data.meta.page}
              lastPage={data.meta.lastPage}
              onChange={(p) => update({ page: String(p) })}
            />
          </>
        )}
      </Card>
    </div>
  );
}
