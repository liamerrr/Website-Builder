"use strict";
/* =========================================================================
   Dashboard & Bibliothek
   ========================================================================= */
const KIND = { video: ['Video', 'acc', 'film'], audio: ['Voiceover', 'ok', 'mic'], text: ['Transkript', 'warn', 'text'] };
const STATUS = { entwurf: ['Entwurf', ''], fertig: ['Fertig', 'ok'], gepostet: ['Auf TikTok', 'acc'], entwurf_tiktok: ['TikTok-Entwurf', 'warn'] };

function projectCard(p, { compact = false, pick = null } = {}) {
  const el = document.createElement('div');
  el.className = 'pcard ' + p.kind;
  const k = KIND[p.kind] || KIND.video; const s = STATUS[p.status] || STATUS.entwurf;
  el.innerHTML = `<div class="thumb" style="${p.kind !== 'video' ? `background:linear-gradient(135deg,${p.kind === 'audio' ? '#00b4ff,#6f3cff' : '#00c98a,#0080ff'})` : ''}">
      ${p.thumb ? `<img src="${p.thumb}" alt="">` : ic(k[2])}
      <span class="kind"><span class="pill ${k[1]}">${k[0]}</span></span>
      ${p.duration ? `<span class="dur">${mmss(p.duration)}</span>` : ''}
    </div>
    <div class="body"><b title="${esc(p.title)}">${esc(p.title || 'Ohne Titel')}</b>
      <div class="row" style="gap:6px"><span class="pill ${s[1]}">${s[0]}</span><small>${relTime(p.updated)}</small></div>
      ${compact ? '' : `<div class="acts"></div>`}
    </div>`;
  const open = () => pick ? pick(p) : openProject(p);
  el.querySelector('.thumb').onclick = open;
  if (!compact) {
    const acts = el.querySelector('.acts');
    const add = (icn, label, fn, cls = '') => { const b = document.createElement('button'); b.className = 'btn small ghost ' + cls; b.title = label; b.setAttribute('aria-label', label); b.innerHTML = ic(icn); b.onclick = e => { e.stopPropagation(); fn(); }; acts.appendChild(b); };
    add('play', 'Öffnen', open);
    if (p.kind === 'video') add('send', 'Auf TikTok veröffentlichen', () => openPublish(p.id));
    if (p.kind === 'video' && p.scenes) add('edit', 'Im Studio bearbeiten', () => App.go('studio', { project: p.id }));
    add('down', 'Herunterladen', () => downloadProject(p));
    add('trash', 'Löschen', async () => { if (await confirmBox('Projekt löschen?', `„${esc(p.title)}“ wird endgültig von diesem Gerät gelöscht.`, 'Löschen', true)) { await DB.remove(p.id); toast('Gelöscht'); } }, 'danger');
  }
  return el;
}
async function downloadProject(p) {
  const main = p.kind === 'video' ? 'video' : p.kind === 'audio' ? 'audio' : null;
  if (main) { const b = await DB.getFile(p.id + ':' + main); if (!b) return toast('Datei nicht gefunden'); download(b, `${slug(p.title)}.${p.ext || (main === 'audio' ? 'wav' : 'webm')}`); }
  else download(new Blob([p.text || ''], { type: 'text/plain;charset=utf-8' }), slug(p.title) + '.txt');
}
async function openProject(p) {
  if (p.kind === 'text') { App.go('transcribe', { project: p.id }); return; }
  const key = p.kind === 'video' ? 'video' : 'audio';
  const blob = await DB.getFile(p.id + ':' + key); if (!blob) return toast('Datei nicht gefunden');
  const url = URL.createObjectURL(blob);
  const body = document.createElement('div');
  body.innerHTML = p.kind === 'video'
    ? `<div style="display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:18px;align-items:start" class="pv"><video src="${url}" controls playsinline style="width:100%;aspect-ratio:9/16;border-radius:14px;background:#000"></video><div class="meta"></div></div>`
    : `<audio src="${url}" controls style="width:100%"></audio><div class="meta" style="margin-top:14px"></div>`;
  const meta = body.querySelector('.meta');
  meta.innerHTML = `<div class="stack">
    <div><span class="hint">Erstellt</span><div>${new Date(p.created).toLocaleString('de-DE')}</div></div>
    <div><span class="hint">Länge · Größe</span><div>${mmss(p.duration)} · ${mb(p.size || blob.size)} · ${(p.ext || '').toUpperCase()}</div></div>
    ${p.voice ? `<div><span class="hint">Stimme</span><div>${esc(p.voice)}</div></div>` : ''}
    ${p.caption ? `<div><span class="hint">Caption</span><div>${esc(p.caption)}</div></div>` : ''}
    ${p.text ? `<div><span class="hint">Text</span><div style="max-height:180px;overflow:auto;font-size:13px;color:var(--ink2);white-space:pre-wrap">${esc(p.text)}</div></div>` : ''}
    ${p.tiktok && p.tiktok.publishId ? `<div><span class="hint">TikTok</span><div class="mono" style="font-size:12px">${esc(p.tiktok.publishId)} · ${esc(p.tiktok.state || '')}</div></div>` : ''}
  </div>`;
  const s = window.matchMedia('(max-width:700px)').matches; if (s && body.querySelector('.pv')) body.querySelector('.pv').style.gridTemplateColumns = 'minmax(0,1fr)';
  const actions = [{ label: ic('down') + 'Herunterladen', onClick: () => { downloadProject(p); return false; } }];
  if (p.kind === 'video') {
    if (p.scenes) actions.push({ label: ic('edit') + 'Bearbeiten', onClick: () => App.go('studio', { project: p.id }) });
    actions.push({ label: ic('send') + 'Veröffentlichen', cls: 'prim', onClick: () => { setTimeout(() => openPublish(p.id), 50); } });
  } else actions.push({ label: ic('film') + 'Video daraus machen', cls: 'prim', onClick: () => App.go('studio', { text: p.text, title: p.title }) });
  modal({ title: p.title || 'Projekt', body, actions, wide: p.kind === 'video', onClose: () => URL.revokeObjectURL(url) });
}

