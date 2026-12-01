"use strict";
/* =========================================================================
   App-Start: Symbole, Navigation, Statusanzeigen
   ========================================================================= */
(function start() {
  // Symbole einsetzen
  $$('[data-ic]').forEach(el => { el.outerHTML = ic(el.dataset.ic); });
  // Thema
  const th = store.get('theme', 'auto'); if (th !== 'auto') document.documentElement.dataset.theme = th;
  $('#themeBtn').onclick = () => {
    const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(dark ? 'light' : 'dark');
  };
  App.on('theme', () => { App.current && App.views[App.current].enter && ['dashboard', 'voice'].includes(App.current) && App.views[App.current].enter(); });
  // Mobile Navigation
  $('#menuBtn').onclick = () => { $('#side').classList.add('open'); $('#scrim').hidden = false; };
  $('#scrim').onclick = () => { $('#side').classList.remove('open'); $('#scrim').hidden = true; };
  // Status-Chips
  App.on('engine', ({ s, msg }) => { $('#engineDot').className = 'dot ' + ({ ok: 'ok', busy: 'busy', err: 'err' }[s] || ''); $('#engineText').textContent = msg; });
  const aiState = () => {
    const on = AI.ready; $('#aiDot').className = 'dot ' + (on ? 'ok' : ''); $('#aiText').textContent = on ? (AI.viaClaude ? 'KI: über Claude-Konto' : 'KI: Claude verbunden') : 'KI: nicht verbunden';
    const pill = $('#aiPill'); pill.className = 'pill ' + (on ? 'ok' : ''); pill.textContent = on ? (AI.viaClaude ? 'über dein Claude-Konto' : 'aktiv') : 'nicht verbunden';
  };
  App.on('ai', aiState); aiState();
  App.on('tiktok', () => {
    const c = TT.connected, err = TT.status && TT.status.error;
    $('#ttDot').className = 'dot ' + (c ? 'ok' : err ? 'err' : '');
    $('#ttText').textContent = c ? 'TikTok: direkt verbunden' : err ? 'TikTok: Server offline' : 'TikTok: teilen per Datei';
    const pill = $('#ttPill'); pill.className = 'pill ' + (c ? 'ok' : err ? 'err' : ''); pill.textContent = c ? 'direkt verbunden' : err ? 'Server offline' : 'Teilen per Datei';
  });
  // Projektanzahl in der Seitenleiste
  const count = async () => { const all = await DB.list(); $('#libCount').textContent = all.length; };
  App.on('projects', count); count();
  addEventListener('hashchange', () => App.route());
  App.route();
  if (TT.server) TT.check();
  // Speicher dauerhaft anfragen, damit der Browser Projekte nicht automatisch löscht
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
})();
