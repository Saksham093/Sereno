/* Home dashboard + mood check-in sheet */
function Home({ go }) {
  const [state] = useSereno();
  const { profile, moods } = state;
  const now = useClock(60000);
  const [checkin, setCheckin] = useState(false);

  const today = window.SerenoStore.derive.todayMood(moods);
  const streak = window.SerenoStore.derive.streak(moods);

  const [affIdx, setAffIdx] = useState(() => new Date().getDate() % AFFIRMATIONS.length);
  useEffect(() => {
    const id = setInterval(() => setAffIdx(i => (i + 1) % AFFIRMATIONS.length), 12000);
    return () => clearInterval(id);
  }, []);

  const reflection = useMemo(() => buildReflection(profile, moods), [profile, moods, today]);
  const reco = recommendActivity(profile, today);

  return (
    <div className="view">
      <div className="scene scene--dawn" />
      <div className="view-pad" style={{ paddingTop: 6 }}>

        <div className="row between rise" style={{ marginBottom: 22 }}>
          <div className="col" style={{ gap: 2 }}>
            <span className="muted" style={{ fontSize: 14.5 }}>{greeting(new Date(now))},</span>
            <span className="display" style={{ fontSize: 26 }}>{profile.name || 'friend'}</span>
          </div>
          <button className="tap" onClick={() => go('me')} style={{
            width: 46, height: 46, borderRadius: '50%', background: 'var(--ink)', color: 'var(--sand-0)',
            display: 'grid', placeItems: 'center', fontFamily: 'var(--serif)', fontSize: 19, fontWeight: 500,
            boxShadow: 'var(--shadow-1)'
          }}>{(profile.name || 'Y').slice(0, 1).toUpperCase()}</button>
        </div>

        <div className="rise d1" style={{ marginBottom: 20, textAlign: 'center', padding: '6px 4px 14px' }}>
          <BreathingLotus size={84} />
          <p className="display" key={affIdx} style={{ fontSize: 25, marginTop: 8, lineHeight: 1.2 }}>
            <span className="serif-it" style={{ animation: 'fadein .8s ease' }}>“{AFFIRMATIONS[affIdx]}”</span>
          </p>
        </div>

        {today ? (
          <div className="card pad-l rise d2" style={{ marginBottom: 16 }}>
            <div className="row between" style={{ marginBottom: 6 }}>
              <span className="kicker">Today’s check-in</span>
              <button className="chip" style={{ padding: '7px 13px', fontSize: 13 }} onClick={() => setCheckin(true)}>
                <Icon.plus size={15} /> Again
              </button>
            </div>
            <div className="row" style={{ gap: 14, alignItems: 'center' }}>
              <span style={{ width: 52, height: 52, borderRadius: 16, display: 'grid', placeItems: 'center',
                background: moodOf(today.score).color + '33' }}>
                <MoodFace score={today.score} size={32} color={moodOf(today.score).color} />
              </span>
              <div className="col" style={{ gap: 2 }}>
                <span style={{ fontWeight: 600, fontSize: 18 }}>Feeling {moodOf(today.score).label.toLowerCase()}</span>
                {today.triggers?.length
                  ? <span className="muted" style={{ fontSize: 13.5 }}>{today.triggers.slice(0, 3).join(' · ')}</span>
                  : <span className="muted" style={{ fontSize: 13.5 }}>logged {relTime(today.ts)}</span>}
              </div>
            </div>
          </div>
        ) : (
          <button className="card pad-l rise d2 tap full" onClick={() => setCheckin(true)}
            style={{ marginBottom: 16, textAlign: 'left', display: 'block' }}>
            <span className="kicker">A gentle check-in</span>
            <div className="row between" style={{ marginTop: 10, alignItems: 'flex-end' }}>
              <span className="display" style={{ fontSize: 23, maxWidth: 220 }}>How are you feeling right now?</span>
              <span style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--teal)', color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Icon.plus size={22} />
              </span>
            </div>
            <div className="row gap-s" style={{ marginTop: 16 }}>
              {MOODS.slice().reverse().map(m =>
                <span key={m.score} style={{ flex: 1, height: 6, borderRadius: 99, background: m.color, opacity: .55 }} />)}
            </div>
          </button>
        )}

        <div className="glass pad-l rise d3" style={{ marginBottom: 16 }}>
          <div className="row" style={{ gap: 8, marginBottom: 10, color: 'var(--teal)' }}>
            <Icon.spark size={18} /><span className="kicker" style={{ color: 'var(--teal)' }}>A note for you</span>
          </div>
          <p className="lead" style={{ fontSize: 17.5, lineHeight: 1.5 }}>{reflection}</p>
          <button className="btn btn-ghost" style={{ marginTop: 16, padding: '12px 18px', fontSize: 15 }}
            onClick={() => go('companion')}>
            <Icon.chat size={17} /> Talk it through with Sereno
          </button>
        </div>

        <div className="row between" style={{ margin: '24px 2px 12px' }}>
          <span className="kicker" style={{ color: 'var(--ink)' }}>Quick reset</span>
          <span className="muted" style={{ fontSize: 13 }}>60 seconds is enough</span>
        </div>
        <div className="row gap-m" style={{ marginBottom: 8 }}>
          <QuickTile color="var(--sage)" icon="wind" label="Breathe" sub="3 min" onClick={() => go('calm', 'breathe')} />
          <QuickTile color="var(--lav)" icon="anchor" label="Ground" sub="5–4–3–2–1" onClick={() => go('calm', 'ground')} />
          <QuickTile color="var(--peach)" icon="book" label="Reflect" sub="Journal" onClick={() => go('journal')} />
        </div>

        <div className="row between" style={{ margin: '24px 2px 12px' }}>
          <span className="kicker" style={{ color: 'var(--ink)' }}>Recommended for you</span>
        </div>
        <button className="tap full" onClick={() => go('calm', reco.sub)} style={{ textAlign: 'left' }}>
          <div className="card" style={{ overflow: 'hidden', display: 'flex', alignItems: 'stretch' }}>
            <div style={{ width: 116, background: reco.grad, position: 'relative', flexShrink: 0, display: 'grid', placeItems: 'center', color: '#fff' }}>
              {React.createElement(Icon[reco.icon], { size: 34 })}
            </div>
            <div className="pad col" style={{ gap: 4, justifyContent: 'center' }}>
              <span className="muted" style={{ fontSize: 12.5 }}>{reco.tag}</span>
              <span className="display" style={{ fontSize: 20 }}>{reco.title}</span>
              <span className="muted" style={{ fontSize: 13.5 }}>{reco.time} · tap to begin</span>
            </div>
          </div>
        </button>

        {streak > 0 && (
          <div className="row gap-m" style={{ marginTop: 16 }}>
            <div className="glass pad row" style={{ gap: 12, flex: 1, alignItems: 'center' }}>
              <span style={{ color: 'var(--clay)' }}><Icon.flame size={26} /></span>
              <div className="col">
                <span style={{ fontWeight: 700, fontSize: 20 }}>{streak} day{streak > 1 ? 's' : ''}</span>
                <span className="muted" style={{ fontSize: 12.5 }}>showing up for yourself</span>
              </div>
            </div>
            <button className="glass pad row tap" onClick={() => go('me', 'insights')} style={{ gap: 12, flex: 1, alignItems: 'center' }}>
              <span style={{ color: 'var(--teal)' }}><Icon.chart size={26} /></span>
              <div className="col" style={{ textAlign: 'left' }}>
                <span style={{ fontWeight: 700, fontSize: 20 }}>{moods.length}</span>
                <span className="muted" style={{ fontSize: 12.5 }}>moods tracked</span>
              </div>
            </button>
          </div>
        )}
      </div>

      <Sheet open={checkin} onClose={() => setCheckin(false)}>
        <MoodCheckIn onDone={() => setCheckin(false)} go={go} />
      </Sheet>
    </div>
  );
}