/* ---------- Dashboard ---------- */
App.view('dashboard', {
  title: 'Dashboard', sub: 'Überblick über deine Videos',
  init() { App.on('projects', () => { if (App.current === 'dashboard') this.enter(); }); },
  async enter() {
    const all = await DB.list();
    const vids = all.filter(p => p.kind === 'video');
    const week = Date.now() - 7 * 86400000;
    $('#kVideos').textContent = vids.length;
    $('#kVideosSub').textContent = `${all.length} Projekte insgesamt`;
    $('#kWeek').textContent = all.filter(p => p.created > week).length;
    const prevWeek = all.filter(p => p.created <= week && p.created > week - 7 * 86400000).length;
    $('#kWeekSub').textContent = prevWeek ? `Vorwoche: ${prevWeek}` : 'Projekte';
    const totalDur = vids.reduce((a, p) => a + (p.duration || 0), 0);
    $('#kDur').textContent = mmss(totalDur);
    const posted = all.filter(p => p.status === 'gepostet' || p.status === 'entwurf_tiktok').length;
    $('#kPosted').textContent = posted;
    $('#kPostedSub').textContent = vids.length ? `${Math.round(posted / vids.length * 100)} % deiner Videos` : 'auf TikTok';
    const h = new Date().getHours();
    $('#helloTitle').textContent = (h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend') + (all.length ? ' 👋' : ' – willkommen bei Clipsmith');
    $('#helloSub').textContent = all.length ? `Du hast ${vids.length} Video${vids.length === 1 ? '' : 's'} und ${all.length - vids.length} weitere Projekte. Was erstellen wir heute?` : 'Erstelle Voiceover, Untertitel und komplette Kurzvideos – alles im Browser.';
    // Videos
    const box = $('#dashVideos'); box.innerHTML = '';
    if (!vids.length) box.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>Noch keine Videos</b>Starte mit „Neues Video“ – die KI schreibt Skript und Szenen, Clipsmith vertont und schneidet.<div style="margin-top:12px"><a class="btn prim" href="#studio">${ic('spark')}Erstes Video erstellen</a></div></div>`;
    vids.slice(0, 6).forEach(p => box.appendChild(projectCard(p)));
    // Zuletzt
    const rec = $('#dashRecent');
    rec.innerHTML = all.length ? '' : '<p class="hint" style="margin:0">Noch nichts bearbeitet.</p>';
    if (all.length) {
      const t = document.createElement('table'); t.className = 'table';
      t.innerHTML = '<tbody>' + all.slice(0, 6).map(p => `<tr data-id="${p.id}" style="cursor:pointer"><td><span class="pill ${KIND[p.kind][1]}">${KIND[p.kind][0]}</span></td><td style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.title)}</td><td class="hint" style="text-align:right;white-space:nowrap">${relTime(p.updated)}</td></tr>`).join('') + '</tbody>';
      t.querySelectorAll('tr').forEach(tr => tr.onclick = () => openProject(all.find(p => p.id === tr.dataset.id)));
      rec.appendChild(t);
    }
    this.chart(all);
    this.storage(all);
    const tb = $('#dashTpls');
    if (!tb.childElementCount) VIDEO_TEMPLATES.filter(t => t.fun).slice(0, 6).forEach(t => tb.appendChild(templateCard(t, x => App.go('studio', { template: x.id }), { compact: true })));
  },
  chart(all) {
    const days = 14, today = new Date(); today.setHours(0, 0, 0, 0);
    const buckets = Array.from({ length: days }, (_, i) => ({ d: new Date(today.getTime() - (days - 1 - i) * 86400000), v: 0, a: 0, x: 0 }));
    for (const p of all) { const i = Math.floor((p.created - buckets[0].d.getTime()) / 86400000); if (i >= 0 && i < days) buckets[i][p.kind === 'video' ? 'v' : p.kind === 'audio' ? 'a' : 'x']++; }
    const max = Math.max(1, ...buckets.map(b => b.v + b.a + b.x));
    const W = 420, H = 150, pad = 18, bw = (W - 8) / days;
    const acc = cssVar('--acc'), ok = cssVar('--ok'), warn = cssVar('--warn'), line = cssVar('--line'), ink3 = cssVar('--ink3');
    let s = `<line x1="0" x2="${W}" y1="${H - pad}" y2="${H - pad}" stroke="${line}"/>`;
    buckets.forEach((b, i) => {
      let y = H - pad; const x = 4 + i * bw + bw * 0.18, w = bw * 0.64;
      for (const [val, col] of [[b.v, acc], [b.a, ok], [b.x, warn]]) { if (!val) continue; const h = val / max * (H - pad - 14); y -= h; s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${col}"><title>${b.d.toLocaleDateString('de-DE')}: ${val}</title></rect>`; }
      if (i % 2 === 1 || i === days - 1) s += `<text x="${x + w / 2}" y="${H - 4}" font-size="9" text-anchor="middle" fill="${ink3}">${b.d.getDate()}.${b.d.getMonth() + 1}.</text>`;
    });
    $('#actChart').innerHTML = s;
    $('#actLegend').innerHTML = `<span><span class="dot" style="display:inline-block;background:${acc}"></span> Videos</span><span><span class="dot" style="display:inline-block;background:${ok}"></span> Voiceover</span><span><span class="dot" style="display:inline-block;background:${warn}"></span> Transkripte</span>`;
  },
  async storage(all) {
    const used = all.reduce((a, p) => a + (p.size || 0), 0);
    let quota = 0; try { const e = await navigator.storage.estimate(); quota = e.quota || 0; } catch {}
    $('#storeTxt').textContent = `${mb(used)} Projekte${quota ? ' · ' + mb(quota) + ' verfügbar' : ''}`;
    $('#storeBar').style.width = quota ? Math.min(100, Math.max(1, used / quota * 100)) + '%' : '2%';
  }
});

