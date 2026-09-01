import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import api from '../lib/api';

/** Floating support bubble pinned to the bottom-right of every screen. */
function SupportBubble() {
  return (
    <a
      href="/tickets"
      className="fixed bottom-5 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white shadow-pop transition hover:bg-brand-600"
      aria-label="Support"
    >
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 4V6Z" />
      </svg>
    </a>
  );
}

export default function SellerLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [badges, setBadges] = useState({});
  const { pathname } = useLocation();

  // Sidebar order badge: how many orders still need the seller's attention.
  useEffect(() => {
    api
      .get('/orders', { params: { deliveryStatus: 'PENDING', perPage: 1 } })
      .then(({ data }) => setBadges({ newOrders: data.meta.total }))
      .catch(() => setBadges({ newOrders: 0 }));
  }, [pathname]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} badges={badges} />

      <div className="lg:pl-[258px]">
        <Topbar onMenu={() => setMenuOpen((v) => !v)} />
        <main className="mx-auto max-w-[1180px] px-3 py-4 sm:px-4">
          <Outlet />
        </main>
        <footer className="pb-6 text-center text-[11.5px] text-ink-mute">© Esellerstore</footer>
      </div>

      <SupportBubble />
    </div>
  );
}
