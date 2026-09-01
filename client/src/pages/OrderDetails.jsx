import { useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { errorMessage } from '../lib/api';
import useApi from '../lib/useApi';
import { dateTime, deliveryLabel, deliveryTone, money } from '../lib/format';
import { Badge, Card, ErrorState, ProductImage, RowExpander, Select, Spinner } from '../components/ui';

const DELIVERY_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'ON_THE_WAY', label: 'On The Way' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

/** One label/value pair in the right-hand meta column. */
function Meta({ label, children }) {
  return (
    <>
      <dt className="py-[3px] text-[12px] text-ink-soft">{label}</dt>
      <dd className="py-[3px] text-right text-[12px] text-ink">{children}</dd>
    </>
  );
}

/** One line in the totals block under the item table. */
function TotalRow({ label, value, strong }) {
  return (
    <div
      className={`flex items-center justify-between border-b border-ink-line px-4 py-2.5 last:border-0 ${
        strong ? 'text-[15px] font-semibold text-ink' : 'text-[12px]'
      }`}
    >
      <span className={strong ? '' : 'font-semibold text-ink'}>{label} :</span>
      <span className={strong ? '' : 'text-ink-soft'}>{value}</span>
    </div>
  );
}

export default function OrderDetails() {
  const { id } = useParams();
  const { data, loading, error, reload, setData } = useApi(`/orders/${id}`);
  const [openRow, setOpenRow] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const order = data?.data;

  const patch = async (body) => {
    setSaving(true);
    setNotice('');
    try {
      const { data: res } = await api.patch(`/orders/${order.id}/status`, body);
      setData((prev) => ({ ...prev, data: { ...prev.data, ...res.data } }));
    } catch (err) {
      setNotice(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading order" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <Card title="Order Details">
      {/* --------------------------------------------- status controls */}
      <div className="flex flex-wrap items-end justify-end gap-2 sm:gap-4">
        <button
          type="button"
          disabled={saving || order.pickupStatus === 'PICKED_UP'}
          onClick={() => patch({ pickupStatus: 'PICKED_UP' })}
          className={`btn px-3 text-[12px] sm:px-4 sm:text-[13px] ${
            order.pickupStatus === 'PICKED_UP'
              ? 'bg-brand-400 text-white'
              : 'bg-brand-500 text-white hover:bg-brand-600'
          }`}
        >
          {order.pickupStatus === 'PICKED_UP' ? 'Picked Up' : 'Mark as Picked Up'}
        </button>

        <label className="block w-[128px] sm:w-[170px]">
          <span className="label">Payment Status</span>
          <Select
            value={order.paymentStatus}
            onChange={(v) => patch({ paymentStatus: v })}
            options={[
              { value: 'PAID', label: 'Paid' },
              { value: 'UNPAID', label: 'Unpaid' },
            ]}
          />
        </label>

        <label className="block w-[128px] sm:w-[170px]">
          <span className="label">Delivery Status</span>
          <Select
            value={order.deliveryStatus}
            onChange={(v) => patch({ deliveryStatus: v })}
            options={DELIVERY_OPTIONS}
          />
        </label>
      </div>

      {notice && <p className="mt-2 text-right text-[11.5px] text-danger">{notice}</p>}

      {/* -------------------------------------- customer + order summary */}
      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div className="text-[12px] leading-relaxed text-ink-soft">
          <p className="text-[13px] font-semibold text-ink">{order.customerName}</p>
          <p className="break-all">{order.customerEmail}</p>
          <p>{order.customerPhone}</p>
          <p className="break-all">{order.shippingAddress}</p>
        </div>

        <dl className="grid grid-cols-[1fr_auto] content-start">
          <Meta label="Order #">
            <span className="text-brand-500">{order.code}</span>
          </Meta>
          <Meta label="Order status">
            <Badge tone={deliveryTone(order.deliveryStatus)}>
              {deliveryLabel(order.deliveryStatus)}
            </Badge>
          </Meta>
          <Meta label="Order date">{dateTime(order.orderDate)}</Meta>
          <Meta label="Picking Date">{dateTime(order.pickingDate)}</Meta>
          <Meta label="Total amount">{money(order.total)}</Meta>
          <Meta label="Payment method">{order.paymentMethod}</Meta>
          <Meta label="Estimated arrival date">{dateTime(order.estimatedArrival)}</Meta>
        </dl>
      </div>

      {/* ------------------------------------------------------- items */}
      <div className="scroll-x mt-6">
        <table className="data-table">
          <thead>
            <tr>
              <th className="w-[92px] sm:w-32">Photo</th>
              <th className="uppercase">Description</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="flex items-start gap-2">
                    <RowExpander
                      open={openRow === item.id}
                      onToggle={() => setOpenRow(openRow === item.id ? null : item.id)}
                    />
                    <ProductImage src={item.thumbnail} alt={item.name} className="h-12 w-12 rounded" />
                  </div>
                </td>
                <td>
                  <p className="font-medium leading-snug text-ink">{item.name}</p>
                  {openRow === item.id && (
                    <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-1 text-[11.5px]">
                      <div>
                        <dt className="inline text-ink-mute">Quantity: </dt>
                        <dd className="inline text-ink">{item.quantity}</dd>
                      </div>
                      <div>
                        <dt className="inline text-ink-mute">Sold price: </dt>
                        <dd className="inline text-ink">{money(item.price)}</dd>
                      </div>
                      <div>
                        <dt className="inline text-ink-mute">Storehouse price: </dt>
                        <dd className="inline text-ink">{money(item.costPrice)}</dd>
                      </div>
                    </dl>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ------------------------------------------------------ totals */}
      <div className="mt-6 flex justify-end">
        <div className="w-full max-w-[360px] rounded border border-ink-line">
          <TotalRow label="Storehouse Price" value={money(order.storehousePrice)} />
          <TotalRow label="Profit" value={money(order.profit)} />
          <TotalRow label="Sub Total" value={money(order.subTotal)} />
          <TotalRow label="Tax" value={money(order.tax)} />
          <TotalRow label="Shipping" value={money(order.shipping)} />
          <TotalRow label="Coupon" value={money(order.coupon)} />
          <TotalRow label="Total" value={money(order.total)} strong />
        </div>
      </div>
    </Card>
  );
}
