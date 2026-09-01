import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useApi from '../lib/useApi';
import { dateTime, deliveryLabel, deliveryTone, money, number, pickupLabel } from '../lib/format';
import {
  Badge, Card, EmptyState, ErrorState, Pagination, RowExpander, Select, Spinner,
} from '../components/ui';
import { Eye } from '../components/Icons';

/** Gradient summary tile above the order table. */
function SummaryCard({ label, value }) {
  return (
    <div className="relative overflow-hidden rounded-card bg-gradient-to-br from-brand-500 to-[#4a5fd0] px-2 py-5 text-center text-white sm:px-5 sm:py-6">
      <span className="absolute left-1/2 top-3 -translate-x-1/2 text-[11px] text-white/40">i</span>
      <p className="text-[15px] font-semibold leading-none sm:text-[24px]">{value}</p>
      <p className="mt-2 text-[10.5px] text-white/85 sm:text-[12px]">{label}</p>
    </div>
  );
}

const DELIVERY_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'ON_THE_WAY', label: 'On The Way' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const paymentStatus = params.get('paymentStatus') || '';
  const deliveryStatus = params.get('deliveryStatus') || '';
  const code = params.get('code') || '';

  const [codeTerm, setCodeTerm] = useState(code);
  const [openRow, setOpenRow] = useState(null);

  const { data, loading, error, reload } = useApi('/orders', {
    page,
    ...(paymentStatus ? { paymentStatus } : {}),
    ...(deliveryStatus ? { deliveryStatus } : {}),
    ...(code ? { code } : {}),
  });

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next);
  };

  const offset = data ? (data.meta.page - 1) * data.meta.perPage : 0;

  return (
    <div className="space-y-4">
      {data && (
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <SummaryCard label="Total orders" value={number(data.summary.totalOrders)} />
          <SummaryCard label="Total Turnover" value={money(data.summary.totalTurnover)} />
          <SummaryCard label="Total Profit" value={money(data.summary.totalProfit)} />
        </div>
      )}

      <Card
        title="Orders"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              className="w-[150px] sm:w-[170px]"
              value={paymentStatus}
              onChange={(v) => update({ paymentStatus: v, page: '' })}
              placeholder="Filter by Payment Status"
              options={[
                { value: 'PAID', label: 'Paid' },
                { value: 'UNPAID', label: 'Unpaid' },
              ]}
            />
            <Select
              className="w-[150px] sm:w-[170px]"
              value={deliveryStatus}
              onChange={(v) => update({ deliveryStatus: v, page: '' })}
              placeholder="Filter by Deliver Status"
              options={DELIVERY_OPTIONS}
            />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                update({ code: codeTerm, page: '' });
              }}
            >
              <input
                className="field w-[180px] sm:w-[200px]"
                placeholder="Type Order code & hit Enter"
                value={codeTerm}
                onChange={(e) => setCodeTerm(e.target.value)}
              />
            </form>
          </div>
        }
      >
        {loading && <Spinner label="Loading orders" />}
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
                      <th className="w-[44px] sm:w-16">#</th>
                      <th>Order Code:</th>
                      <th className="w-[88px] sm:w-40">Pick Up Status</th>
                      <th className="w-[56px] text-right sm:w-24">Options</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map((order, i) => (
                      <tr key={order.id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <RowExpander
                              open={openRow === order.id}
                              onToggle={() => setOpenRow(openRow === order.id ? null : order.id)}
                            />
                            <span>{offset + i + 1}</span>
                          </div>
                        </td>
                        <td className="overflow-hidden">
                          <Link to={`/orders/${order.id}`} className="whitespace-nowrap text-[11.5px] text-brand-500 hover:underline sm:text-[12.5px]">
                            {order.code}
                          </Link>

                          {openRow === order.id && (
                            <dl className="mt-3 grid max-w-lg grid-cols-2 gap-x-6 gap-y-1.5 rounded bg-white p-3 text-[12px]">
                              <div>
                                <dt className="text-ink-mute">Customer</dt>
                                <dd className="text-ink">{order.customerName}</dd>
                              </div>
                              <div>
                                <dt className="text-ink-mute">Order date</dt>
                                <dd className="text-ink">{dateTime(order.orderDate)}</dd>
                              </div>
                              <div>
                                <dt className="text-ink-mute">Delivery</dt>
                                <dd>
                                  <Badge tone={deliveryTone(order.deliveryStatus)}>
                                    {deliveryLabel(order.deliveryStatus)}
                                  </Badge>
                                </dd>
                              </div>
                              <div>
                                <dt className="text-ink-mute">Payment</dt>
                                <dd className="text-ink">{order.paymentStatus === 'PAID' ? 'Paid' : 'Unpaid'}</dd>
                              </div>
                              <div>
                                <dt className="text-ink-mute">Total</dt>
                                <dd className="text-ink">{money(order.total)}</dd>
                              </div>
                              <div>
                                <dt className="text-ink-mute">Profit</dt>
                                <dd className="text-ink">{money(order.profit)}</dd>
                              </div>
                            </dl>
                          )}
                        </td>
                        <td>
                          <Badge
                            tone={
                              order.pickupStatus === 'PICKED_UP'
                                ? 'bg-success text-white'
                                : 'bg-[#f0f3f8] text-ink-soft'
                            }
                          >
                            {pickupLabel(order.pickupStatus)}
                          </Badge>
                        </td>
                        <td className="text-right">
                          <Link
                            to={`/orders/${order.id}`}
                            aria-label={`View order ${order.code}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-500 transition hover:bg-brand-100"
                          >
                            <Eye size={15} />
                          </Link>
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
