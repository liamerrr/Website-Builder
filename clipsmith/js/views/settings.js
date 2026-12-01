"use strict";
/* =========================================================================
   Einstellungen
   ========================================================================= */
App.view('optionen', {
  title: 'Einstellungen', sub: 'KI, TikTok, Standards und Speicher',
  init() {
    // KI
    $('#setKey').value = AI.key; $('#setModel').value = AI.model;
    $('#setKeyShow').onclick = () => { const i = $('#setKey'); i.type = i.type === 'password' ? 'text' : 'password'; $('#setKeyShow').textContent = i.type === 'password' ? 'Zeigen' : 'Verbergen'; };
    $('#setKeySave').onclick = () => { store.set('aiKey', $('#setKey').value.trim()); store.set('aiModel', $('#setModel').value); App.emit('ai'); $('#setKeyMsg').textContent = AI.ready ? '✓ Gespeichert' : 'Schlüssel entfernt'; };
    $('#setModel').onchange = () => { store.set('aiModel', $('#setModel').value); App.emit('ai'); };
    $('#setKeyDel').onclick = () => { store.del('aiKey'); $('#setKey').value = ''; App.emit('ai'); $('#setKeyMsg').textContent = 'Schlüssel entfernt'; };
    $('#setKeyTest').onclick = async () => {
      store.set('aiKey', $('#setKey').value.trim()); store.set('aiModel', $('#setModel').value); App.emit('ai');
      $('#setKeyMsg').textContent = 'Teste …';
      try { const r = await AI.json('Reply with JSON only.', 'Say hello in German.', { type: 'object', additionalProperties: false, required: ['hello'], properties: { hello: { type: 'string' } } }, { maxTokens: 2000 }); $('#setKeyMsg').textContent = '✓ Verbindung klappt: „' + r.hello + '“'; }
      catch (e) { $('#setKeyMsg').textContent = '⚠ ' + e.message; }
    };
    // TikTok
    $('#setServer').value = TT.server; $('#setSecret').value = store.get('ttSecret', '');
    $('#setServerSave').onclick = async () => {
      store.set('ttServer', $('#setServer').value.trim()); store.set('ttSecret', $('#setSecret').value.trim());
      $('#setServerMsg').textContent = 'Prüfe …'; const s = await TT.check();
      $('#setServerMsg').textContent = !TT.server ? 'Kein Server – Teilen per Datei bleibt aktiv.' : s && s.error ? '⚠ ' + s.error : s && s.connected ? '✓ Verbunden mit TikTok' : '✓ Server erreichbar – jetzt „Mit TikTok verbinden“.';
    };
    $('#setTtLogin').onclick = () => { if (!TT.server) return toast('Erst die Server-Adresse eintragen.'); const m = $('#setServerMsg'); m.textContent = ''; const a = document.createElement('a'); a.href = TT.loginUrl(); a.target = '_blank'; a.rel = 'noopener'; a.className = 'btn small prim'; a.textContent = 'TikTok-Anmeldung öffnen'; m.append(a, ' Melde dich im neuen Tab an und komm dann hierher zurück.'); };
    $('#setTtLogout').onclick = () => TT.logout();
    App.on('tiktok', () => { $('#setTtLogout').hidden = !TT.connected; });
    addEventListener('focus', () => TT.server && App.current === 'optionen' && TT.check());
    // Standards
    $('#setStt').innerHTML = Object.entries(STT_MODELS).map(([k, v]) => `<option value="${k}">${v[0]} – ${v[1]}</option>`).join('');
    $('#setStt').value = store.get('sttModel', 'onnx-community/whisper-base');
    $('#setStt').onchange = e => { store.set('sttModel', e.target.value); $$('#trModel button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === e.target.value)); };
    $('#setTag').value = store.get('defTags', ''); $('#setTag').oninput = e => store.set('defTags', e.target.value);
    const th = store.get('theme', 'auto');
    $$('#setTheme button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.th === th); b.onclick = () => { setTheme(b.dataset.th); $$('#setTheme button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
    // Daten
    $('#setVoices').onclick = async () => {
      await refreshStored();
      if (!storedSet.size) return toast('Noch keine Stimmen gespeichert.');
      if (await confirmBox('Gespeicherte Stimmen', `Gespeichert: ${[...storedSet].map(voiceLabel).join(', ')}.<br><br>Alle löschen, um Speicher freizugeben? Sie werden bei Bedarf neu geladen.`, 'Alle löschen', true)) {
        for (const k of storedSet) await engine.remove(k); await refreshStored(); toast('Stimmen gelöscht'); this.enter();
      }
    };
    $('#setWipe').onclick = async () => { if (await confirmBox('Alle Projekte löschen?', 'Alle Videos, Voiceover und Transkripte werden endgültig von diesem Gerät gelöscht.', 'Alles löschen', true)) { await DB.clear(); toast('Alle Projekte gelöscht'); this.enter(); } };
  },
  async enter() {
    $('#setTtLogout').hidden = !TT.connected;
    const all = await DB.list(); let est = {}; try { est = await navigator.storage.estimate(); } catch {}
    $('#setStore').textContent = `${all.length} Projekte · ${mb(all.reduce((a, p) => a + (p.size || 0), 0))}${est.usage ? ` · insgesamt belegt (inkl. Stimmen & Modelle): ${mb(est.usage)}` : ''}${DB.ok ? '' : ' · ⚠ Datenbank nicht verfügbar (privates Fenster?) – Projekte gehen beim Schließen verloren'}`;
    if (TT.server) TT.check();
  }
});
function setTheme(t) {
  store.set('theme', t);
  if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
  App.emit('theme');
}
