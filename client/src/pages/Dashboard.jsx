import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import useApi from '../lib/useApi';
import { isoDate, money, number } from '../lib/format';
import { Card, ErrorState, MiniRating, ProductImage, Rating, Spinner } from '../components/ui';
import {
  BoxCheck, BoxPlus, BoxX, Chevron, Cube, Orders as OrdersIcon, Plus, Settings,
  TrendUp, Truck, Withdraw,
} from '../components/Icons';

/** Solid blue KPI tile with a watermark icon, as used at the top of the panel. */
function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="relative overflow-hidden rounded-card bg-brand-500 px-4 py-5 text-white sm:px-5 sm:py-6">
      <p className="text-[13px] font-medium text-white/55">{label}</p>
      <p className="mt-2 text-[20px] font-semibold leading-none sm:text-[26px]">{value}</p>
      <Icon size={40} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35 sm:right-5" />
    </div>
  );
}

/** One row in the "Orders / This Month" summary. */
function OrderStat({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="text-brand-500">
        <Icon size={22} />
      </span>
      <div>
        <p className="text-[12px] text-ink-soft">{label}</p>
        <p className="text-[17px] font-semibold text-ink">{value}</p>
      </div>
    </div>
  );
}

/** The four square shortcuts under the summary cards. */
function ActionTile({ title, to, icon: Icon, cta }) {
  return (
    <div className="flex flex-col rounded-card bg-panel px-5 py-5">
      <h3 className="text-[14px] font-semibold text-ink">{title}</h3>
      <Link to={to} className="mt-4 flex flex-1 items-center justify-center text-brand-600">
        <Icon size={34} />
      </Link>
      {cta && (
        <Link to={to} className="btn-primary mt-4 w-full">
          {cta}
        </Link>
      )}
    </div>
  );
}