/* ---------- Bibliothek ---------- */
App.view('library', {
  title: 'Bibliothek', sub: 'Alle Videos, Voiceover und Transkripte',
  f: 'all',
  init() {
    App.on('projects', () => { if (App.current === 'library') this.enter(); });
    $('#libSearch').oninput = () => this.enter();
    $('#libSort').onchange = () => this.enter();
    $$('#libFilter button').forEach(b => b.onclick = () => { this.f = b.dataset.f; $$('#libFilter button').forEach(x => x.setAttribute('aria-pressed', x === b)); this.enter(); });
    $('#libExport').onclick = async () => {
      const all = await DB.list();
      const rows = [['Titel', 'Typ', 'Status', 'Länge (s)', 'Erstellt', 'Caption'], ...all.map(p => [p.title, KIND[p.kind][0], (STATUS[p.status] || STATUS.entwurf)[0], Math.round(p.duration || 0), new Date(p.created).toLocaleString('de-DE'), p.caption || ''])];
      download(new Blob(['﻿' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')], { type: 'text/csv;charset=utf-8' }), 'clipsmith-projekte.csv');
    };
  },
  async enter() {
    let all = await DB.list(); const q = $('#libSearch').value.trim().toLowerCase();
    if (this.f !== 'all') all = all.filter(p => p.kind === this.f);
    if (q) all = all.filter(p => (p.title + ' ' + (p.text || '') + ' ' + (p.caption || '')).toLowerCase().includes(q));
    const so = $('#libSort').value;
    all.sort(so === 'old' ? (a, b) => a.created - b.created : so === 'long' ? (a, b) => (b.duration || 0) - (a.duration || 0) : so === 'name' ? (a, b) => (a.title || '').localeCompare(b.title || '') : (a, b) => b.updated - a.updated);
    const g = $('#libGrid'); g.innerHTML = '';
    if (!all.length) g.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>${q || this.f !== 'all' ? 'Nichts gefunden' : 'Bibliothek ist leer'}</b>${q || this.f !== 'all' ? 'Andere Suche oder anderen Filter probieren.' : 'Alles, was du erstellst und speicherst, erscheint hier.'}</div>`;
    all.forEach(p => g.appendChild(projectCard(p)));
  }
});
