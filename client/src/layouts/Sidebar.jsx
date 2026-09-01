import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import menu from './menu';
import { Chevron } from '../components/Icons';
import { useAuth } from '../lib/auth';

/** True when any child route of a group is the active URL. */
const groupIsActive = (item, pathname) =>
  Boolean(item.children?.some((c) => pathname === c.to || pathname.startsWith(`${c.to}/`)));

export default function Sidebar({ open, onClose, badges = {} }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [expanded, setExpanded] = useState(() => new Set());

  // Keep the group holding the current route open after a reload or deep link.
  useEffect(() => {
    const active = menu.find((item) => groupIsActive(item, pathname));
    if (active) setExpanded((prev) => new Set(prev).add(active.label));
  }, [pathname]);

  const toggle = (label) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });

  const rowBase =
    'flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[13px] transition';
  const idle = 'text-ink-soft hover:bg-canvas';
  const active = 'bg-brand-500 text-white shadow-sm';

  return (
    <>
      {/* Dimmed backdrop while the drawer is open on small screens. */}
      <div
        className={`fixed inset-0 z-30 bg-ink/40 transition-opacity lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`side-scroll fixed inset-y-0 left-0 z-40 w-[258px] overflow-y-auto border-r
                    border-ink-line bg-white transition-transform duration-200
                    ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className="px-5 py-6 text-center">
          <p className="truncate text-[15px] font-semibold text-brand-500">
            {user?.name || 'Seller'}
          </p>
          <p className="mt-0.5 truncate text-[11.5px] text-ink-mute">{user?.email}</p>
        </div>

        <nav className="space-y-1 px-3 pb-8">
          {menu.map((item) => {
            const Icon = item.icon;
            const count = item.badge ? badges[item.badge] : null;

            if (item.children) {
              const isOpen = expanded.has(item.label);
              const isActive = groupIsActive(item, pathname);
              return (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => toggle(item.label)}
                    aria-expanded={isOpen}
                    className={`${rowBase} ${isActive || isOpen ? active : idle}`}
                  >
                    <Icon size={17} />
                    <span className="flex-1 text-left">{item.label}</span>
                    <Chevron size={14} dir={isOpen ? 'down' : 'left'} />
                  </button>

                  {isOpen && (
                    <div className="mt-1 space-y-1 pb-1">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          onClick={onClose}
                          className={({ isActive: on }) =>
                            `flex items-center gap-2 rounded-md py-2 pl-11 pr-3 text-[12.5px] transition ${
                              on ? 'text-brand-600 font-medium' : 'text-ink-soft hover:text-brand-500'
                            }`
                          }
                        >
                          <span className="h-1.5 w-1.5 rounded-full border border-current" />
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive: on }) => `${rowBase} ${on ? active : idle}`}
              >
                <Icon size={17} />
                <span className="flex-1">{item.label}</span>
                {count != null && (
                  <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white">
                    {count}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
