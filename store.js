/* ============================================================
   SERENO store — client persistence layer
   Mirrors the production SQLite schema (users, moods, journal,
   chats, settings) in localStorage so the app works offline and
   survives refresh. In production these same shapes are written
   through a PHP API to SQLite; the React layer is identical.
   ============================================================ */
(function () {
  const KEY = 'sereno.db.v1';
  const ROUTE_KEY = 'sereno.route.v1';

  const seed = {
    profile: {
      name: '', exam: '', examDate: '', stage: '', focus: [],
      sleep: '', coping: '', onboarded: false, createdAt: 0
    },
    moods: [],     // {id, ts, score(1-5), label, triggers[], note}
    journal: [],   // {id, ts, prompt, text}
    chats: [],     // {id, role, content, ts}
    settings: {
      contacts: [],          // {id, name, phone}
      helplineRegion: 'IN',
      reminderHour: 20
    }
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return structuredClone(seed);
      const data = JSON.parse(raw);
      // shallow-merge to tolerate schema growth
      return {
        profile: { ...seed.profile, ...(data.profile || {}) },
        moods: data.moods || [],
        journal: data.journal || [],
        chats: data.chats || [],
        settings: { ...seed.settings, ...(data.settings || {}) }
      };
    } catch (e) {
      console.warn('store load failed', e);
      return structuredClone(seed);
    }
  }

  let state = load();
  const subs = new Set();

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { console.warn('persist failed', e); }
  }
  function emit() { subs.forEach(fn => { try { fn(state); } catch (e) {} }); }

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const Store = {
    get: () => state,
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },

    // generic patch
    update(patch) {
      state = typeof patch === 'function' ? patch(state) : { ...state, ...patch };
      persist(); emit();
    },

    setProfile(p) {
      state = { ...state, profile: { ...state.profile, ...p } };
      persist(); emit();
    },

    completeOnboarding(p) {
      state = { ...state, profile: { ...state.profile, ...p, onboarded: true, createdAt: Date.now() } };
      persist(); emit();
    },

    addMood(m) {
      const entry = { id: uid(), ts: Date.now(), triggers: [], note: '', ...m };
      state = { ...state, moods: [entry, ...state.moods] };
      persist(); emit();
      return entry;
    },

    addJournal(j) {
      const entry = { id: uid(), ts: Date.now(), prompt: '', text: '', ...j };
      state = { ...state, journal: [entry, ...state.journal] };
      persist(); emit();
      return entry;
    },
    deleteJournal(id) {
      state = { ...state, journal: state.journal.filter(e => e.id !== id) };
      persist(); emit();
    },

    addChat(role, content) {
      const entry = { id: uid(), role, content, ts: Date.now() };
      state = { ...state, chats: [...state.chats, entry] };
      persist(); emit();
      return entry;
    },
    clearChat() { state = { ...state, chats: [] }; persist(); emit(); },

    setSettings(s) {
      state = { ...state, settings: { ...state.settings, ...s } };
      persist(); emit();
    },
    addContact(c) {
      const entry = { id: uid(), ...c };
      state = { ...state, settings: { ...state.settings, contacts: [...state.settings.contacts, entry] } };
      persist(); emit();
    },
    removeContact(id) {
      state = { ...state, settings: { ...state.settings, contacts: state.settings.contacts.filter(c => c.id !== id) } };
      persist(); emit();
    },

    reset() {
      state = structuredClone(seed);
      persist(); emit();
      try { localStorage.removeItem(ROUTE_KEY); } catch (e) {}
    },

    // ---- route persistence (survives refresh) ----
    getRoute() {
      try { return JSON.parse(localStorage.getItem(ROUTE_KEY)) || null; }
      catch (e) { return null; }
    },
    setRoute(r) {
      try { localStorage.setItem(ROUTE_KEY, JSON.stringify(r)); } catch (e) {}
    }
  };

  // ---------- derived helpers ----------
  Store.derive = {
    streak(moods) {
      if (!moods.length) return 0;
      const days = new Set(moods.map(m => new Date(m.ts).toDateString()));
      let n = 0; const d = new Date();
      // allow today OR yesterday to start the streak
      if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
      while (days.has(d.toDateString())) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
    last7(moods) {
      const out = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
        const dayMoods = moods.filter(m => new Date(m.ts).toDateString() === d.toDateString());
        const avg = dayMoods.length ? dayMoods.reduce((s, m) => s + m.score, 0) / dayMoods.length : null;
        out.push({ date: d, score: avg, count: dayMoods.length });
      }
      return out;
    },
    topTriggers(moods) {
      const counts = {};
      moods.forEach(m => (m.triggers || []).forEach(t => { counts[t] = (counts[t] || 0) + 1; }));
      return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    },
    todayMood(moods) {
      const today = new Date().toDateString();
      return moods.find(m => new Date(m.ts).toDateString() === today) || null;
    }
  };

  window.SerenoStore = Store;
})();
