/* Calm — relaxation activities + interactive players */
const ACTIVITIES = [
  { id: 'breathe', icon: 'wind', title: '4–7–8 Calming Breath', sub: 'Slow the racing mind', time: '3 min', grad: 'linear-gradient(150deg,#9CC4B7,#2E6E78)', tag: 'Breathwork' },
  { id: 'ground', icon: 'anchor', title: '5-4-3-2-1 Grounding', sub: 'Come back to right now', time: '4 min', grad: 'linear-gradient(150deg,#B7A6CC,#7C6BA0)', tag: 'Anxiety' },
  { id: 'meditate', icon: 'leaf', title: 'Exam-Day Calm', sub: 'Steady your nerves', time: '6 min', grad: 'linear-gradient(150deg,#E9AE90,#D98A6B)', tag: 'Meditation' },
  { id: 'focus', icon: 'target', title: 'Focus Reset', sub: 'Clear the mental clutter', time: '2 min', grad: 'linear-gradient(150deg,#DAB76C,#C99B4A)', tag: 'Concentration' },
];

function Calm({ sub, setSub, go }) {
  if (sub === 'breathe') return <BreathPlayer onExit={() => setSub(null)} />;
  if (sub === 'ground') return <GroundPlayer onExit={() => setSub(null)} />;
  if (sub === 'meditate') return <MeditatePlayer activity={ACTIVITIES[2]} onExit={() => setSub(null)} />;
  if (sub === 'focus') return <MeditatePlayer activity={ACTIVITIES[3]} onExit={() => setSub(null)} />;
  if (sub === 'companion') { go('companion'); return null; }

  return (
    <div className="view">
      <div className="scene scene--calm" />
      <div className="view-pad" style={{ paddingTop: 10 }}>
        <div className="rise" style={{ marginBottom: 6 }}>
          <span className="kicker">Calm space</span>
          <h1 className="display" style={{ fontSize: 32, marginTop: 8 }}>A few quiet minutes,<br />whenever you need them.</h1>
        </div>
        <p className="lead rise d1" style={{ marginBottom: 24 }}>Short, science-backed resets for stress, panic before a paper, or a mind that won’t switch off.</p>

        <div className="col gap-l">
          {ACTIVITIES.map((a, i) => (
            <button key={a.id} className={`card tap full rise d${i + 1}`} onClick={() => setSub(a.id)}
              style={{ overflow: 'hidden', display: 'flex', alignItems: 'stretch', textAlign: 'left' }}>
              <div style={{ width: 96, background: a.grad, display: 'grid', placeItems: 'center', color: '#fff', flexShrink: 0 }}>
                {React.createElement(Icon[a.icon], { size: 30 })}
              </div>
              <div className="pad col" style={{ gap: 3, justifyContent: 'center', flex: 1 }}>
                <span className="muted" style={{ fontSize: 12 }}>{a.tag} · {a.time}</span>
                <span className="display" style={{ fontSize: 20 }}>{a.title}</span>
                <span className="muted" style={{ fontSize: 13.5 }}>{a.sub}</span>
              </div>
              <div className="row center" style={{ paddingRight: 16, color: 'var(--teal)' }}>
                <span style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--sand-1)', display: 'grid', placeItems: 'center' }}>
                  <Icon.chevR size={18} />
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="glass pad-l rise d5" style={{ marginTop: 22, textAlign: 'center' }}>
          <Icon.spark size={22} />
          <p className="lead" style={{ fontSize: 16.5, marginTop: 8 }}>
            Even one slow breath tells your nervous system: <span className="serif-it">you are safe right now.</span>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Breathing player ---------------- */
function BreathPlayer({ onExit }) {
  const PHASES = [
    { label: 'Breathe in', dur: 4, scale: 1, color: 'var(--sage)' },
    { label: 'Hold', dur: 7, scale: 1, color: 'var(--teal)' },
    { label: 'Breathe out', dur: 8, scale: .55, color: 'var(--lav)' },
  ];
  const TOTAL_CYCLES = 4;
  const [running, setRunning] = useState(true);
  const [phase, setPhase] = useState(0);
  const [cycle, setCycle] = useState(1);
  const [count, setCount] = useState(4);
  const tick = useRef();

  useEffect(() => {
    if (!running) return;
    setCount(PHASES[phase].dur);
    let remaining = PHASES[phase].dur;
    tick.current = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(tick.current);
        const nextPhase = (phase + 1) % PHASES.length;
        if (nextPhase === 0) {
          if (cycle >= TOTAL_CYCLES) { setRunning(false); setPhase(3); return; }
          setCycle(c => c + 1);
        }
        setPhase(nextPhase);
      } else setCount(remaining);
    }, 1000);
    return () => clearInterval(tick.current);
  }, [phase, running]);

  const done = phase === 3;
  const cur = PHASES[phase] || PHASES[0];
  const scale = done ? .8 : (phase === 0 ? 1.15 : phase === 1 ? 1.15 : .55);

  return (
    <PlayerShell onExit={onExit} title="4–7–8 Breath" scene="scene--calm">
      <div className="col center" style={{ flex: 1, gap: 30, textAlign: 'center' }}>
        {!done ? (
          <>
            <div className="col center" style={{ gap: 6 }}>
              <span className="kicker">Cycle {cycle} of {TOTAL_CYCLES}</span>
            </div>
            <div style={{ position: 'relative', width: 260, height: 260, display: 'grid', placeItems: 'center' }}>
              {[0, 1, 2].map(r => (
                <div key={r} style={{
                  position: 'absolute', width: 240 - r * 0, height: 240, borderRadius: '50%',
                  border: '1px solid rgba(46,110,120,.18)', transition: `transform ${cur.dur}s ease-in-out`,
                  transform: `scale(${scale - r * .14})`
                }} />
              ))}
              <div style={{
                width: 200, height: 200, borderRadius: '50%',
                background: `radial-gradient(circle at 35% 30%, ${'rgba(255,255,255,.7)'}, transparent 60%), ${cur.color}`,
                transition: `transform ${cur.dur}s ease-in-out, background 1s ease`,
                transform: `scale(${scale})`, boxShadow: '0 20px 60px rgba(46,110,120,.3)',
                display: 'grid', placeItems: 'center', color: '#fff'
              }}>
                <div className="col center">
                  <span style={{ fontFamily: 'var(--serif)', fontSize: 30 }}>{cur.label}</span>
                  <span style={{ fontSize: 52, fontWeight: 300, fontVariantNumeric: 'tabular-nums' }}>{count}</span>
                </div>
              </div>
            </div>
            <p className="muted" style={{ maxWidth: 280, fontSize: 15 }}>
              Follow the circle. In through your nose, out slowly through your mouth.
            </p>
            <button className="btn btn-ghost" onClick={() => setRunning(r => !r)} style={{ minWidth: 140 }}>
              {running ? 'Pause' : 'Resume'}
            </button>
          </>
        ) : (
          <div className="rise col center" style={{ gap: 18 }}>
            <BreathingLotus size={130} />
            <h2 className="display" style={{ fontSize: 30 }}>Notice the difference.</h2>
            <p className="lead" style={{ maxWidth: 300 }}>Your heart rate has settled a little. Carry this slower rhythm with you into the next thing.</p>
            <button className="btn btn-teal btn-lg" onClick={onExit} style={{ minWidth: 180 }}>I feel calmer</button>
            <button className="btn btn-ghost" onClick={() => { setCycle(1); setPhase(0); setRunning(true); }}>Go again</button>
          </div>
        )}
      </div>
    </PlayerShell>
  );
}

/* ---------------- Grounding 5-4-3-2-1 ---------------- */
function GroundPlayer({ onExit }) {
  const STEPS = [
    { n: 5, sense: 'see', verb: 'you can see', color: 'var(--sage)', icon: 'sun' },
    { n: 4, sense: 'feel', verb: 'you can touch or feel', color: 'var(--teal)', icon: 'leaf' },
    { n: 3, sense: 'hear', verb: 'you can hear', color: 'var(--lav)', icon: 'wind' },
    { n: 2, sense: 'smell', verb: 'you can smell', color: 'var(--peach)', icon: 'spark' },
    { n: 1, sense: 'taste', verb: 'you can taste', color: 'var(--gold)', icon: 'heart' },
  ];
  const [i, setI] = useState(-1);
  if (i === -1) {
    return (
      <PlayerShell onExit={onExit} title="Grounding" scene="scene--calm">
        <div className="col center" style={{ flex: 1, gap: 22, textAlign: 'center' }}>
          <span style={{ color: 'var(--lav)' }}><Icon.anchor size={64} /></span>
          <h2 className="display" style={{ fontSize: 30, maxWidth: 320 }}>When the mind spirals,<br />come back to your senses.</h2>
          <p className="lead" style={{ maxWidth: 300 }}>We’ll move through five senses together. There are no wrong answers — just notice, slowly.</p>
          <button className="btn btn-teal btn-lg" onClick={() => setI(0)} style={{ minWidth: 180 }}>Begin grounding</button>
        </div>
      </PlayerShell>
    );
  }
  if (i >= STEPS.length) {
    return (
      <PlayerShell onExit={onExit} title="Grounding" scene="scene--calm">
        <div className="col center rise" style={{ flex: 1, gap: 18, textAlign: 'center' }}>
          <BreathingLotus size={120} />
          <h2 className="display" style={{ fontSize: 30 }}>You’re here. You’re present.</h2>
          <p className="lead" style={{ maxWidth: 300 }}>Notice that the spiral has loosened, even a little. That space is yours to keep.</p>
          <button className="btn btn-teal btn-lg" onClick={onExit} style={{ minWidth: 180 }}>Done</button>
          <button className="btn btn-ghost" onClick={() => setI(0)}>Once more</button>
        </div>
      </PlayerShell>
    );
  }
  const s = STEPS[i];
  return (
    <PlayerShell onExit={onExit} title="Grounding" scene="scene--calm">
      <div className="col center" style={{ flex: 1, gap: 26, textAlign: 'center' }} key={i}>
        <div className="dots">{STEPS.map((_, k) => <i key={k} data-on={k <= i} />)}</div>
        <div className="rise" style={{
          width: 150, height: 150, borderRadius: '50%', display: 'grid', placeItems: 'center',
          background: s.color + '2e', color: 'var(--ink)'
        }}>
          <span style={{ fontFamily: 'var(--serif)', fontSize: 76, color: s.color, fontWeight: 500 }}>{s.n}</span>
        </div>
        <div className="rise d1">
          <h2 className="display" style={{ fontSize: 30 }}>Name {s.n} thing{s.n > 1 ? 's' : ''}</h2>
          <p className="lead" style={{ fontSize: 20, marginTop: 4 }}>{s.verb}</p>
        </div>
        <p className="muted rise d2" style={{ maxWidth: 280 }}>Take your time. Say them in your head, or out loud.</p>
        <button className="btn btn-primary btn-lg rise d3" onClick={() => setI(i + 1)} style={{ minWidth: 180 }}>
          {i < STEPS.length - 1 ? 'Next sense' : 'Finish'} <Icon.chevR size={18} />
        </button>
      </div>
    </PlayerShell>
  );
}

/* ---------------- Meditation / focus timer ---------------- */
function MeditatePlayer({ activity, onExit }) {
  const DURS = activity.id === 'focus' ? [1, 2, 5] : [3, 6, 10];
  const [mins, setMins] = useState(DURS[1]);
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(mins * 60);
  const [running, setRunning] = useState(true);

  useEffect(() => { if (!started) setLeft(mins * 60); }, [mins, started]);
  useEffect(() => {
    if (!started || !running) return;
    const id = setInterval(() => setLeft(l => {
      if (l <= 1) { clearInterval(id); setRunning(false); return 0; }
      return l - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [started, running]);

  const total = mins * 60;
  const pct = started ? 1 - left / total : 0;
  const mm = String(Math.floor(left / 60)).padStart(1, '0');
  const ss = String(left % 60).padStart(2, '0');
  const done = started && left === 0;

  const SCRIPT = activity.id === 'focus'
    ? ['Sit tall. Let your shoulders drop away from your ears.', 'Picture the next task as a single, small step — nothing beyond it.', 'When a worry arrives, label it “thinking,” and return to your breath.', 'You don’t need to focus on everything. Only this. Only now.']
    : ['Let the chair or floor hold your full weight.', 'Breathe in for four… and out for six. Slower than usual.', 'The exam is one moment in a long life. You are allowed to be calm before it.', 'Whatever the result, the person breathing right now is already enough.'];
  const [line, setLine] = useState(0);
  useEffect(() => {
    if (!started || done) return;
    const id = setInterval(() => setLine(l => (l + 1) % SCRIPT.length), 9000);
    return () => clearInterval(id);
  }, [started, done]);

  if (!started) {
    return (
      <PlayerShell onExit={onExit} title={activity.title} scene="scene--calm">
        <div className="col center" style={{ flex: 1, gap: 24, textAlign: 'center' }}>
          <div style={{ width: 130, height: 130, borderRadius: '50%', background: activity.grad, display: 'grid', placeItems: 'center', color: '#fff', boxShadow: 'var(--shadow-2)' }}>
            {React.createElement(Icon[activity.icon], { size: 48 })}
          </div>
          <h2 className="display" style={{ fontSize: 30, maxWidth: 300 }}>{activity.title}</h2>
          <p className="lead" style={{ maxWidth: 300 }}>{activity.sub}. Find a position where you won’t need to move for a few minutes.</p>
          <div className="col" style={{ gap: 10, width: '100%', maxWidth: 280 }}>
            <span className="kicker">Choose a length</span>
            <div className="seg">
              {DURS.map(d => <button key={d} aria-pressed={mins === d} onClick={() => setMins(d)}>{d} min</button>)}
            </div>
          </div>
          <button className="btn btn-teal btn-lg" onClick={() => { setLeft(mins * 60); setStarted(true); setRunning(true); }} style={{ minWidth: 180 }}>Begin</button>
        </div>
      </PlayerShell>
    );
  }

  return (
    <PlayerShell onExit={onExit} title={activity.title} scene="scene--calm">
      <div className="col center" style={{ flex: 1, gap: 28, textAlign: 'center' }}>
        {!done ? (
          <>
            <div style={{ position: 'relative', width: 240, height: 240 }}>
              <svg width="240" height="240" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="120" cy="120" r="108" fill="none" stroke="rgba(46,110,120,.12)" strokeWidth="6" />
                <circle cx="120" cy="120" r="108" fill="none" stroke="var(--teal)" strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 108} strokeDashoffset={2 * Math.PI * 108 * (1 - pct)}
                  style={{ transition: 'stroke-dashoffset 1s linear' }} />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                <BreathingLotus size={150} running={running} />
              </div>
            </div>
            <span style={{ fontSize: 44, fontWeight: 300, fontVariantNumeric: 'tabular-nums', letterSpacing: '.02em' }}>{mm}:{ss}</span>
            <p className="lead" key={line} style={{ maxWidth: 310, minHeight: 56, fontStyle: 'italic', animation: 'fadein 1s ease' }}>{SCRIPT[line]}</p>
            <button className="btn btn-ghost" onClick={() => setRunning(r => !r)} style={{ minWidth: 140 }}>{running ? 'Pause' : 'Resume'}</button>
          </>
        ) : (
          <div className="rise col center" style={{ gap: 18 }}>
            <BreathingLotus size={130} />
            <h2 className="display" style={{ fontSize: 30 }}>Gently, come back.</h2>
            <p className="lead" style={{ maxWidth: 300 }}>Wiggle your fingers, open your eyes. You gave yourself {mins} minutes of peace — that matters.</p>
            <button className="btn btn-teal btn-lg" onClick={onExit} style={{ minWidth: 180 }}>Return</button>
          </div>
        )}
      </div>
    </PlayerShell>
  );
}

/* shared full-screen player chrome */
function PlayerShell({ onExit, title, scene, children }) {
  return (
    <div className="view">
      <div className={`scene ${scene}`} />
      <div className="view-pad" style={{ paddingTop: 8, minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
        <div className="row between" style={{ padding: '4px 0 10px' }}>
          <button className="chip" onClick={onExit} style={{ padding: 10, width: 42, justifyContent: 'center' }}><Icon.close size={18} /></button>
          <span style={{ fontWeight: 600, fontSize: 14.5, color: 'var(--ink-soft)' }}>{title}</span>
          <div style={{ width: 42 }} />
        </div>
        {children}
      </div>
    </div>
  );
}

Object.assign(window, { Calm, BreathPlayer, GroundPlayer, MeditatePlayer, PlayerShell, ACTIVITIES });
