/* Line icons — clean 1.7px stroke set, Lucide-style. */
const Ic = ({ d, size = 24, sw = 1.7, fill = 'none', children, ...p }) => (
  <svg className="ic" width={size} height={size} viewBox="0 0 24 24" fill={fill}
    stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" {...p}>
    {d ? <path d={d} /> : children}
  </svg>
);

const Icon = {
  home: (p) => <Ic {...p}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" /></Ic>,
  lotus: (p) => <Ic {...p}><path d="M12 21c-4.5 0-8-2.6-8-5.8 0 0 3.2.2 5.4 2M12 21c4.5 0 8-2.6 8-5.8 0 0-3.2.2-5.4 2" /><path d="M12 21c-2.4-1.4-3.6-3.8-3.6-6.2C8.4 11.5 10 9 12 7.2 14 9 15.6 11.5 15.6 14.8c0 2.4-1.2 4.8-3.6 6.2Z" /></Ic>,
  wind: (p) => <Ic {...p}><path d="M3 8h10a2.5 2.5 0 1 0-2.5-2.5" /><path d="M3 12h14a2.5 2.5 0 1 1-2.5 2.5" /><path d="M3 16h7a2 2 0 1 1-2 2" /></Ic>,
  chat: (p) => <Ic {...p}><path d="M21 11.5a8 8 0 0 1-11.5 7.2L4 20l1.3-4.2A8 8 0 1 1 21 11.5Z" /><path d="M9 11h.01M12.5 11h.01M16 11h.01" /></Ic>,
  book: (p) => <Ic {...p}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 0 4 21.5Z" /><path d="M4 5.5A2.5 2.5 0 0 0 6.5 8H20" /></Ic>,
  user: (p) => <Ic {...p}><circle cx="12" cy="8" r="3.4" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></Ic>,
  spark: (p) => <Ic {...p}><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /><circle cx="12" cy="12" r="3" /></Ic>,
  heart: (p) => <Ic {...p}><path d="M12 20s-7-4.4-9.3-8.6C1.1 8.3 2.7 5 6 5c2 0 3.2 1.2 4 2.3C10.8 6.2 12 5 14 5c3.3 0 4.9 3.3 3.3 6.4C19 15.6 12 20 12 20Z" /></Ic>,
  plus: (p) => <Ic {...p}><path d="M12 5v14M5 12h14" /></Ic>,
  send: (p) => <Ic {...p}><path d="M5 12 20 5l-4.5 15-3.5-6.5L5 12Z" /></Ic>,
  back: (p) => <Ic {...p}><path d="M15 5l-7 7 7 7" /></Ic>,
  close: (p) => <Ic {...p}><path d="M6 6l12 12M18 6 6 18" /></Ic>,
  chevR: (p) => <Ic {...p}><path d="M9 5l7 7-7 7" /></Ic>,
  phone: (p) => <Ic {...p}><path d="M5 4h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1Z" /></Ic>,
  bell: (p) => <Ic {...p}><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" /><path d="M10 19a2 2 0 0 0 4 0" /></Ic>,
  moon: (p) => <Ic {...p}><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" /></Ic>,
  sun: (p) => <Ic {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" /></Ic>,
  leaf: (p) => <Ic {...p}><path d="M5 19c0-8 5-13 14-13 0 9-5 14-14 13Z" /><path d="M5 19c3-4 6-6 9-7" /></Ic>,
  anchor: (p) => <Ic {...p}><circle cx="12" cy="5" r="2" /><path d="M12 7v13M5 13a7 7 0 0 0 14 0M5 13H3m16 0h2" /></Ic>,
  download: (p) => <Ic {...p}><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14" /></Ic>,
  trash: (p) => <Ic {...p}><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" /></Ic>,
  shield: (p) => <Ic {...p}><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6Z" /><path d="M9.5 12l1.8 1.8L15 10" /></Ic>,
  chart: (p) => <Ic {...p}><path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-7" /></Ic>,
  flame: (p) => <Ic {...p}><path d="M12 3c1 3-2 4-2 7a2 2 0 1 0 4 0c0-.7-.2-1.3-.5-1.8C15 10 17 12 17 15a5 5 0 0 1-10 0c0-4 5-6 5-12Z" /></Ic>,
  target: (p) => <Ic {...p}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r=".6" fill="currentColor" /></Ic>,
  edit: (p) => <Ic {...p}><path d="M4 20h4L18.5 9.5a2 2 0 0 0-3-3L5 17v3Z" /><path d="M13.5 6.5l3 3" /></Ic>,
  mic: (p) => <Ic {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></Ic>,
};
window.Icon = Icon;
