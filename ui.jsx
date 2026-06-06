/* Shared UI primitives, store hook, and app constants */
const { useState, useEffect, useRef, useCallback, useMemo } = React;

/* ---- store hook (subscribe to SerenoStore) ---- */
function useSereno() {
  const [state, setState] = useState(window.SerenoStore.get());
  useEffect(() => window.SerenoStore.subscribe(setState), []);
  return [state, window.SerenoStore];
}

/* ---- a ticking clock for greetings / live time ---- */
function useClock(intervalMs = 30000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/* ---- constants ---- */
const MOODS = [
  { score: 5, label: 'Great',   color: '#7FB89E', face: 'glad' },
  { score: 4, label: 'Good',    color: '#9CC4B7', face: 'good' },
  { score: 3, label: 'Okay',    color: '#DAB76C', face: 'flat' },
  { score: 2, label: 'Low',     color: '#E9AE90', face: 'low' },
  { score: 1, label: 'Struggling', color: '#D98A6B', face: 'sad' },
];

const TRIGGERS = [
  'Exam pressure', 'Syllabus left', 'Mock score', 'Comparison',
  'Parents', 'Sleep', 'No breaks', 'Self-doubt', 'Phone/Social',
  'Health', 'Future worry', 'Loneliness'
];

const EXAMS = ['NEET', 'JEE', 'CUET', 'CAT', 'GATE', 'UPSC', 'Board Exams', 'Other'];

const AFFIRMATIONS = [
  'You are more than a rank.',
  'A calm mind solves faster than a racing one.',
  'Rest is part of the work, not a break from it.',
  'One question at a time. One breath at a time.',
  'Your worth was never on the answer sheet.',
  'Progress is quiet. Trust that it is happening.',
  'You have survived every hard day so far.',
  'Falling behind today is not falling behind forever.',
];

const HELPLINES = {
  IN: [
    { name: 'Tele-MANAS (Govt. of India)', phone: '14416', note: '24×7 mental health support' },
    { name: 'KIRAN Mental Health', phone: '1800-599-0019', note: 'Toll-free, 13 languages' },
    { name: 'Vandrevala Foundation', phone: '9999-666-555', note: '24×7 counselling' },
    { name: 'iCall (TISS)', phone: '9152-987-821', note: 'Mon–Sat, 8am–10pm' },
  ]
};

/* ---- Logo ---- */
function Logo({ size = 34, withWord = false, word = 'Sereno' }) {
  return (
    <div className="row" style={{ gap: 9, alignItems: 'center' }}>
      <img src="assets/sereno-mark.png" className="logo-mark" width={size} alt="Sereno"
        style={{ height: 'auto' }} />
      {withWord && <span className="wordmark" style={{ fontSize: size * .62 }}>{word}</span>}
    </div>
  );
}

/* ---- Status bar (faux iOS) ---- */
function StatusBar() {
  const now = useClock(20000);
  const t = new Date(now).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, '');
  return (
    <div className="statusbar">
      <span>{t}</span>
      <div className="sb-icons">
        <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="7" width="3" height="5" rx="1"/><rect x="4.5" y="4.5" width="3" height="7.5" rx="1"/><rect x="9" y="2" width="3" height="10" rx="1"/><rect x="13.5" y="0" width="3" height="12" rx="1" opacity=".4"/></svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.7c2 0 3.8.8 5.1 2l1.1-1.2A9 9 0 0 0 8 .8 9 9 0 0 0 1.8 3.5l1.1 1.2A7.3 7.3 0 0 1 8 2.7Z"/><path d="M8 6.1c1 0 2 .4 2.7 1.1l1.1-1.2A6 6 0 0 0 8 4.2a6 6 0 0 0-3.8 1.8l1.1 1.2A3.8 3.8 0 0 1 8 6.1Z"/><circle cx="8" cy="9.6" r="1.6"/></svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x="1" y="1.5" width="20" height="9" rx="2.5" stroke="currentColor" strokeOpacity=".4"/><rect x="2.6" y="3" width="15" height="6" rx="1.4" fill="currentColor"/><rect x="22.5" y="4.3" width="1.6" height="3.4" rx=".8" fill="currentColor" fillOpacity=".5"/></svg>
      </div>
    </div>
  );
}

/* ---- Bottom sheet ---- */
function Sheet({ open, onClose, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="scrim" onClick={onClose}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <div className="grabber" />
        {children}
      </div>
    </div>
  );
}

/* ---- Mood face (tiny svg) ---- */
function MoodFace({ score, size = 30, color = 'currentColor' }) {
  const mouths = {
    5: 'M8 14c1.5 2.6 6.5 2.6 8 0', 4: 'M8.5 14c1.3 1.8 5.7 1.8 7 0',
    3: 'M8.5 14.5h7', 2: 'M8.5 15c1.3-1.4 5.7-1.4 7 0', 1: 'M8 15.5c1.5-2.4 6.5-2.4 8 0'
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="1.8" strokeLinecap="round">
      <circle cx="9" cy="10" r=".4" fill={color} stroke="none" />
      <circle cx="15" cy="10" r=".4" fill={color} stroke="none" />
      <circle cx="9" cy="10" r="1.1" />
      <circle cx="15" cy="10" r="1.1" />
      <path d={mouths[score] || mouths[3]} />
    </svg>
  );
}

/* small util */
function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 5) return 'Still up';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Winding down';
}
function relTime(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  const d = Math.floor(s / 86400);
  if (d === 1) return 'yesterday';
  if (d < 7) return d + 'd ago';
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

Object.assign(window, {
  useSereno, useClock, MOODS, TRIGGERS, EXAMS, AFFIRMATIONS, HELPLINES,
  Logo, StatusBar, Sheet, MoodFace, greeting, relTime
});