function QuickTile({ color, icon, label, sub, onClick }) {
  const I = Icon[icon];
  return (
    <button className="card tap" onClick={onClick} style={{ flex: 1, padding: '16px 12px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 9 }}>
      <span style={{ width: 46, height: 46, borderRadius: 14, background: color + '2e', color: 'var(--ink)', display: 'grid', placeItems: 'center' }}>
        <I size={23} />
      </span>
      <span className="col" style={{ gap: 1 }}>
        <span style={{ fontWeight: 600, fontSize: 14.5 }}>{label}</span>
        <span className="muted" style={{ fontSize: 11.5 }}>{sub}</span>
      </span>
    </button>
  );
}

function MoodCheckIn({ onDone, go }) {
  const [, store] = useSereno();
  const state = store.get();
  const [phase, setPhase] = useState('mood');
  const [score, setScore] = useState(null);
  const [triggers, setTriggers] = useState([]);
  const [note, setNote] = useState('');
  const suggested = state.profile.focus?.length ? state.profile.focus : TRIGGERS.slice(0, 6);
  const pool = Array.from(new Set([...(suggested || []), ...TRIGGERS]));

  const toggle = (t) => setTriggers(s => s.includes(t) ? s.filter(x => x !== t) : [...s, t]);

  const save = () => {
    window.SerenoSync.addMood({ score, label: moodOf(score).label, triggers, note });
    setPhase('done');
  };

  if (phase === 'done') {
    const reco = recommendActivity(state.profile, { score });
    return (
      <div style={{ textAlign: 'center', padding: '8px 4px 4px' }}>
        <BreathingLotus size={92} />
        <h3 className="display" style={{ fontSize: 26, marginTop: 6 }}>Thank you for checking in.</h3>
        <p className="lead" style={{ fontSize: 16.5, margin: '10px auto 22px', maxWidth: 300 }}>
          {score >= 4 ? 'Lovely to hear. Let’s keep that steadiness going.'
            : score === 3 ? 'A neutral day is still a day you showed up. That counts.'
              : 'Thank you for being honest. Let’s soften the next few minutes together.'}
        </p>
        <button className="btn btn-teal btn-block btn-lg" onClick={() => { onDone(); go('calm', reco.sub); }}>
          {React.createElement(Icon[reco.icon], { size: 18 })} {reco.title}
        </button>
        <button className="btn btn-ghost btn-block" style={{ marginTop: 10 }} onClick={onDone}>Maybe later</button>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: 4 }}>
      {phase === 'mood' && (
        <>
          <h3 className="display" style={{ fontSize: 27, marginBottom: 4 }}>How are you, really?</h3>
          <p className="muted" style={{ marginBottom: 22 }}>There’s no right answer. Just notice.</p>
          <div className="row between" style={{ gap: 6 }}>
            {MOODS.slice().reverse().map(m => (
              <button key={m.score} className="tap" onClick={() => { setScore(m.score); setPhase('why'); }}
                style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '14px 4px', borderRadius: 18, background: 'var(--paper)', border: '1px solid var(--line)' }}>
                <span style={{ width: 50, height: 50, borderRadius: '50%', background: m.color + '33', display: 'grid', placeItems: 'center' }}>
                  <MoodFace score={m.score} size={30} color={m.color} />
                </span>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ink-soft)' }}>{m.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {phase === 'why' && (
        <>
          <button className="chip" onClick={() => setPhase('mood')} style={{ padding: '8px 14px', marginBottom: 16 }}><Icon.back size={16} /> Back</button>
          <h3 className="display" style={{ fontSize: 26, marginBottom: 4 }}>What’s behind it?</h3>
          <p className="muted" style={{ marginBottom: 20 }}>Optional — name what you can. Naming it helps.</p>
          <div className="row wrap gap-s" style={{ marginBottom: 8 }}>
            {pool.map(t =>
              <button key={t} className="chip" aria-pressed={triggers.includes(t)} onClick={() => toggle(t)}>{t}</button>)}
          </div>
          <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 22 }} onClick={() => setPhase('note')}>Continue</button>
        </>
      )}

      {phase === 'note' && (
        <>
          <button className="chip" onClick={() => setPhase('why')} style={{ padding: '8px 14px', marginBottom: 16 }}><Icon.back size={16} /> Back</button>
          <h3 className="display" style={{ fontSize: 26, marginBottom: 4 }}>Anything you want to put down?</h3>
          <p className="muted" style={{ marginBottom: 18 }}>A line, a worry, a small win. Just for you.</p>
          <textarea className="field" rows={4} placeholder="Today felt…" value={note} onChange={e => setNote(e.target.value)} autoFocus />
          <button className="btn btn-teal btn-block btn-lg" style={{ marginTop: 18 }} onClick={save}>
            <Icon.heart size={18} /> Save check-in
          </button>
        </>
      )}
    </div>
  );
}

