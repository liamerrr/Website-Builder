"use strict";
/* =========================================================================
   Veröffentlichen auf TikTok
   1) Handy: Web-Share mit Datei → TikTok-App
   2) Computer: Download + Caption kopieren + TikTok Studio öffnen
   3) Direkt per Content Posting API über den eigenen Clipsmith-Server
   ========================================================================= */
const TT = {
  get server() { return (store.get('ttServer', '') || '').replace(/\/+$/, ''); },
  status: null,
  h() { const k = store.get('ttSecret', ''); return k ? { 'x-autolab-key': k } : {}; },
  async check() {
    if (!this.server) { this.status = null; App.emit('tiktok'); return null; }
    try { const r = await fetch(this.server + '/api/status', { headers: TT.h() }); this.status = await r.json(); }
    catch { this.status = { error: 'Server nicht erreichbar' }; }
    App.emit('tiktok'); return this.status;
  },
  get connected() { return !!(this.status && this.status.connected); },
  loginUrl() { const back = location.href.split('#')[0] + '#optionen'; return this.server + '/auth/start?return=' + encodeURIComponent(back); },
  async logout() { try { await fetch(this.server + '/api/logout', { method: 'POST', headers: TT.h() }); } catch {} await this.check(); },
  async creatorInfo() { const r = await fetch(this.server + '/api/creator-info', { method: 'POST', headers: TT.h() }); const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Creator-Info fehlgeschlagen'); return j; },
  async publish(blob, opts, onProg) {
    const q = new URLSearchParams({ mode: opts.mode, title: opts.title, privacy: opts.privacy || 'SELF_ONLY', comments: opts.comments ? '1' : '0', duet: opts.duet ? '1' : '0', stitch: opts.stitch ? '1' : '0', type: blob.type });
    onProg && onProg('Lade Video zum Server hoch …');
    const r = await fetch(this.server + '/api/publish?' + q, { method: 'POST', body: blob, headers: { ...TT.h(), 'content-type': blob.type || 'video/mp4' } });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Upload fehlgeschlagen (' + r.status + ')');
    for (let i = 0; i < 60; i++) {
      await sleep(3000);
      const s = await fetch(this.server + '/api/publish-status?id=' + encodeURIComponent(j.publish_id), { headers: TT.h() }).then(x => x.json()).catch(() => ({}));
      onProg && onProg('TikTok verarbeitet … ' + (s.status || ''));
      if (s.status === 'PUBLISH_COMPLETE' || s.status === 'SEND_TO_USER_INBOX') return { publishId: j.publish_id, state: s.status };
      if (s.status === 'FAILED') throw new Error('TikTok meldet: ' + (s.fail_reason || 'fehlgeschlagen'));
    }
    return { publishId: j.publish_id, state: 'PROCESSING' };
  }
};

async function openPublish(id) {
  const p = await DB.get(id); if (!p) return toast('Projekt nicht gefunden');
  const blob = await DB.getFile(p.id + ':video'); if (!blob) return toast('Video-Datei fehlt');
  const url = URL.createObjectURL(blob);
  const file = new File([blob], `${slug(p.title)}.${p.ext || 'mp4'}`, { type: blob.type || 'video/mp4' });
  const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  const tags = (p.hashtags && p.hashtags.length ? p.hashtags : defaultTags());
  const body = document.createElement('div');
  body.innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,200px) minmax(0,1fr);gap:18px;align-items:start" class="pubgrid">
    <video src="${url}" controls playsinline style="width:100%;aspect-ratio:9/16;border-radius:14px;background:#000"></video>
    <div>
      <label class="lab" for="pbCap">Beschreibung</label>
      <textarea class="inp" id="pbCap" rows="3" maxlength="2200" placeholder="Worum geht's in deinem Video?">${esc(p.caption || '')}</textarea>
      <label class="lab" for="pbTags">Hashtags</label>
      <input class="inp" id="pbTags" value="${esc(tags.map(t => '#' + t.replace(/^#/, '')).join(' '))}">
      <div class="row" style="margin-top:8px"><button class="btn small" id="pbAi">${ic('spark')}Mit KI schreiben</button><span class="hint" id="pbLen"></span></div>
      <div class="share-opts" style="margin-top:16px">
        <div class="sopt"><span class="ic">${ic('phone')}</span><div><b>${canShare ? 'Teilen → TikTok-App' : 'Teilen (am Handy)'}</b><p>${canShare ? 'Öffnet das Teilen-Menü deines Geräts – dort TikTok wählen. Die Beschreibung wird vorher kopiert.' : 'Dieses Gerät kann Videos nicht direkt teilen. Öffne Clipsmith am Handy oder nutze TikTok Studio.'}</p><button class="btn small prim" id="pbShare" ${canShare ? '' : 'disabled'}>${ic('share')}Teilen …</button></div></div>
        <div class="sopt"><span class="ic">${ic('globe')}</span><div><b>TikTok Studio (Computer)</b><p>Lädt das Video herunter, kopiert Beschreibung & Hashtags und öffnet TikTok Studio zum Hochladen.</p><a class="btn small dark" id="pbStudio" href="https://www.tiktok.com/tiktokstudio/upload" target="_blank" rel="noopener">${ic('upload')}Video speichern & TikTok Studio öffnen</a></div></div>
        <div class="sopt"><span class="ic">${ic('send')}</span><div><b>Direkt posten</b><p id="pbApiTxt">${TT.server ? (TT.connected ? `Verbunden als <b>${esc(TT.status.user && TT.status.user.display_name || 'TikTok-Konto')}</b>.` : 'Server eingetragen, aber nicht mit TikTok verbunden.') : 'Benötigt deinen Clipsmith-Server (Einstellungen → TikTok).'}</p>
          <div id="pbApi" ${TT.connected ? '' : 'hidden'}>
            <div class="row"><select class="sel" id="pbPrivacy" aria-label="Sichtbarkeit"><option value="SELF_ONLY">Nur ich</option></select>
              <label class="toggle" style="font-weight:500"><input type="checkbox" id="pbCom" checked> Kommentare</label></div>
            <div class="row" style="margin-top:8px"><button class="btn small prim" id="pbPost">${ic('send')}Jetzt posten</button><button class="btn small" id="pbDraft">Als Entwurf an TikTok</button></div>
          </div>
          ${TT.connected ? '' : `<a class="btn small" href="#optionen" id="pbSetup">Einrichten</a>`}
          <div class="ptext" id="pbMsg"></div></div></div>
      </div>
    </div></div>`;
  if (matchMedia('(max-width:700px)').matches) body.querySelector('.pubgrid').style.gridTemplateColumns = 'minmax(0,1fr)';
  const m = modal({ title: 'Veröffentlichen: ' + (p.title || 'Video'), body, wide: true, onClose: () => URL.revokeObjectURL(url) });
  const $b = s => body.querySelector(s);
  const fullText = () => { const cap = $b('#pbCap').value.trim(); const tg = $b('#pbTags').value.trim(); return (cap + (tg ? '\n\n' + tg : '')).trim(); };
  const upd = () => { $b('#pbLen').textContent = `${fullText().length} / 2200 Zeichen`; };
  const persist = async extra => { Object.assign(p, { caption: $b('#pbCap').value.trim(), hashtags: $b('#pbTags').value.split(/[\s,]+/).map(t => t.replace(/^#/, '')).filter(Boolean) }, extra || {}); await DB.put(p); };
  $b('#pbCap').oninput = upd; $b('#pbTags').oninput = upd; upd();
  $b('#pbAi').onclick = async () => {
    if (!AI.ready) { toast('Claude-Schlüssel in den Einstellungen hinterlegen.'); return; }
    $b('#pbAi').disabled = true; $b('#pbLen').textContent = 'KI schreibt …';
    try { const r = await AI.postMeta(p.text || p.title, /^[a-z\s.,!?']+$/i.test((p.text || '').slice(0, 80)) ? 'en' : 'de'); $b('#pbCap').value = r.caption; $b('#pbTags').value = r.hashtags.map(t => '#' + t.replace(/^#/, '')).join(' '); upd(); persist(); }
    catch (e) { $b('#pbLen').textContent = '⚠ ' + e.message; }
    finally { $b('#pbAi').disabled = false; }
  };
  $b('#pbShare').onclick = async () => {
    await copyText(fullText(), 'Beschreibung kopiert – in TikTok einfügen');
    try { await navigator.share({ files: [file], title: p.title, text: fullText() }); await persist({ status: 'gepostet', sharedAt: Date.now() }); toast('✓ Geteilt'); }
    catch (e) { if (e.name !== 'AbortError') toast('Teilen nicht möglich: ' + e.message); }
  };
  $b('#pbStudio').onclick = async () => {
    // Der Link selbst öffnet TikTok Studio in einem neuen Tab
    copyText(fullText(), 'Beschreibung & Hashtags kopiert'); await download(blob, file.name);
    const ok = await confirmBox('Hochgeladen?', 'Wenn du das Video in TikTok Studio veröffentlicht hast, markiere es hier als „Auf TikTok“ – so bleibt dein Dashboard aktuell.', 'Als veröffentlicht markieren');
    if (ok) { await persist({ status: 'gepostet', sharedAt: Date.now() }); toast('✓ Als veröffentlicht markiert'); }
  };
  if (TT.connected) {
    const msg = t => $b('#pbMsg').innerHTML = t;
    TT.creatorInfo().then(ci => {
      const opts = ci.privacy_level_options || ['SELF_ONLY'];
      const names = { PUBLIC_TO_EVERYONE: 'Öffentlich', MUTUAL_FOLLOW_FRIENDS: 'Freunde', FOLLOWER_OF_CREATOR: 'Follower', SELF_ONLY: 'Nur ich' };
      $b('#pbPrivacy').innerHTML = opts.map(o => `<option value="${o}">${names[o] || o}</option>`).join('');
      if (ci.max_video_post_duration_sec && p.duration > ci.max_video_post_duration_sec) msg(`⚠ Dein Konto erlaubt höchstens ${ci.max_video_post_duration_sec} s.`);
    }).catch(e => msg('⚠ ' + esc(e.message)));
    const go = async mode => {
      $b('#pbPost').disabled = $b('#pbDraft').disabled = true;
      try {
        const r = await TT.publish(blob, { mode, title: fullText(), privacy: $b('#pbPrivacy').value, comments: $b('#pbCom').checked }, t => msg(esc(t)));
        await persist({ status: mode === 'draft' ? 'entwurf_tiktok' : 'gepostet', sharedAt: Date.now(), tiktok: r });
        msg(mode === 'draft' ? '✓ An TikTok gesendet – öffne die TikTok-App, um den Entwurf fertigzustellen.' : '✓ Veröffentlicht! Es kann ein paar Minuten dauern, bis das Video sichtbar ist.');
      } catch (e) { msg('⚠ ' + esc(e.message)); }
      finally { $b('#pbPost').disabled = $b('#pbDraft').disabled = false; }
    };
    $b('#pbPost').onclick = () => go('direct'); $b('#pbDraft').onclick = () => go('draft');
  }
  const setup = $b('#pbSetup'); if (setup) setup.onclick = () => m.close();
}

App.view('publish', {
  title: 'Veröffentlichen', sub: 'Videos auf TikTok bringen',
  init() { App.on('projects', () => App.current === 'publish' && this.enter()); },
  async enter(data) {
    if (data && data.id) setTimeout(() => openPublish(data.id), 30);
    const vids = (await DB.list()).filter(p => p.kind === 'video');
    const g = $('#pubPick'); g.innerHTML = '';
    if (!vids.length) g.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>Noch keine Videos</b>Erstelle im Studio ein Video – danach kannst du es hier veröffentlichen.<div style="margin-top:12px"><a class="btn prim" href="#studio">${ic('film')}Zum Studio</a></div></div>`;
    vids.forEach(p => g.appendChild(projectCard(p, { compact: true, pick: x => openPublish(x.id) })));
    $('#pubApiInfo').innerHTML = TT.connected ? `Verbunden als <b>${esc(TT.status.user && TT.status.user.display_name || 'TikTok-Konto')}</b> – du kannst direkt posten.` : 'Mit eigenem Clipsmith-Server und TikTok-Entwickler-App kann Clipsmith direkt posten oder als Entwurf an TikTok senden.';
  }
});
