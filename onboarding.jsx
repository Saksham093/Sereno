/* Onboarding — runs once. Warm multi-step intro that builds the student profile. */
function Onboarding() {
  const [state, store] = useSereno();
  const [step, setStep] = useState(0);
  const [p, setP] = useState({
    name: state.profile.name || '', exam: '', stage: '', focus: [], sleep: '', coping: ''
  });
  const set = (k, v) => setP(s => ({ ...s, [k]: v }));
  const toggleFocus = (t) => setP(s => ({
    ...s, focus: s.focus.includes(t) ? s.focus.filter(x => x !== t) : [...s.focus, t]
  }));

  const TOTAL = 5; // question steps after welcome (name comes from signup)
  const next = () => setStep(s => s + 1);
  const back = () => setStep(s => Math.max(0, s - 1));
  const finish = () => window.SerenoSync.completeOnboarding(p);

  /* ---------- WELCOME ---------- */
  if (step === 0) {
    return (
      <div className="view">
        <div className="scene scene--dawn" />
        <div className="view-pad" style={{ paddingTop: 8, minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 22 }}>
            <BreathingLotus size={150} />
            <div className="rise d1">
              <div className="kicker" style={{ marginBottom: 14 }}>Sereno · for students</div>
              <h1 className="display" style={{ fontSize: 42, maxWidth: 320 }}>
                {p.name ? <>Welcome, <span className="serif-it" style={{ color: 'var(--teal)' }}>{p.name.split(' ')[0]}.</span></>
                        : <>Find your calm<br />through every<br /><span className="serif-it" style={{ color: 'var(--teal)' }}>exam season.</span></>}
              </h1>
            </div>
            <p className="lead rise d2" style={{ maxWidth: 290 }}>
              A quiet companion to track your mood, ease the pressure, and remember you are more than a result.
            </p>
          </div>
          <div className="rise d3" style={{ paddingBottom: 8 }}>
            <button className="btn btn-primary btn-block btn-lg" onClick={next}>
              Let’s begin <Icon.chevR size={18} />
            </button>
            <p className="muted" style={{ textAlign: 'center', fontSize: 12.5, marginTop: 14 }}>
              Private by design · your reflections stay on your device
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- QUESTION SHELL ---------- */
  const canNext = {
    1: !!p.exam, 2: !!p.stage, 3: p.focus.length > 0, 4: !!p.sleep, 5: !!p.coping
  }[step];

  return (
    <div className="view">
      <div className="scene scene--dawn" />
      <div className="view-pad" style={{ paddingTop: 4, display: 'flex', flexDirection: 'column' }}>
        <div className="row between" style={{ padding: '6px 0 18px', flexShrink: 0 }}>
          <button className="chip" onClick={back} style={{ padding: 10, width: 42, justifyContent: 'center' }}>
            <Icon.back size={18} />
          </button>
          <div className="dots">
            {Array.from({ length: TOTAL }).map((_, i) =>
              <i key={i} data-on={i === step - 1} />)}
          </div>
          <div style={{ width: 42 }} />
        </div>

        <div className="grow rise" key={step} style={{ overflowY: 'auto', minHeight: 0 }}>
          {step === 1 && (
            <Q title="Which exam are you walking toward?" hint="So we can speak to what you’re really facing.">
              <div className="row wrap gap-s">
                {EXAMS.map(e =>
                  <button key={e} className="chip" aria-pressed={p.exam === e}
                    onClick={() => set('exam', e)} style={{ fontSize: 15, padding: '12px 18px' }}>{e}</button>)}
              </div>
            </Q>
          )}

          {step === 2 && (
            <Q title="Where are you right now?" hint="There’s no wrong answer — every stage has its weight.">
              <div className="col gap-m">
                {[
                  ['Still preparing', 'Months to go', 'leaf'],
                  ['The final stretch', 'Weeks away', 'flame'],
                  ['Exams underway', 'In the thick of it', 'target'],
                  ['Waiting for results', 'The hardest quiet', 'moon'],
                ].map(([t, s, ic]) =>
                  <OptionRow key={t} icon={ic} title={t} sub={s}
                    active={p.stage === t} onClick={() => set('stage', t)} />)}
              </div>
            </Q>
          )}

          {step === 3 && (
            <Q title="What’s weighing on you lately?" hint="Pick any that fit. This shapes your check-ins.">
              <div className="row wrap gap-s">
                {TRIGGERS.map(t =>
                  <button key={t} className="chip" aria-pressed={p.focus.includes(t)}
                    onClick={() => toggleFocus(t)} style={{ fontSize: 14.5 }}>{t}</button>)}
              </div>
            </Q>
          )}

          {step === 4 && (
            <Q title="How has your sleep been?" hint="Rest and the mind move together.">
              <div className="col gap-m">
                {[
                  ['Barely any', 'Under 5 hours'],
                  ['Not enough', '5–6 hours'],
                  ['Getting by', '6–7 hours'],
                  ['Pretty good', '7+ hours'],
                ].map(([t, s]) =>
                  <OptionRow key={t} icon="moon" title={t} sub={s}
                    active={p.sleep === t} onClick={() => set('sleep', t)} />)}
              </div>
            </Q>
          )}

          {step === 5 && (
            <Q title="When it gets heavy, what helps you most?" hint="We’ll lead with this when you need a reset.">
              <div className="col gap-m">
                {[
                  ['Breathing & stillness', 'wind'],
                  ['Talking it out', 'chat'],
                  ['Moving my body', 'anchor'],
                  ['Quiet time alone', 'leaf'],
                  ['Writing it down', 'book'],
                ].map(([t, ic]) =>
                  <OptionRow key={t} icon={ic} title={t}
                    active={p.coping === t} onClick={() => set('coping', t)} />)}
              </div>
            </Q>
          )}
        </div>

        <div style={{ paddingTop: 14, paddingBottom: 6, flexShrink: 0 }}>
          {step < TOTAL ? (
            <button className="btn btn-primary btn-block btn-lg" disabled={!canNext}
              onClick={next} style={{ opacity: canNext ? 1 : .4 }}>
              Continue <Icon.chevR size={18} />
            </button>
          ) : (
            <button className="btn btn-primary btn-block btn-lg" disabled={!canNext}
              onClick={finish} style={{ opacity: canNext ? 1 : .4 }}>
              Enter my space <Icon.lotus size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Q({ title, hint, children }) {
  return (
    <div>
      <h2 className="display" style={{ fontSize: 30, marginBottom: 10 }}>{title}</h2>
      {hint && <p className="muted" style={{ fontSize: 15.5, marginBottom: 24, lineHeight: 1.5 }}>{hint}</p>}
      {children}
    </div>
  );
}

function OptionRow({ icon, title, sub, active, onClick }) {
  const I = Icon[icon] || Icon.leaf;
  return (
    <button className="card tap full" onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 15, padding: '16px 18px', textAlign: 'left',
        border: active ? '1.5px solid var(--teal)' : '1px solid var(--line)',
        background: active ? 'rgba(46,110,120,.07)' : 'var(--paper)'
      }}>
      <span style={{
        width: 44, height: 44, borderRadius: 14, display: 'grid', placeItems: 'center', flexShrink: 0,
        background: active ? 'var(--teal)' : 'var(--sand-1)', color: active ? '#fff' : 'var(--teal)'
      }}><I size={22} /></span>
      <span className="col" style={{ gap: 2 }}>
        <span style={{ fontWeight: 600, fontSize: 16.5 }}>{title}</span>
        {sub && <span className="muted" style={{ fontSize: 13.5 }}>{sub}</span>}
      </span>
      <span className="grow" />
      {active && <span style={{ color: 'var(--teal)' }}><Icon.spark size={18} /></span>}
    </button>
  );
}

/* Animated breathing lotus used in onboarding + breathe screen */
function BreathingLotus({ size = 140, running = true }) {
  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'grid', placeItems: 'center' }}>
      <div style={{
        position: 'absolute', inset: 0, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(156,196,183,.5), transparent 65%)',
        animation: running ? 'breathe 9s ease-in-out infinite' : 'none'
      }} />
      <div style={{
        position: 'absolute', width: '74%', height: '74%', borderRadius: '50%',
        border: '1px solid rgba(46,110,120,.25)',
        animation: running ? 'breathe 9s ease-in-out infinite .2s' : 'none'
      }} />
      <img src="assets/sereno-mark.png" width={size * .52} alt="" style={{ height: 'auto', position: 'relative' }} />
      <style>{`@keyframes breathe{0%,100%{transform:scale(.82);opacity:.7}50%{transform:scale(1.12);opacity:1}}`}</style>
    </div>
  );
}

Object.assign(window, { Onboarding, BreathingLotus, OptionRow });
