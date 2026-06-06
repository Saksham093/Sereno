/* Me — insights, trends, emergency support, profile, install */
function MeScreen({ sub, setSub, go }) {
  if (sub === 'emergency') return <Emergency onBack={() => setSub(null)} />;
  return <MeHome go={go} setSub={setSub} />;
}

function MeHome({ go, setSub }) {
  const [state, store] = useSereno();
  const { profile, moods, journal } = state;
  const last7 = window.SerenoStore.derive.last7(moods);
  const triggers = window.SerenoStore.derive.topTriggers(moods);
  const streak = window.SerenoStore.derive.streak(moods);
  const insight = weeklyInsight(moods, profile);

  return (
    <div className="view">
      <div className="scene scene--calm" />
      <div className="view-pad" style={{ paddingTop: 10 }}>

        {/* profile header */}
        <div className="row rise" style={{ gap: 15, alignItems: 'center', marginBottom: 22 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--ink)', color: 'var(--sand-0)', display: 'grid', placeItems: 'center', fontFamily: 'var(--serif)', fontSize: 27, fontWeight: 500, flexShrink: 0 }}>
            {(profile.name || 'Y').slice(0, 1).toUpperCase()}
          </div>
          <div className="col" style={{ gap: 2 }}>
            <span className="display" style={{ fontSize: 24 }}>{profile.name || 'You'}</span>
            <span className="muted" style={{ fontSize: 13.5 }}>
              {profile.exam ? `${profile.exam} · ${profile.stage || ''}` : 'Member of Sereno'}
            </span>
          </div>
        </div>

        {/* stat row */}
        <div className="row gap-m rise d1" style={{ marginBottom: 18 }}>
          <StatPill icon="flame" color="var(--clay)" value={streak} label="day streak" />
          <StatPill icon="heart" color="var(--teal)" value={moods.length} label="check-ins" />
          <StatPill icon="book" color="var(--lav)" value={journal.length} label="entries" />
        </div>

        {/* week chart */}
        <div className="card pad-l rise d2" style={{ marginBottom: 16 }}>
          <div className="row between" style={{ marginBottom: 16 }}>
            <span className="kicker" style={{ color: 'var(--ink)' }}>This week’s mood</span>
            <Icon.chart size={18} />
          </div>
          <WeekChart data={last7} />
        </div>

        {/* generated insight */}
        <div className="glass pad-l rise d3" style={{ marginBottom: 16 }}>
          <div className="row" style={{ gap: 8, marginBottom: 8, color: 'var(--teal)' }}>
            <Icon.spark size={18} /><span className="kicker" style={{ color: 'var(--teal)' }}>Your pattern</span>
          </div>
          <p className="lead" style={{ fontSize: 16.5, lineHeight: 1.5 }}>{insight}</p>
        </div>

        {/* triggers */}
        {triggers.length > 0 && (
          <div className="card pad-l rise d3" style={{ marginBottom: 16 }}>
            <span className="kicker" style={{ color: 'var(--ink)' }}>What’s been weighing on you</span>
            <div className="col gap-s" style={{ marginTop: 14 }}>
              {triggers.map(([name, count]) => {
                const max = triggers[0][1];
                return (
                  <div key={name} className="row" style={{ gap: 12, alignItems: 'center' }}>
                    <span style={{ width: 96, fontSize: 13.5, fontWeight: 600, flexShrink: 0 }}>{name}</span>
                    <div style={{ flex: 1, height: 9, borderRadius: 99, background: 'var(--sand-2)', overflow: 'hidden' }}>
                      <div style={{ width: `${(count / max) * 100}%`, height: '100%', borderRadius: 99, background: 'linear-gradient(90deg,var(--sage),var(--teal))' }} />
                    </div>
                    <span className="muted" style={{ fontSize: 12.5, width: 18, textAlign: 'right' }}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* actions */}
        <div className="col gap-m rise d4" style={{ marginTop: 6 }}>
          <LinkRow icon="shield" color="var(--rose)" title="Emergency support"
            sub="Helplines & people you trust" onClick={() => setSub('emergency')} />
          <InstallRow />
          <LinkRow icon="chat" color="var(--lav)" title="Talk to Sereno"
            sub="Your AI companion is always awake" onClick={() => go('companion')} />
        </div>

        <ResetRow store={store} />

        <div style={{ textAlign: 'center', marginTop: 26, opacity: .6 }}>
          <Logo size={26} withWord />
          <p className="muted" style={{ fontSize: 11.5, marginTop: 8 }}>Sereno · You are more than a result.</p>
        </div>
      </div>
    </div>
  );
}

function StatPill({ icon, color, value, label }) {
  const I = Icon[icon];
  return (
    <div className="glass pad" style={{ flex: 1, textAlign: 'center', padding: '16px 8px' }}>
      <span style={{ color }}><I size={22} /></span>
      <div style={{ fontSize: 23, fontWeight: 700, marginTop: 4 }}>{value}</div>
      <div className="muted" style={{ fontSize: 11.5 }}>{label}</div>
    </div>
  );
}

function WeekChart({ data }) {
  const has = data.some(d => d.score != null);
  if (!has) return <p className="muted" style={{ fontSize: 14.5, textAlign: 'center', padding: '12px 0' }}>Check in a few times and your week will bloom here.</p>;
  return (
    <div className="row between" style={{ alignItems: 'flex-end', height: 130, gap: 8 }}>
      {data.map((d, i) => {
        const h = d.score != null ? 20 + (d.score / 5) * 92 : 8;
        const m = d.score != null ? moodOf(Math.round(d.score)) : null;
        return (
          <div key={i} className="col" style={{ flex: 1, alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', width: '100%', justifyContent: 'center' }}>
              <div style={{
                width: '74%', maxWidth: 30, height: h, borderRadius: 10,
                background: m ? `linear-gradient(180deg,${m.color},${m.color}bb)` : 'var(--sand-2)',
                transition: 'height .5s ease'
              }} />
            </div>
            <span className="muted" style={{ fontSize: 11 }}>{['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.date.getDay()]}</span>
          </div>
        );
      })}
    </div>
  );
}

function LinkRow({ icon, color, title, sub, onClick }) {
  const I = Icon[icon];
  return (
    <button className="card tap full" onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '15px 16px', textAlign: 'left' }}>
      <span style={{ width: 44, height: 44, borderRadius: 13, background: color + '2e', color: 'var(--ink)', display: 'grid', placeItems: 'center', flexShrink: 0 }}><I size={21} /></span>
      <span className="col grow" style={{ gap: 1 }}>
        <span style={{ fontWeight: 600, fontSize: 16 }}>{title}</span>
        <span className="muted" style={{ fontSize: 13 }}>{sub}</span>
      </span>
      <Icon.chevR size={18} />
    </button>
  );
}

function InstallRow() {
  const [open, setOpen] = useState(false);
  const [deferred, setDeferred] = useState(null);
  useEffect(() => {
    const h = (e) => { e.preventDefault(); setDeferred(e); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  const click = async () => {
    if (deferred) { deferred.prompt(); setDeferred(null); }
    else setOpen(true);
  };
  return (
    <>
      <LinkRow icon="download" color="var(--gold)" title="Install Sereno on your phone"
        sub="Keep your calm one tap away" onClick={click} />
      <Sheet open={open} onClose={() => setOpen(false)}>
        <div style={{ paddingBottom: 6 }}>
          <div style={{ textAlign: 'center' }}><Logo size={40} withWord /></div>
          <h3 className="display" style={{ fontSize: 25, textAlign: 'center', margin: '16px 0 6px' }}>Add Sereno to your home screen</h3>
          <p className="muted" style={{ textAlign: 'center', marginBottom: 18 }}>It works like a real app — full screen, offline-ready.</p>
          <div className="col gap-m">
            <InstallStep n="1" t="On iPhone (Safari)" s="Tap the Share button, then “Add to Home Screen.”" icon="download" />
            <InstallStep n="2" t="On Android (Chrome)" s="Tap the ⋮ menu, then “Add to Home screen” or “Install app.”" icon="phone" />
          </div>
          <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 18 }} onClick={() => setOpen(false)}>Got it</button>
        </div>
      </Sheet>
    </>
  );
}
function InstallStep({ n, t, s }) {
  return (
    <div className="card pad row" style={{ gap: 13, alignItems: 'center' }}>
      <span style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--teal)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, flexShrink: 0 }}>{n}</span>
      <div className="col" style={{ gap: 2 }}>
        <span style={{ fontWeight: 600, fontSize: 15 }}>{t}</span>
        <span className="muted" style={{ fontSize: 13, lineHeight: 1.4 }}>{s}</span>
      </div>
    </div>
  );
}

function ResetRow({ store }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div style={{ marginTop: 16, textAlign: 'center' }}>
      {confirm ? (
        <div className="card pad" style={{ background: '#fdf3ef' }}>
          <p style={{ fontSize: 14.5, marginBottom: 12 }}>This erases all your data and restarts onboarding. Are you sure?</p>
          <div className="row gap-s" style={{ justifyContent: 'center' }}>
            <button className="btn btn-ghost" onClick={() => setConfirm(false)} style={{ padding: '10px 18px', fontSize: 14 }}>Cancel</button>
            <button className="btn" style={{ background: 'var(--clay)', color: '#fff', padding: '10px 18px', fontSize: 14 }} onClick={() => window.SerenoSync.logout()}>Sign out & erase</button>
          </div>
        </div>
      ) : (
        <button className="muted" onClick={() => setConfirm(true)} style={{ fontSize: 13, textDecoration: 'underline', opacity: .6 }}>Reset my data</button>
      )}
    </div>
  );
}

/* ---------------- Emergency ---------------- */
function Emergency({ onBack }) {
  const [state, store] = useSereno();
  const lines = HELPLINES[state.settings.helplineRegion] || HELPLINES.IN;
  const contacts = state.settings.contacts;
  const [addOpen, setAddOpen] = useState(false);

  return (
    <div className="view">
      <div className="scene scene--dawn" />
      <div className="view-pad" style={{ paddingTop: 8 }}>
        <div className="row between" style={{ padding: '4px 0 14px' }}>
          <button className="chip" onClick={onBack} style={{ padding: 10, width: 42, justifyContent: 'center' }}><Icon.back size={18} /></button>
          <span style={{ fontWeight: 600, fontSize: 15 }}>Emergency support</span>
          <div style={{ width: 42 }} />
        </div>

        <div className="card pad-l rise" style={{ background: 'linear-gradient(150deg,#E2A0A0,#D98A6B)', color: '#fff', marginBottom: 18 }}>
          <Icon.shield size={26} />
          <h2 className="display" style={{ fontSize: 24, color: '#fff', margin: '8px 0 6px' }}>You matter, right now.</h2>
          <p style={{ fontSize: 15, opacity: .95, lineHeight: 1.5 }}>If things feel like too much, reaching out is the bravest, strongest thing you can do. These lines are free, confidential, and open.</p>
        </div>

        <span className="kicker" style={{ color: 'var(--ink)' }}>24×7 Helplines (India)</span>
        <div className="col gap-m" style={{ margin: '12px 0 22px' }}>
          {lines.map(l => (
            <a key={l.phone} href={`tel:${l.phone.replace(/[^0-9]/g, '')}`} className="card pad tap"
              style={{ display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', color: 'inherit' }}>
              <span style={{ width: 46, height: 46, borderRadius: '50%', background: 'var(--teal)', color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Icon.phone size={21} /></span>
              <span className="col grow" style={{ gap: 2 }}>
                <span style={{ fontWeight: 600, fontSize: 15.5 }}>{l.name}</span>
                <span className="muted" style={{ fontSize: 13 }}>{l.note}</span>
              </span>
              <span style={{ fontWeight: 700, color: 'var(--teal-deep)', fontSize: 15 }}>{l.phone}</span>
            </a>
          ))}
        </div>

        <div className="row between" style={{ marginBottom: 12 }}>
          <span className="kicker" style={{ color: 'var(--ink)' }}>People I trust</span>
          <button className="chip" style={{ padding: '7px 13px', fontSize: 13 }} onClick={() => setAddOpen(true)}><Icon.plus size={15} /> Add</button>
        </div>
        {contacts.length === 0 ? (
          <div className="glass pad" style={{ textAlign: 'center' }}>
            <p className="muted" style={{ fontSize: 14 }}>Save a parent, friend, or mentor here so they’re one tap away on a hard day.</p>
          </div>
        ) : (
          <div className="col gap-m">
            {contacts.map(c => (
              <div key={c.id} className="card pad row" style={{ gap: 14, alignItems: 'center' }}>
                <span style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--lav)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 600, flexShrink: 0 }}>{c.name.slice(0, 1).toUpperCase()}</span>
                <span className="col grow"><span style={{ fontWeight: 600, fontSize: 15.5 }}>{c.name}</span><span className="muted" style={{ fontSize: 13 }}>{c.phone}</span></span>
                <a href={`tel:${c.phone.replace(/[^0-9]/g, '')}`} className="chip" style={{ background: 'var(--teal)', color: '#fff' }}><Icon.phone size={16} /></a>
                <button onClick={() => window.SerenoSync.removeContact(c.id)} style={{ color: 'var(--ink-soft)', opacity: .5 }}><Icon.trash size={17} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Sheet open={addOpen} onClose={() => setAddOpen(false)}>
        <AddContact onDone={() => setAddOpen(false)} store={store} />
      </Sheet>
    </div>
  );
}

function AddContact({ onDone, store }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  return (
    <div style={{ paddingBottom: 4 }}>
      <h3 className="display" style={{ fontSize: 24, marginBottom: 16 }}>Add someone you trust</h3>
      <div className="col gap-m">
        <input className="field" placeholder="Name (e.g. Mum, Aryan)" value={name} onChange={e => setName(e.target.value)} autoFocus />
        <input className="field" type="tel" placeholder="Phone number" value={phone} onChange={e => setPhone(e.target.value)} />
      </div>
      <button className="btn btn-teal btn-block btn-lg" style={{ marginTop: 16, opacity: name && phone ? 1 : .4 }}
        disabled={!name || !phone} onClick={() => { window.SerenoSync.addContact({ name, phone }); onDone(); }}>Save contact</button>
    </div>
  );
}

/* ---------- weekly insight generator ---------- */
function weeklyInsight(moods, profile) {
  if (moods.length < 2) return `As you check in over the next few days, ${profile.name || 'I'}’ll start to notice gentle patterns here — your better days, your harder ones, and what tends to lift you.`;
  const last7 = window.SerenoStore.derive.last7(moods).filter(d => d.score != null);
  const avg = last7.reduce((s, d) => s + d.score, 0) / (last7.length || 1);
  const trig = window.SerenoStore.derive.topTriggers(moods)[0]?.[0];
  const name = profile.name || 'you';
  if (avg >= 3.7) return `You’ve had more steady days than heavy ones this week, ${name}. Whatever you’ve been doing — keep a little room for it, even when the schedule tightens.`;
  if (avg >= 2.6) return `This week has been a real mix${trig ? `, and ${trig.toLowerCase()} keeps showing up when things dip` : ''}. That’s worth knowing — it means it’s a pattern to care for, not a flaw in you.`;
  return `It’s been a heavy week, ${name}${trig ? `, with ${trig.toLowerCase()} weighing most` : ''}. Please be gentle with the version of you getting through it. Small resets count, and asking for support is strength, not weakness.`;
}

Object.assign(window, { MeScreen, Emergency, weeklyInsight, WeekChart, StatPill, LinkRow });
