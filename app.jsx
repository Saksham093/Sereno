/* App root — auth gate → onboarding gate → tabbed app.
   Route persists across refresh. Hydrates from backend on load. */
function App() {
  const [state] = useSereno();
  const [authed, setAuthed] = useState(window.SerenoApi.isAuthed());
  const [booting, setBooting] = useState(window.SerenoApi.isAuthed());

  useEffect(() => {
    let alive = true;
    if (window.SerenoApi.isAuthed()) {
      window.SerenoSync.hydrate()
        .then(() => { if (alive) { setAuthed(true); setBooting(false); } })
        .catch(() => { if (alive) { setAuthed(false); setBooting(false); } });
    }
    return () => { alive = false; };
  }, []);

  const onboarded = state.profile.onboarded;

  const saved = window.SerenoStore.getRoute();
  const [route, setRoute] = useState(saved || { tab: 'home', sub: null });
  useEffect(() => { window.SerenoStore.setRoute(route); }, [route]);

  const go = useCallback((tab, sub = null) => {
    setRoute({ tab, sub });
    requestAnimationFrame(() => {
      const v = document.querySelector('.view');
      if (v) v.scrollTop = 0;
    });
  }, []);
  const setSub = useCallback((sub) => setRoute((r) => ({ ...r, sub })), []);

  if (booting) {
    return (
      <div className="shell">
        <StatusBar />
        <div className="view center" style={{ display: 'grid', placeItems: 'center' }}>
          <BreathingLotus size={120} />
        </div>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="shell">
        <StatusBar />
        <Auth onAuthed={() => setAuthed(true)} />
      </div>
    );
  }

  if (!onboarded) {
    return (
      <div className="shell">
        <StatusBar />
        <Onboarding />
      </div>
    );
  }

  const TABS = [
    { id: 'home', icon: 'home', label: 'Home' },
    { id: 'calm', icon: 'wind', label: 'Calm' },
    { id: 'companion', icon: 'chat', label: 'Sereno', center: true },
    { id: 'journal', icon: 'book', label: 'Journal' },
    { id: 'me', icon: 'user', label: 'Me' },
  ];

  return (
    <div className="shell">
      <StatusBar />

      <aside className="rail">
        <div className="rail-brand"><Logo size={30} withWord /></div>
        <nav className="rail-nav">
          {TABS.map((t) => {
            const I = Icon[t.icon];
            return (
              <button key={t.id} className="rail-btn" data-active={route.tab === t.id} onClick={() => go(t.id)}>
                <I size={22} /><span>{t.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div key={route.tab} className="grow stage" style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {route.tab === 'home' && <Home go={go} />}
        {route.tab === 'calm' && <Calm sub={route.sub} setSub={setSub} go={go} />}
        {route.tab === 'companion' && <Companion go={go} />}
        {route.tab === 'journal' && <Journal go={go} />}
        {route.tab === 'me' && <MeScreen sub={route.sub} setSub={setSub} go={go} />}
      </div>

      <nav className="nav">
        <div className="nav-inner">
          {TABS.map((t) => {
            const active = route.tab === t.id;
            const I = Icon[t.icon];
            if (t.center) {
              return (
                <button key={t.id} className="nav-btn" data-active={active} onClick={() => go(t.id)} style={{ flex: '0 0 auto' }}>
                  <span style={{
                    width: 52, height: 52, borderRadius: '50%', marginTop: -22,
                    background: active ? 'linear-gradient(150deg,#9CC4B7,#2E6E78)' : 'var(--ink)',
                    color: '#fff', display: 'grid', placeItems: 'center',
                    boxShadow: '0 10px 22px rgba(46,110,120,.4)', border: '3px solid var(--sand-0)',
                    transition: 'background .25s',
                  }}>
                    <I size={24} />
                  </span>
                  <span style={{ marginTop: 3 }}>{t.label}</span>
                </button>
              );
            }
            return (
              <button key={t.id} className="nav-btn" data-active={active} onClick={() => go(t.id)}>
                <I size={23} /><span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
