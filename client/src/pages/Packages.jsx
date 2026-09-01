import { useState } from 'react';
import api, { errorMessage } from '../lib/api';
import useApi from '../lib/useApi';
import { money, number } from '../lib/format';
import { Card, ErrorState, Pagination, RowExpander, Spinner } from '../components/ui';
import { Check } from '../components/Icons';
import { isoDate } from '../lib/format';

/** Per-tier colours, taken from the pricing screen. */
const THEME = {
  silver: {
    card: 'bg-[#eef2f8]', title: 'text-[#5a6a85]', price: 'text-ink',
    button: 'btn-soft', medal: ['#5aa9e6', '#2f6fb0'],
  },
  platinum: {
    card: 'bg-[#fdf6dd]', title: 'text-[#8a7418]', price: 'text-[#8a7418]',
    button: 'btn-gold', medal: ['#58c4f2', '#1f74b5'],
  },
  diamond: {
    card: 'bg-[#fde6e2]', title: 'text-[#c1543f]', price: 'text-[#c1543f]',
    button: 'btn-gold', medal: ['#7ec8f0', '#1f74b5'],
  },
};

function Medal({ colors, star }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="mx-auto w-[64px] sm:w-[112px]">
      <path d="M40 76 24 112l20-7 9 15 16-36Z" fill={colors[1]} />
      <path d="M80 76 96 112l-20-7-9 15-16-36Z" fill={colors[1]} />
      <path
        d="M60 8 71 18l15-1 3 15 13 7-7 13 7 13-13 7-3 15-15-1-11 10-11-10-15 1-3-15-13-7 7-13-7-13 13-7 3-15 15 1L60 8Z"
        fill={colors[0]}
      />
      {star ? (
        <>
          <circle cx="60" cy="60" r="27" fill="#f5a623" />
          <path d="m60 44 5.4 11 12.1 1.7-8.7 8.5 2 12L60 71.6l-10.8 5.6 2-12-8.7-8.5L54.6 55 60 44Z" fill="#fff" />
        </>
      ) : (
        <circle cx="60" cy="60" r="20" fill={colors[1]} />
      )}
    </svg>
  );
}

function Feature({ children }) {
  return (
    <li className="flex items-start gap-1.5 text-[10.5px] text-ink-soft sm:gap-2 sm:text-[12.5px]">
      <span className="mt-[1px] text-success">
        <Check size={14} />
      </span>
      <span>{children}</span>
    </li>
  );
}

export function PackagesPage() {
  const { data, loading, error, reload } = useApi('/packages');
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState('');

  const purchase = async (pkg) => {
    setBusyId(pkg.id);
    setNotice('');
    try {
      const { data: res } = await api.post('/packages/purchase', { packageId: pkg.id });
      setNotice(res.message);
      reload();
    } catch (err) {
      setNotice(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading packages" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="card px-4 py-8 sm:px-8">
      <h1 className="text-center text-[21px] font-semibold text-ink sm:text-[26px]">Premium Packages for Sellers</h1>

      {notice && (
        <p className="mx-auto mt-4 max-w-md rounded bg-brand-50 px-4 py-2 text-center text-[12.5px] text-brand-600">
          {notice}
        </p>
      )}

      <div className="mx-auto mt-8 grid max-w-4xl grid-cols-3 items-center gap-2 sm:gap-5">
        {data.data.map((pkg, i) => {
          const theme = THEME[pkg.colorScheme] || THEME.silver;
          const elevated = i === 1;

          return (
            <article
              key={pkg.id}
              className={`flex flex-col rounded-xl px-3 py-5 sm:px-5 sm:py-7 ${theme.card} ${
                elevated ? '-mt-3 pb-7 sm:-mt-6 sm:pb-10' : ''
              }`}
            >
              <h2 className={`text-[13px] font-semibold sm:text-[17px] ${theme.title}`}>{pkg.name}</h2>
              <p className={`mt-3 whitespace-nowrap text-[17px] font-semibold leading-tight sm:text-[30px] ${theme.price}`}>
                {pkg.isFree ? 'Free' : money(pkg.price)}
              </p>
              {pkg.note && <p className="mt-2 text-[10.5px] leading-snug text-ink-soft sm:text-[12px]">{pkg.note}</p>}

              <ul className="mt-6 space-y-2.5">
                <Feature>{number(pkg.uploadLimit)} Product Upload Limit</Feature>
                <Feature>Max profit {pkg.maxProfit}%</Feature>
              </ul>

              <div className="my-5">
                <Medal colors={theme.medal} star={pkg.colorScheme === 'diamond'} />
              </div>

              <button
                type="button"
                disabled={pkg.current || busyId === pkg.id}
                onClick={() => purchase(pkg)}
                className={`${theme.button} mt-auto w-full px-1 text-[11px] sm:px-4 sm:text-[13px]`}
              >
                {pkg.current ? 'Current Package' : pkg.isFree ? 'Free Package' : 'Purchase Package'}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function PurchasePackagesPage() {
  const [page, setPage] = useState(1);
  const [openRow, setOpenRow] = useState(null);
  const { data, loading, error, reload } = useApi('/packages/purchases', { page });

  return (
    <div className="space-y-4">
      <h1 className="text-[15px] font-medium text-ink">Purchase Package List</h1>

      <Card title="All Purchase Package">
        {loading && <Spinner label="Loading purchases" />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {data && !loading && !error && (
          <>
            <div className="scroll-x">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="w-24">#</th>
                    <th>Package</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((row, i) => (
                    <tr key={row.id}>
                      <td>
                        <div className="flex items-center gap-2">
                          <RowExpander
                            open={openRow === row.id}
                            onToggle={() => setOpenRow(openRow === row.id ? null : row.id)}
                          />
                          <span>{(data.meta.page - 1) * data.meta.perPage + i + 1}</span>
                        </div>
                      </td>
                      <td>
                        <span className="text-ink">{row.package?.name}</span>
                        {openRow === row.id && (
                          <dl className="mt-3 grid max-w-md grid-cols-2 gap-x-6 gap-y-1.5 rounded bg-white p-3 text-[12px]">
                            <div>
                              <dt className="text-ink-mute">Amount</dt>
                              <dd className="text-ink">{money(row.amount)}</dd>
                            </div>
                            <div>
                              <dt className="text-ink-mute">Payment method</dt>
                              <dd className="text-ink">{row.paymentMethod}</dd>
                            </div>
                            <div>
                              <dt className="text-ink-mute">Purchased on</dt>
                              <dd className="text-ink">{isoDate(row.createdAt)}</dd>
                            </div>
                            <div>
                              <dt className="text-ink-mute">Expires</dt>
                              <dd className="text-ink">{isoDate(row.expiresAt)}</dd>
                            </div>
                          </dl>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination page={data.meta.page} lastPage={data.meta.lastPage} onChange={setPage} />
          </>
        )}
      </Card>
    </div>
  );
}