function moodOf(score) { return MOODS.find(m => m.score === score) || MOODS[2]; }

function recommendActivity(profile, today) {
  const low = today && today.score <= 2;
  const coping = profile.coping || '';
  if (low || coping.includes('Breathing'))
    return { sub: 'breathe', icon: 'wind', title: '4–7–8 Calming Breath', tag: 'Breathwork', time: '3 min', grad: 'linear-gradient(150deg,#9CC4B7,#2E6E78)' };
  if (coping.includes('Talking'))
    return { sub: 'companion', icon: 'chat', title: 'Talk with Sereno', tag: 'Companion', time: 'A few minutes', grad: 'linear-gradient(150deg,#B7A6CC,#7C6BA0)' };
  if (coping.includes('Writing'))
    return { sub: 'journal', icon: 'book', title: 'Evening Reflection', tag: 'Journal', time: '5 min', grad: 'linear-gradient(150deg,#E9AE90,#D98A6B)' };
  if (coping.includes('Moving'))
    return { sub: 'ground', icon: 'anchor', title: '5-4-3-2-1 Grounding', tag: 'Grounding', time: '4 min', grad: 'linear-gradient(150deg,#DAB76C,#C99B4A)' };
  return { sub: 'meditate', icon: 'leaf', title: 'Exam-Day Calm', tag: 'Meditation', time: '6 min', grad: 'linear-gradient(150deg,#9CC4B7,#6FA796)' };
}

function buildReflection(profile, moods) {
  const name = profile.name || 'you';
  const recent = moods.slice(0, 5);
  if (!recent.length) {
    return `Welcome, ${name}. There’s no pressure here. When you’re ready, a small check-in is a kind way to begin — even on the heavy days, especially on the heavy days.`;
  }
  const avg = recent.reduce((s, m) => s + m.score, 0) / recent.length;
  const trig = window.SerenoStore.derive.topTriggers(moods)[0]?.[0];
  if (avg >= 4)
    return `You’ve been carrying a steady, lighter energy lately, ${name}. Notice what’s been helping — and let yourself enjoy it without waiting for the other shoe to drop. You’re doing well.`;
  if (avg >= 3)
    return `The last few days have been a mix, ${name}${trig ? `, with ${trig.toLowerCase()} surfacing often` : ''}. That’s a very human way to move through exam season. Be as patient with yourself as you’d be with a friend.`;
  return `It’s been a heavier stretch, ${name}${trig ? `\u2014${trig.toLowerCase()} keeps coming up` : ''}. Please know this is a season, not a verdict on you. Let’s take the next few minutes gently, one breath at a time.`;
}

Object.assign(window, { Home, MoodCheckIn, moodOf, recommendActivity, buildReflection, QuickTile });
