/* Auth — sign in / create account. Gates the app before onboarding. */
function Auth({ onAuthed }) {
  const [mode, setMode] = useState('register'); // 'register' | 'login'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isReg = mode === 'register';
  const valid = email.includes('@') && password.length >= 8 && (!isReg || name.trim());

  async function submit() {
    if (!valid || busy) return;
    setBusy(true); setError('');
    try {
      if (isReg) await window.SerenoSync.register(email.trim(), name.trim(), password);
      else await window.SerenoSync.login(email.trim(), password);
      onAuthed();
    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="view">
      <div className="scene scene--dawn" />
      <div className="view-pad auth-pad" style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="rise" style={{ textAlign: 'center', marginBottom: 26 }}>
          <BreathingLotus size={104} />
          <h1 className="display" style={{ fontSize: 34, marginTop: 12 }}>
            {isReg ? <>Welcome to <span className="serif-it" style={{ color: 'var(--teal)' }}>Sereno</span></> : 'Welcome back'}
          </h1>
          <p className="lead" style={{ marginTop: 6, fontSize: 16.5 }}>
            {isReg ? 'A calm companion for exam season.' : 'Your calm is right where you left it.'}
          </p>
        </div>

        <div className="card pad-l rise d1" role="form" aria-label={isReg ? 'Create account' : 'Sign in'}>
          {isReg && (
            <label className="auth-field">
              <span className="kicker" style={{ color: 'var(--ink-soft)' }}>Your name</span>
              <input className="field" value={name} autoComplete="name"
                onChange={(e) => setName(e.target.value)} placeholder="What should we call you?" />
            </label>
          )}
          <label className="auth-field">
            <span className="kicker" style={{ color: 'var(--ink-soft)' }}>Email</span>
            <input className="field" type="email" value={email} autoComplete="email"
              onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
          <label className="auth-field">
            <span className="kicker" style={{ color: 'var(--ink-soft)' }}>Password</span>
            <input className="field" type="password" value={password}
              autoComplete={isReg ? 'new-password' : 'current-password'}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder={isReg ? 'At least 8 characters' : 'Your password'} />
          </label>

          {error && (
            <p role="alert" style={{ color: 'var(--clay)', fontSize: 14, margin: '4px 0 0' }}>{error}</p>
          )}

          <button className="btn btn-primary btn-block btn-lg" style={{ marginTop: 18, opacity: valid && !busy ? 1 : .5 }}
            disabled={!valid || busy} onClick={submit}>
            {busy ? 'One moment…' : isReg ? 'Create my space' : 'Sign in'}
          </button>
        </div>

        <p className="muted rise d2" style={{ textAlign: 'center', fontSize: 14, marginTop: 18 }}>
          {isReg ? 'Already have an account? ' : 'New to Sereno? '}
          <button onClick={() => { setMode(isReg ? 'login' : 'register'); setError(''); }}
            style={{ color: 'var(--teal)', fontWeight: 600, textDecoration: 'underline' }}>
            {isReg ? 'Sign in' : 'Create one'}
          </button>
        </p>
        <p className="muted rise d3" style={{ textAlign: 'center', fontSize: 11.5, marginTop: 14 }}>
          Private by design · your reflections are encrypted in transit
        </p>
      </div>
    </div>
  );
}

Object.assign(window, { Auth });