/** Horizontal product carousel with the arrow controls from the panel. */
function TopProducts({ products }) {
  const track = useRef(null);

  const scrollBy = (direction) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: direction * (el.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <Card title="Top 12 Products">
      <div className="relative">
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          aria-label="Previous products"
          className="absolute -left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink-soft shadow-card"
        >
          <Chevron size={15} dir="left" />
        </button>

        <div ref={track} className="scroll-x flex snap-x gap-4 scroll-smooth pb-2">
          {products.map((p) => (
            <article
              key={p.id}
              className="w-[150px] shrink-0 snap-start overflow-hidden rounded border border-ink-line bg-white sm:w-[190px]"
            >
              <div className="relative">
                <ProductImage src={p.thumbnail} alt={p.name} className="h-[120px] w-full sm:h-[150px]" />
                {p.isHot && (
                  <span className="absolute left-2 top-2 rounded bg-danger px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                    hot
                  </span>
                )}
              </div>
              <div className="p-2.5">
                <p className="text-[13px] font-semibold text-ink">{money(p.sellingPrice)}</p>
                <div className="my-1">
                  <MiniRating value={p.rating} />
                </div>
                <p className="line-clamp-2 text-[11.5px] leading-snug text-ink-soft">{p.name}</p>
              </div>
            </article>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollBy(1)}
          aria-label="Next products"
          className="absolute -right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink-soft shadow-card"
        >
          <Chevron size={15} dir="right" />
        </button>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const { data, loading, error, reload } = useApi('/dashboard');

  if (loading) return <Spinner label="Loading dashboard" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const { shop, stats, sold, ordersByStatus, categoryCounts, package: pkg, topProducts, chart } = data;

  return (
    <div className="space-y-4">
      <h1 className="text-[15px] font-medium text-brand-500">Dashboard</h1>

      <div>
        <p className="text-[13px] text-brand-500">Rating</p>
        <div className="mt-1 flex items-center gap-3">
          <Rating value={shop.rating} size={22} />
        </div>
        {shop.verified && (
          <span className="mt-2 inline-block rounded bg-success px-2 py-1 text-[11px] font-semibold text-white">
            Shop verified
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <StatCard label="Products" value={number(stats.products)} icon={Cube} />
        <StatCard label="Total Orders" value={number(stats.totalOrders)} icon={OrdersIcon} />
        <StatCard label="Total Sales" value={money(stats.totalSales)} icon={TrendUp} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* -------------------------------------------------- left column */}
        <div className="space-y-4">
          <div className="rounded-card bg-panel px-5 py-4">
            <h2 className="text-[14px] font-semibold text-ink">Sales Stat</h2>
            <div className="mt-3 h-[150px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chart.series} margin={{ top: 5, right: 8, bottom: 0, left: -22 }}>
                  <CartesianGrid stroke="#d7e0ec" strokeDasharray="0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#8a97ab' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 8, fill: '#8a97ab' }} axisLine={false} tickLine={false} width={44} />
                  <Tooltip
                    formatter={(value) => [money(value), 'Sales']}
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e6ecf3' }}
                  />
                  <Line type="monotone" dataKey="sales" stroke="#2f7fe8" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-card bg-panel px-5 py-5">
            <h3 className="text-[14px] font-semibold text-ink">Sold Amount</h3>
            <p className="mt-1 text-[12px] text-ink-soft">Your Sold Amount (Current day)</p>
            <p className="mt-2 text-[24px] font-semibold text-brand-500">{money(sold.today)}</p>
            <p className="mt-2 text-[11.5px] text-ink-soft">Last day: {money(sold.yesterday)}</p>

            <h3 className="mt-6 text-[14px] font-semibold text-ink">Sold Amount</h3>
            <p className="mt-1 text-[12px] text-ink-soft">Your sold amount (current month)</p>
            <p className="mt-2 text-[24px] font-semibold text-brand-500">{money(sold.thisMonth)}</p>
            <p className="mt-2 text-[11.5px] text-ink-soft">Last Month: {money(sold.lastMonth)}</p>
          </div>

          <Card>
            <h3 className="text-[14px] font-semibold text-ink">Orders</h3>
            <p className="text-[11.5px] text-ink-soft">This Month</p>
            <div className="mt-2 divide-y divide-ink-line">
              <OrderStat icon={BoxPlus} label="New Order" value={ordersByStatus.new} />
              <OrderStat icon={BoxX} label="Cancelled" value={ordersByStatus.cancelled} />
              <OrderStat icon={Truck} label="On delivery" value={ordersByStatus.onDelivery} />
              <OrderStat icon={BoxCheck} label="Delivered" value={ordersByStatus.delivered} />
            </div>
          </Card>
        </div>

        {/* ------------------------------------------------- right column */}
        <div className="space-y-4">
          <Card title="Category wise product count" bodyClass="pt-1">
            <ul>
              {categoryCounts.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-[7px] text-[12.5px]">
                  <Link to={`/products?categoryId=${c.id}`} className="text-brand-500 hover:underline">
                    {c.name}
                  </Link>
                  <span className="text-ink-soft">{number(c.count)}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <h3 className="text-[14px] font-semibold text-brand-500">Today Views</h3>
            <p className="mt-2 text-[26px] font-semibold text-brand-500">{number(stats.todayViews)}</p>
          </Card>

          {pkg && (
            <Card title="Purchased Package">
              <div className="flex flex-wrap items-center gap-5">
                <PackageMedal scheme={pkg.colorScheme} />
                <div className="min-w-[170px] flex-1">
                  <p className="text-[12.5px] font-semibold text-brand-500">Current Package:</p>
                  <p className="text-[15px] font-semibold text-ink">{pkg.name}</p>
                  <p className="mt-2 text-[11.5px] text-ink-soft">
                    Product Upload Limit: {number(pkg.uploadLimit)} Times
                  </p>
                  <p className="text-[11.5px] text-ink-soft">
                    Package Expires at: {isoDate(pkg.expiresAt)}
                  </p>
                  <Link to="/packages" className="btn-soft mt-3">
                    Upgrade Package
                  </Link>
                </div>
              </div>
            </Card>
          )}

          {shop.verified && (
            <Card bodyClass="flex justify-center py-8">
              <VerifiedSeal />
            </Card>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <ActionTile title="Money Withdraw" to="/withdraw" icon={Withdraw} />
        <ActionTile title="Add New Product" to="/storehouse" icon={Plus} />
        <ActionTile title="Shop Settings" to="/shop-setting" icon={Settings} cta="Go to setting" />
        <ActionTile title="Payment Settings" to="/shop-setting#payment" icon={Withdraw} cta="Configure Now" />
      </div>

      <TopProducts products={topProducts} />
    </div>
  );
}

/** Rosette that marks the shop's active package tier. */
function PackageMedal({ scheme = 'diamond' }) {
  const palette = {
    silver: ['#c7d2de', '#8fa3b8'],
    platinum: ['#8fd4f7', '#2f8fd0'],
    diamond: ['#7ec8f0', '#1f74b5'],
  }[scheme] || ['#7ec8f0', '#1f74b5'];

  return (
    <svg width="104" height="104" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M38 78 22 112l20-6 10 14 16-34Z" fill={palette[1]} />
      <path d="M82 78 98 112l-20-6-10 14-16-34Z" fill={palette[1]} />
      <circle cx="60" cy="52" r="44" fill={palette[0]} />
      <circle cx="60" cy="52" r="34" fill="#f5a623" />
      <circle cx="60" cy="52" r="27" fill="#fff" fillOpacity=".18" />
      <path
        d="m60 33 6.6 13.4 14.8 2.1-10.7 10.4 2.5 14.7L60 66.7l-13.2 6.9 2.5-14.7-10.7-10.4 14.8-2.1L60 33Z"
        fill="#fff"
      />
    </svg>
  );
}

/** Laurel "VERIFIED" seal shown for verified shops. */
function VerifiedSeal() {
  return (
    <svg width="210" height="76" viewBox="0 0 210 76" aria-label="Verified seller" role="img">
      <path d="M30 14c-14 10-16 34-2 48 6 6 14 9 20 10-10-6-16-18-16-30 0-11 5-21 12-28-5 0-10 0-14 0Z" fill="#c9a227" />
      <path d="M180 14c14 10 16 34 2 48-6 6-14 9-20 10 10-6 16-18 16-30 0-11-5-21-12-28 5 0 10 0 14 0Z" fill="#c9a227" />
      <path d="M105 4 111 15h-12L105 4Z" fill="#c9a227" />
      <rect x="52" y="26" width="106" height="22" fill="#c9a227" />
      <text x="105" y="42" textAnchor="middle" fontFamily="Poppins, sans-serif" fontSize="15" fontWeight="700" fill="#fff" letterSpacing="2">
        VERIFIED
      </text>
      <path d="M52 37 44 30v14l8-7Zm106 0 8-7v14l-8-7Z" fill="#c9a227" />
    </svg>
  );
}
