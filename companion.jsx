/* Companion — Claude-backed chat, personalized to the student's profile + moods */
const CRISIS_RE = /(kill myself|end my life|suicid|don'?t want to live|want to die|hurt myself|self.?harm|no reason to live|better off dead)/i;

function Companion({ go }) {
  const [state, store] = useSereno();
  const { profile, moods, chats } = state;
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [crisis, setCrisis] = useState(false);
  const scrollRef = useRef();
  const taRef = useRef();

  const empty = chats.length === 0;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chats, typing]);

  const STARTERS = [
    'I’m panicking about my exam',
    'I can’t focus today',
    'I feel like I’m falling behind',
    'I did badly on a mock test',
  ];

  async function send(text) {
    const msg = (text ?? input).trim();
    if (!msg || typing) return;
    setInput('');
    if (taRef.current) taRef.current.style.height = 'auto';
    if (CRISIS_RE.test(msg)) setCrisis(true);
    setTyping(true);

    // Goes through the PHP backend so the AI key stays server-side.
    // sendChat appends BOTH the user message and the assistant reply.
    const out = await window.SerenoSync.sendChat(msg);
    if (out.crisis) setCrisis(true);
    setTyping(false);
  }

  return (
    <div className="view" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div className="scene scene--calm" />

      {/* header */}
      <div className="row between" style={{ position: 'relative', zIndex: 3, padding: '6px 20px 12px' }}>
        <div className="row" style={{ gap: 11, alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <img src="assets/sereno-mark.png" width={40} alt="" style={{ height: 'auto' }} />
            <span style={{ position: 'absolute', right: -1, bottom: 0, width: 11, height: 11, borderRadius: '50%', background: '#7FB89E', border: '2px solid var(--sand-0)' }} />
          </div>
          <div className="col" style={{ gap: 0 }}>
            <span className="wordmark" style={{ fontSize: 19 }}>Sereno</span>
            <span className="muted" style={{ fontSize: 12 }}>Always here · private</span>
          </div>
        </div>
        {chats.length > 0 && (
          <button className="chip" style={{ padding: '8px 12px', fontSize: 12.5 }} onClick={() => { window.SerenoSync.clearChat(); setCrisis(false); }}>New chat</button>
        )}
      </div>

      {crisis && <CrisisBanner go={go} onClose={() => setCrisis(false)} />}

      {/* messages */}
      <div ref={scrollRef} className="view" style={{ flex: 1, padding: '4px 18px 8px' }}>
        {empty ? (
          <div className="col center rise" style={{ height: '100%', textAlign: 'center', gap: 16, paddingBottom: 20 }}>
            <BreathingLotus size={96} />
            <h2 className="display" style={{ fontSize: 27, maxWidth: 300 }}>
              {profile.name ? `Hi ${profile.name}.` : 'Hi there.'} I’m really glad you’re here.
            </h2>
            <p className="lead" style={{ maxWidth: 290, fontSize: 16.5 }}>
              Talk to me like a friend. Whatever’s on your mind about {profile.exam || 'your studies'} — no judgement, ever.
            </p>
            <div className="col gap-s full" style={{ maxWidth: 320, marginTop: 6 }}>
              {STARTERS.map(s =>
                <button key={s} className="chip full" style={{ justifyContent: 'flex-start', padding: '13px 16px', fontSize: 14.5 }}
                  onClick={() => send(s)}>{s}</button>)}
            </div>
          </div>
        ) : (
          <div className="col" style={{ gap: 12, paddingBottom: 8 }}>
            {chats.map(m => <Bubble key={m.id} role={m.role} text={m.content} />)}
            {typing && <TypingBubble />}
          </div>
        )}
      </div>

      {/* composer */}
      <div style={{ position: 'relative', zIndex: 3, padding: '8px 16px calc(118px + env(safe-area-inset-bottom))' }}>
        <div className="row" style={{ gap: 9, alignItems: 'flex-end', background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 26, padding: '7px 7px 7px 16px', boxShadow: 'var(--shadow-1)' }}>
          <textarea ref={taRef} className="grow" rows={1} value={input} placeholder="Tell me what’s on your mind…"
            onChange={e => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 110) + 'px'; }}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            style={{ border: 'none', outline: 'none', resize: 'none', background: 'transparent', fontSize: 16, lineHeight: 1.4, padding: '8px 0', maxHeight: 110 }} />
          <button onClick={() => send()} disabled={!input.trim() || typing} style={{
            width: 42, height: 42, borderRadius: '50%', flexShrink: 0, display: 'grid', placeItems: 'center',
            background: input.trim() ? 'var(--teal)' : 'var(--sand-2)', color: '#fff', transition: 'background .2s'
          }}><Icon.send size={20} /></button>
        </div>
        <p className="muted" style={{ textAlign: 'center', fontSize: 11, marginTop: 8 }}>
          Sereno is a supportive companion, not a substitute for professional care.
        </p>
      </div>
    </div>
  );
}

function Bubble({ role, text }) {
  const me = role === 'user';
  return (
    <div className="rise" style={{ display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start' }}>
      <div style={{
        maxWidth: '82%', padding: '12px 16px', fontSize: 15.5, lineHeight: 1.5,
        borderRadius: me ? '20px 20px 6px 20px' : '20px 20px 20px 6px',
        background: me ? 'var(--ink)' : 'var(--paper)',
        color: me ? 'var(--sand-0)' : 'var(--ink)',
        border: me ? 'none' : '1px solid var(--line)',
        boxShadow: me ? '0 6px 16px rgba(22,58,64,.18)' : 'var(--shadow-1)',
        whiteSpace: 'pre-wrap'
      }}>{text}</div>
    </div>
  );
}

function TypingBubble() {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
      <div style={{ padding: '14px 18px', borderRadius: '20px 20px 20px 6px', background: 'var(--paper)', border: '1px solid var(--line)', display: 'flex', gap: 5 }}>
        {[0, 1, 2].map(i => <span key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--teal)', animation: `bob 1.2s ${i * .15}s ease-in-out infinite` }} />)}
        <style>{`@keyframes bob{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-4px)}}`}</style>
      </div>
    </div>
  );
}

function CrisisBanner({ go, onClose }) {
  return (
    <div style={{ position: 'relative', zIndex: 3, margin: '0 16px 8px', padding: 16, borderRadius: 20, background: 'linear-gradient(150deg,#E2A0A0,#D98A6B)', color: '#fff', boxShadow: 'var(--shadow-2)' }}>
      <div className="row between" style={{ alignItems: 'flex-start' }}>
        <div className="row" style={{ gap: 10 }}>
          <Icon.shield size={22} />
          <div className="col" style={{ gap: 4 }}>
            <strong style={{ fontSize: 15.5 }}>You don’t have to carry this alone.</strong>
            <span style={{ fontSize: 13.5, opacity: .95, lineHeight: 1.45 }}>If you’re in crisis, please reach a real person now. They want to help.</span>
          </div>
        </div>
        <button onClick={onClose} style={{ color: '#fff', opacity: .8 }}><Icon.close size={18} /></button>
      </div>
      <div className="row gap-s" style={{ marginTop: 12 }}>
        <a href="tel:14416" className="btn" style={{ flex: 1, background: '#fff', color: 'var(--clay)', padding: '12px', fontSize: 14.5 }}><Icon.phone size={17} /> Call 14416</a>
        <button className="btn" onClick={() => go('me', 'emergency')} style={{ flex: 1, background: 'rgba(255,255,255,.22)', color: '#fff', padding: '12px', fontSize: 14.5 }}>More lines</button>
      </div>
    </div>
  );
}

Object.assign(window, { Companion });
