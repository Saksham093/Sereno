/* ============================================================
   Sereno API client — talks to /api/index.php
   Token is kept in localStorage; every call sends it as a Bearer.
   All methods return parsed JSON or throw an Error with a clean message.
   ============================================================ */
(function () {
  const BASE = (window.SERENO_API_BASE || 'api/index.php');
  const TOKEN_KEY = 'sereno.token.v1';

  const getToken = () => {
    try { return localStorage.getItem(TOKEN_KEY) || null; } catch (e) { return null; }
  };
  const setToken = (t) => {
    try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch (e) {}
  };

  async function call(action, { method = 'POST', body = null } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;

    // Belt-and-braces: some shared hosts strip the Authorization header,
    // so also include the token in the JSON body for non-GET requests.
    let payload = body;
    if (token && method !== 'GET') {
      payload = { ...(body || {}), token };
    }

    const url = BASE + '?action=' + encodeURIComponent(action)
      + (token && method === 'GET' ? '&token=' + encodeURIComponent(token) : '');
    let res;
    try {
      res = await fetch(url, {
        method,
        headers,
        body: method === 'GET' || payload === null ? undefined : JSON.stringify(payload),
      });
    } catch (e) {
      throw new Error('Cannot reach the server. Check your connection.');
    }

    let data = {};
    try { data = await res.json(); } catch (e) {}

    if (!res.ok) {
      if (res.status === 401) setToken(null);
      throw new Error(data.error || 'Request failed (' + res.status + ').');
    }
    return data;
  }

  const Api = {
    getToken,
    isAuthed: () => !!getToken(),

    async register(email, name, password) {
      const d = await call('register', { body: { email, name, password } });
      setToken(d.token);
      return d.user;
    },
    async login(email, password) {
      const d = await call('login', { body: { email, password } });
      setToken(d.token);
      return d.user;
    },
    async logout() {
      try { await call('logout', { body: {} }); } catch (e) {}
      setToken(null);
    },

    bootstrap: () => call('bootstrap', { method: 'GET' }),
    saveProfile: (profile) => call('profile', { body: { profile } }),
    addMood: (m) => call('mood', { body: m }),
    addJournal: (prompt, text) => call('journal', { body: { prompt, text } }),
    deleteJournal: (id) => call('journal.delete', { body: { id } }),
    chat: (message) => call('chat', { body: { message } }),
    clearChat: () => call('chat.clear', { body: {} }),
    addContact: (name, phone) => call('contact', { body: { name, phone } }),
    deleteContact: (id) => call('contact.delete', { body: { id } }),

    _setToken: setToken, // exposed for tests
  };

  window.SerenoApi = Api;
})();
