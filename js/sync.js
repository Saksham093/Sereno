/* ============================================================
   Sereno sync — connects the local SerenoStore to the PHP backend.

   Strategy: optimistic local-first. The UI reads/writes SerenoStore
   exactly as before (instant, offline-tolerant). This layer:
     - hydrates the store from /bootstrap after login,
     - mirrors each mutation to the server,
     - reconciles server-assigned ids where it matters.

   If the network fails, the local copy still works and the user isn't
   blocked; the change is simply not yet on the server.
   ============================================================ */
(function () {
  const Store = window.SerenoStore;
  const Api = window.SerenoApi;
  if (!Store || !Api) return;

  let online = true;
  const setOnline = (v) => { online = v; };

  async function hydrate() {
    const data = await Api.bootstrap();
    Store.update((s) => ({
      ...s,
      profile: { ...s.profile, ...(data.user.profile || {}), name: data.user.name, onboarded: !!(data.user.profile && data.user.profile.onboarded) },
      moods: data.moods || [],
      journal: data.journal || [],
      chats: data.chats || [],
      settings: { ...s.settings, contacts: data.contacts || [] },
    }));
    return data;
  }

  /* Wrap selected Store mutators so they also hit the API. We keep the
     original local behaviour and fire the network call in the background. */
  const Sync = {
    online: () => online,

    async register(email, name, password) {
      const user = await Api.register(email, name, password);
      await hydrate();
      return user;
    },
    async login(email, password) {
      await Api.login(email, password);
      return hydrate();
    },
    async logout() {
      await Api.logout();
      Store.reset();
    },
    hydrate,

    saveProfile(profile) {
      Store.setProfile(profile);
      Api.saveProfile(Store.get().profile).catch(() => setOnline(false));
    },

    completeOnboarding(p) {
      Store.completeOnboarding(p);
      Api.saveProfile(Store.get().profile).catch(() => setOnline(false));
    },

    addMood(m) {
      const local = Store.addMood(m);
      Api.addMood({ score: m.score, label: m.label || '', triggers: m.triggers || [], note: m.note || '' })
        .then((d) => { if (d.mood) reconcile('moods', local.id, d.mood.id); })
        .catch(() => setOnline(false));
      return local;
    },

    addJournal(j) {
      const local = Store.addJournal(j);
      Api.addJournal(j.prompt || '', j.text)
        .then((d) => { if (d.entry) reconcile('journal', local.id, d.entry.id); })
        .catch(() => setOnline(false));
      return local;
    },
    deleteJournal(id) {
      Store.deleteJournal(id);
      if (typeof id === 'number') Api.deleteJournal(id).catch(() => setOnline(false));
    },

    /* Chat goes through the server so the AI key stays server-side.
       Returns the assistant reply text. */
    async sendChat(message) {
      Store.addChat('user', message);
      try {
        const d = await Api.chat(message);
        Store.addChat('assistant', d.reply.content);
        return { reply: d.reply.content, crisis: d.crisis };
      } catch (e) {
        const fb = localFallback(message);
        Store.addChat('assistant', fb.reply);
        return fb;
      }
    },
    clearChat() {
      Store.clearChat();
      Api.clearChat().catch(() => setOnline(false));
    },

    addContact(c) {
      Store.addContact(c);
      Api.addContact(c.name, c.phone).catch(() => setOnline(false));
    },
    removeContact(id) {
      Store.removeContact(id);
      if (typeof id === 'number') Api.deleteContact(id).catch(() => setOnline(false));
    },
  };

  function reconcile(key, oldId, newId) {
    Store.update((s) => ({
      ...s,
      [key]: s[key].map((row) => (row.id === oldId ? { ...row, id: newId } : row)),
    }));
  }

  const CRISIS_RE = /(kill myself|end my life|suicid|don'?t want to live|want to die|hurt myself|self.?harm|no reason to live|better off dead)/i;
  function localFallback(message) {
    const crisis = CRISIS_RE.test(message);
    if (crisis) return { crisis: true, reply: "I'm really glad you told me. What you're feeling matters, and you deserve support right now — please call Tele-MANAS at 14416, they're kind and there 24/7. I'm here with you too." };
    if (/panic|anx|scared|fail|behind|can'?t|overwhelm|stress|tired/i.test(message))
      return { crisis: false, reply: "That sounds genuinely heavy, and it makes sense to feel this way. Let's not fix it all at once — could we try three slow breaths, then look at just the next small step?" };
    return { crisis: false, reply: "I hear you, and thank you for sharing that. Tell me a little more about what today has felt like — I'm listening." };
  }

  window.SerenoSync = Sync;
})();
