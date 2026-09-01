/**
 * Inline stroke icons. Keeping them local avoids an icon dependency and lets every
 * glyph inherit `currentColor` from its row in the sidebar or a card header.
 */
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function Svg({ size = 18, children, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...rest}>
      {children}
    </svg>
  );
}

export const Menu = (p) => (
  <Svg {...p}><path d="M4 7h16M4 12h16M4 17h10" /></Svg>
);
export const Bell = (p) => (
  <Svg {...p}><path d="M18 15V10a6 6 0 1 0-12 0v5l-1.5 3h15L18 15Z" /><path d="M10 21h4" /></Svg>
);
export const Globe = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="8" /><path d="M4 12h16M12 4c2.5 2.5 2.5 13 0 16-2.5-3-2.5-13.5 0-16Z" /></Svg>
);
export const Home = (p) => (
  <Svg {...p}><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8Z" /></Svg>
);
export const Bag = (p) => (
  <Svg {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></Svg>
);
export const Warehouse = (p) => (
  <Svg {...p}><path d="M3 10 12 5l9 5v10H3V10Z" /><path d="M8 20v-6h8v6" /></Svg>
);
export const Orders = (p) => (
  <Svg {...p}><path d="M6 3h9l4 4v14H6V3Z" /><path d="M15 3v4h4M9 12h7M9 16h5" /></Svg>
);
export const Tag = (p) => (
  <Svg {...p}><path d="M3 12 12 3h8v8l-9 9-8-8Z" /><circle cx="16" cy="8" r="1.4" /></Svg>
);
export const Traffic = (p) => (
  <Svg {...p}><rect x="4" y="13" width="4" height="7" rx="1" /><rect x="10" y="9" width="4" height="11" rx="1" /><rect x="16" y="5" width="4" height="15" rx="1" /></Svg>
);
export const Affiliate = (p) => (
  <Svg {...p}><circle cx="12" cy="6" r="2.5" /><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M12 8.5v3m0 0-4.5 4M12 11.5l4.5 4" /></Svg>
);
export const Withdraw = (p) => (
  <Svg {...p}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M12 9v6m0 0-2.5-2.5M12 15l2.5-2.5" /></Svg>
);
export const Chat = (p) => (
  <Svg {...p}><path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 4V6Z" /></Svg>
);
export const Settings = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10 1.4 1.4m0-12.8-1.4 1.4m-10 10-1.4 1.4" /></Svg>
);
export const Refund = (p) => (
  <Svg {...p}><path d="M4 9h11a5 5 0 0 1 0 10H9" /><path d="M8 5 4 9l4 4" /></Svg>
);
export const Layers = (p) => (
  <Svg {...p}><path d="m12 4 8 4-8 4-8-4 8-4Z" /><path d="m4 12 8 4 8-4M4 16l8 4 8-4" /></Svg>
);
export const Search = (p) => (
  <Svg {...p}><circle cx="11" cy="11" r="6" /><path d="m20 20-3.5-3.5" /></Svg>
);
export const Ticket = (p) => (
  <Svg {...p}><path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z" /></Svg>
);
export const Files = (p) => (
  <Svg {...p}><path d="M6 3h8l5 5v13H6V3Z" /><path d="M14 3v5h5" /></Svg>
);
export const Lock = (p) => (
  <Svg {...p}><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></Svg>
);
export const Chevron = ({ dir = 'down', ...p }) => {
  const rotate = { down: 0, up: 180, left: 90, right: -90 }[dir] ?? 0;
  return (
    <Svg {...p} style={{ transform: `rotate(${rotate}deg)`, transition: 'transform .18s' }}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  );
};
export const Eye = (p) => (
  <Svg {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.6" /></Svg>
);
export const Plus = (p) => (
  <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
);
export const Minus = (p) => (
  <Svg {...p}><path d="M5 12h14" /></Svg>
);
export const Upload = (p) => (
  <Svg {...p}><path d="M12 19V6m0 0-5 5m5-5 5 5" /></Svg>
);
export const TrendUp = (p) => (
  <Svg {...p}><path d="m3 17 5.5-5.5 3.5 3.5L21 6" /><path d="M15 6h6v6" /></Svg>
);
export const Cube = (p) => (
  <Svg {...p}><path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z" /><path d="m4 7 8 4 8-4M12 11v10" /></Svg>
);
export const Truck = (p) => (
  <Svg {...p}><path d="M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6Z" /><circle cx="7" cy="18" r="1.8" /><circle cx="17" cy="18" r="1.8" /></Svg>
);
export const BoxCheck = (p) => (
  <Svg {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="m8.5 12.5 2.5 2.5 4.5-4.5" /></Svg>
);
export const BoxPlus = (p) => (
  <Svg {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M12 9v6m-3-3h6" /></Svg>
);
export const BoxX = (p) => (
  <Svg {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="m9.5 9.5 5 5m0-5-5 5" /></Svg>
);
export const Sad = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M8.5 15.5a5 5 0 0 1 7 0M9 9.5h.01M15 9.5h.01" /></Svg>
);
export const Logout = (p) => (
  <Svg {...p}><path d="M14 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2" /><path d="M10 12h11m0 0-3-3m3 3-3 3" /></Svg>
);
export const Check = (p) => (
  <Svg {...p}><path d="m5 12.5 4.5 4.5L19 7" /></Svg>
);
export const Star = ({ size = 18, filled = true, half = false, ...rest }) => {
  const id = `half-${Math.random().toString(36).slice(2)}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
      {half && (
        <defs>
          <linearGradient id={id}>
            <stop offset="50%" stopColor="#f5a623" />
            <stop offset="50%" stopColor="#dfe4ec" />
          </linearGradient>
        </defs>
      )}
      <path
        d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9L12 3.6Z"
        fill={half ? `url(#${id})` : filled ? '#f5a623' : '#dfe4ec'}
      />
    </svg>
  );
};
