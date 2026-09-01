import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../lib/auth';
import { money } from '../lib/format';
import { Bell, Globe, Logout, Menu } from '../components/Icons';
import { ProductImage } from '../components/ui';

/** Small US flag, matching the language switcher in the panel header. */
function Flag() {
  return (
    <svg width="22" height="15" viewBox="0 0 22 15" aria-label="English" role="img">
      <rect width="22" height="15" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((y) => (
        <rect key={y} y={y} width="22" height="1.15" fill="#b22234" />
      ))}
      <rect width="9" height="8" fill="#3c3b6e" />
    </svg>
  );
}

export default function Topbar({ onMenu }) {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [openPanel, setOpenPanel] = useState(null); // 'bell' | 'user' | null
  const wrapper = useRef(null);

  useEffect(() => {
    api
      .get('/shop/notifications')
      .then(({ data }) => setNotifications(data.data))
      .catch(() => setNotifications([]));
  }, []);

  // Close whichever dropdown is open when the click lands outside the header.
  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapper.current && !wrapper.current.contains(e.target)) setOpenPanel(null);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const unread = notifications.filter((n) => !n.read).length;

  const markRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await api.post('/shop/notifications/read').catch(() => {});
  };

  return (
    <header
      ref={wrapper}
      className="sticky top-0 z-20 flex h-[52px] items-center gap-3 border-b border-ink-line bg-white px-4"
    >
      <button
        type="button"
        onClick={onMenu}
        className="text-brand-500 lg:hidden"
        aria-label="Toggle menu"
      >
        <Menu size={22} />
      </button>

      <div className="flex-1" />

      <button
        type="button"
        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e9eef5] text-ink-soft transition hover:bg-panel"
        aria-label="Currency"
      >
        <Globe size={15} />
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setOpenPanel((p) => (p === 'bell' ? null : 'bell'));
            if (unread) markRead();
          }}
          className="relative flex items-center text-brand-500"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        >
          <Bell size={19} />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-danger px-[3px] text-[9px] font-semibold text-white">
              {unread}
            </span>
          )}
        </button>

        {openPanel === 'bell' && (
          <div className="absolute right-0 top-9 w-[300px] rounded-card bg-white p-2 shadow-pop">
            <p className="px-3 py-2 text-[12px] font-semibold text-ink">Notifications</p>
            {notifications.length === 0 ? (
              <p className="px-3 pb-3 text-[12px] text-ink-mute">You have no notifications.</p>
            ) : (
              <ul className="max-h-[300px] overflow-y-auto">
                {notifications.map((n) => (
                  <li key={n.id} className="rounded px-3 py-2 hover:bg-canvas">
                    <p className="text-[12.5px] font-medium text-ink">{n.title}</p>
                    {n.body && <p className="mt-0.5 text-[11.5px] text-ink-mute">{n.body}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <span className="whitespace-nowrap text-[10.5px] sm:text-[12px]">
        <span className="text-brand-500">Guarantee Money：</span>
        <span className="text-ink-soft">{money(user?.shop?.guaranteeMoney ?? 0)}</span>
      </span>

      <button type="button" aria-label="Language">
        <Flag />
      </button>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenPanel((p) => (p === 'user' ? null : 'user'))}
          className="flex items-center gap-2"
        >
          <ProductImage
            src={user?.shop?.logo}
            alt={user?.shop?.name || 'Shop'}
            className="h-8 w-8 rounded-full border border-ink-line"
          />
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-[12px] font-medium text-ink">{user?.shop?.name}</span>
            <span className="block text-[10.5px] text-ink-mute">seller</span>
          </span>
        </button>

        {openPanel === 'user' && (
          <div className="absolute right-0 top-11 w-[190px] rounded-card bg-white p-1.5 shadow-pop">
            <Link
              to="/shop-setting"
              onClick={() => setOpenPanel(null)}
              className="block rounded px-3 py-2 text-[12.5px] text-ink-soft hover:bg-canvas"
            >
              Shop Setting
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-[12.5px] text-danger hover:bg-canvas"
            >
              <Logout size={15} /> Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
