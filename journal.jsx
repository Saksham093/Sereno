/* Journal — guided reflection + entries */
const PROMPTS = [
  'What is one thing that went better than expected today?',
  'Name the worry that’s loudest right now. Is it certain, or is it a “what if”?',
  'What would you say to a friend who felt exactly how you feel?',
  'What is one thing you studied today — however small — that you understand a little better now?',
  'Where in your body are you holding tension? Can you soften it as you write?',
  'If today was hard, what got you through it anyway?',
  'What is something true about you that no exam result can change?',
  'What do you need more of this week — rest, support, or kindness toward yourself?',
];

function Journal({ go }) {
  const [state, store] = useSereno();
  const { journal, profile } = state;
  const [open, setOpen] = useState(false);
  const prompt = PROMPTS[new Date().getDate() % PROMPTS.length];

  return (
    <div className="view">
      <div className="scene scene--dawn" />
      <div className="view-pad" style={{ paddingTop: 10 }}>
        <div className="rise" style={{ marginBottom: 18 }}>
          <span className="kicker">Reflections</span>
          <h1 className="display" style={{ fontSize: 32, marginTop: 8 }}>A page that listens<br />without judging.</h1>
        </div>

        {/* prompt of the day */}
        <button className="card pad-l tap full rise d1" onClick={() => setOpen(true)}
          style={{ textAlign: 'left', display: 'block', marginBottom: 18, background: 'linear-gradient(155deg,#FFFDF9,#F3E9DC)' }}>
          <div className="row between">
            <span className="kicker" style={{ color: 'var(--clay)' }}>Today’s prompt</span>
            <Icon.edit size={18} />
          </div>
          <p className="display" style={{ fontSize: 21, margin: '12px 0 16px', lineHeight: 1.25 }}>{prompt}</p>
          <span className="btn btn-primary" style={{ padding: '11px 18px', fontSize: 14.5 }}>
            <Icon.plus size={16} /> Write a reflection
          </span>
        </button>

        {journal.length === 0 ? (
          <div className="glass pad-l rise d2" style={{ textAlign: 'center', marginTop: 8 }}>
            <span style={{ color: 'var(--teal)' }}><Icon.book size={30} /></span>
            <p className="lead" style={{ marginTop: 8, fontSize: 16 }}>Your reflections will gather here, like a journal only you can read.</p>
          </div>
        ) : (
          <>
            <div className="row between" style={{ margin: '8px 2px 12px' }}>
              <span className="kicker" style={{ color: 'var(--ink)' }}>Your entries</span>
              <span className="muted" style={{ fontSize: 13 }}>{journal.length}</span>
            </div>
            <div className="col gap-m">
              {journal.map((e, i) => <JournalCard key={e.id} entry={e} onDelete={() => window.SerenoSync.deleteJournal(e.id)} />)}
            </div>
          </>
        )}
      </div>

      <Sheet open={open} onClose={() => setOpen(false)}>
        <JournalComposer prompt={prompt} onDone={() => setOpen(false)} />
      </Sheet>
    </div>
  );
}

function JournalCard({ entry, onDelete }) {
  const [confirm, setConfirm] = useState(false);
  const d = new Date(entry.ts);
  return (
    <div className="card pad-l rise">
      <div className="row between" style={{ marginBottom: 8 }}>
        <span className="muted" style={{ fontSize: 12.5 }}>
          {d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} · {relTime(entry.ts)}
        </span>
        {confirm ? (
          <span className="row gap-s">
            <button className="chip" style={{ padding: '6px 11px', fontSize: 12 }} onClick={onDelete}>Delete</button>
            <button className="chip" style={{ padding: '6px 11px', fontSize: 12 }} onClick={() => setConfirm(false)}>Keep</button>
          </span>
        ) : (
          <button onClick={() => setConfirm(true)} style={{ color: 'var(--ink-soft)', opacity: .55 }}><Icon.trash size={17} /></button>
        )}
      </div>
      {entry.prompt && <p className="serif-it muted" style={{ fontSize: 14, marginBottom: 8 }}>{entry.prompt}</p>}
      <p style={{ fontSize: 15.5, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{entry.text}</p>
    </div>
  );
}

function JournalComposer({ prompt, onDone }) {
  const [, store] = useSereno();
  const [usePrompt, setUsePrompt] = useState(true);
  const [text, setText] = useState('');
  const save = () => {
    if (!text.trim()) return;
    window.SerenoSync.addJournal({ prompt: usePrompt ? prompt : '', text: text.trim() });
    onDone();
  };
  return (
    <div style={{ paddingBottom: 4 }}>
      <h3 className="display" style={{ fontSize: 25, marginBottom: 12 }}>Write freely</h3>
      <button className="card pad tap full" onClick={() => setUsePrompt(p => !p)}
        style={{ textAlign: 'left', marginBottom: 14, opacity: usePrompt ? 1 : .5, border: usePrompt ? '1px solid var(--teal)' : '1px solid var(--line)' }}>
        <span className="row between">
          <span className="serif-it" style={{ fontSize: 15.5 }}>{prompt}</span>
          <span style={{ color: 'var(--teal)', flexShrink: 0, marginLeft: 8 }}>{usePrompt ? <Icon.heart size={18} /> : <Icon.plus size={18} />}</span>
        </span>
      </button>
      <textarea className="field" rows={7} autoFocus placeholder="Let it out, in your own words…" value={text}
        onChange={e => setText(e.target.value)} style={{ fontSize: 16.5, lineHeight: 1.6 }} />
      <button className="btn btn-teal btn-block btn-lg" style={{ marginTop: 16, opacity: text.trim() ? 1 : .4 }}
        disabled={!text.trim()} onClick={save}>
        <Icon.book size={18} /> Save reflection
      </button>
    </div>
  );
}

Object.assign(window, { Journal, JournalCard, JournalComposer, PROMPTS });
