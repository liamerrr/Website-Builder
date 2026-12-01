"use strict";
/* =========================================================================
   AUTOLAB – Kern: Hilfen, Speicher, Projekt-Datenbank, Navigation
   ========================================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fmt = (n, d = 2) => Number(n).toFixed(d).replace('.', ',');
const mmss = t => { t = Math.max(0, t || 0); const m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + String(s).padStart(2, '0'); };
const mb = b => b >= 1048576 ? (b / 1048576).toFixed(b >= 10485760 ? 0 : 1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const store = {
  get(k, d) { try { const v = localStorage.getItem('autolab.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('autolab.' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('autolab.' + k); } catch {} }
};

let toastT;
function toast(msg, ms = 2800) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
}
function loadScript(src) {
  return new Promise((res, rej) => {
    if ([...document.scripts].some(s => s.src === src && s.dataset.loaded)) return res();
    const s = document.createElement('script'); s.src = src; s.crossOrigin = 'anonymous';
    s.onload = () => { s.dataset.loaded = 1; res(); };
    s.onerror = () => { s.remove(); rej(new Error('Konnte ' + src.split('/')[2] + ' nicht laden – Internetverbindung prüfen')); };
    document.head.appendChild(s);
  });
}
/* ---------- Claude-Ansicht (Artifact): Fähigkeiten der Umgebung ----------
   In claude.ai läuft Clipsmith in einem geschützten Rahmen: Downloads gehen nur über
   die „downloads“-Fähigkeit, KI-Anfragen über „sample“ (dein Claude-Konto). */
const HOST = { inClaude: !!(window.claude && window.claude.use), downloads: null, sample: null };
if (HOST.inClaude) {
  window.claude.use('downloads').then(d => { HOST.downloads = d; }).catch(() => {});
  window.claude.use('sample').then(s => { HOST.sample = s; App.emit('ai'); }).catch(() => {});
}
const SAVE_OK = /\.(gif|png|jpe?g|webp|mp4|webm|mov|txt|json|md|docx|pptx|epub|csv|ttf|html|svg|pdf|xlsx|zip)$/i;
async function download(blob, name) {
  if (HOST.inClaude) {
    if (!HOST.downloads) return toast('Speichern ist in dieser Ansicht nicht möglich.');
    // Dateitypen, die Claude nicht direkt speichert (WAV, SRT, VTT), kommen in ein ZIP
    if (!SAVE_OK.test(name)) { blob = await zipStore([{ name, blob }]); name = name.replace(/\.[^.]+$/, '') + '.zip'; }
    try { await HOST.downloads.save({ filename: name, data: blob }); }
    catch (e) {
      if (e && e.code === 'declined') return;
      toast(e && e.code === 'host_unavailable' ? 'Diese App kann keine Dateien speichern – öffne Clipsmith im Browser.' : 'Speichern nicht möglich (' + ((e && e.code) || 'Fehler') + ').', 4000);
    }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
/** Minimaler ZIP-Packer (ohne Kompression) */
async function zipStore(files) {
  const crcT = zipStore.t || (zipStore.t = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }));
  const enc = new TextEncoder(); const parts = [], central = []; let off = 0;
  const d = new Date(); const dt = ((d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate()) & 0xffff, tm = (d.getHours() << 11 | d.getMinutes() << 5 | (d.getSeconds() >> 1)) & 0xffff;
  for (const f of files) {
    const data = new Uint8Array(await f.blob.arrayBuffer()), nm = enc.encode(f.name);
    let crc = 0xffffffff; for (let i = 0; i < data.length; i++) crc = crcT[(crc ^ data[i]) & 0xff] ^ (crc >>> 8); crc = (crc ^ 0xffffffff) >>> 0;
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(12, tm, true); c.setUint16(14, dt, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    parts.push(h.buffer, nm, data); central.push(c.buffer, nm); off += 30 + nm.length + data.length;
  }
  const csize = central.reduce((a, b) => a + b.byteLength, 0);
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, e.buffer], { type: 'application/zip' });
}
function slug(t, max = 36) {
  return (t || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, max) || 'clipsmith';
}
async function copyText(t, msg = 'Kopiert') {
  try { await navigator.clipboard.writeText(t); toast(msg); return true; }
  catch { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(msg); } catch { toast('Kopieren nicht möglich'); } ta.remove(); }
}
function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function relTime(ts) {
  const d = (Date.now() - ts) / 1000;
  if (d < 60) return 'gerade eben'; if (d < 3600) return `vor ${Math.floor(d / 60)} Min.`;
  if (d < 86400) return `vor ${Math.floor(d / 3600)} Std.`; if (d < 86400 * 7) return `vor ${Math.floor(d / 86400)} Tag${d >= 172800 ? 'en' : ''}`;
  return new Date(ts).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function bindDrop(el, onFile) {
  const inp = el.querySelector('input[type=file]');
  ['dragenter', 'dragover'].forEach(e => el.addEventListener(e, ev => { ev.preventDefault(); el.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(e => el.addEventListener(e, ev => { ev.preventDefault(); el.classList.remove('over'); }));
  el.addEventListener('drop', ev => { const f = ev.dataTransfer.files[0]; if (f) onFile(f); });
  if (inp) inp.addEventListener('change', () => { const f = inp.files[0]; if (f) onFile(f); inp.value = ''; });
}

/* ---------- Symbole (Lucide-Stil, eigene Pfade) ---------- */
const ICON = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  wave: '<path d="M3 10v4M7 7v10M11 4v16M15 8v8M19 10v4"/>',
  text: '<path d="M4 6h16M4 12h10M4 18h13"/>',
  film: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4"/>',
  send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" stroke="none"/>',
  down: '<path d="M12 3v12M6 11l6 6 6-6M4 21h16"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  upload: '<path d="M12 21V9M6 13l6-6 6 6M4 3h16"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h4"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'
};
const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ''}</svg>`;

/* =========================================================================
   Projekt-Datenbank (IndexedDB): Metadaten + Dateien getrennt
   ========================================================================= */
const DB = {
  _db: null, mem: { projects: new Map(), files: new Map() }, ok: true,
  open() {
    if (this._db) return Promise.resolve(this._db);
    return new Promise(res => {
      let req;
      try { req = indexedDB.open('autolab', 1); } catch { this.ok = false; return res(null); }
      req.onupgradeneeded = () => { const d = req.result; d.createObjectStore('projects', { keyPath: 'id' }); d.createObjectStore('files'); };
      req.onsuccess = () => { this._db = req.result; res(this._db); };
      req.onerror = () => { this.ok = false; res(null); };
    });
  },
  async tx(store, mode, fn) {
    const d = await this.open();
    if (!d) return fn(null);
    return new Promise((res, rej) => {
      const t = d.transaction(store, mode); const s = t.objectStore(store); let out;
      Promise.resolve(fn(s)).then(v => out = v);
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('Speichern abgebrochen (Speicher voll?)'));
    });
  },
  req: r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }),
  async list() {
    const all = await this.tx('projects', 'readonly', s => s ? this.req(s.getAll()) : [...this.mem.projects.values()]);
    return (await all || []).sort((a, b) => b.updated - a.updated);
  },
  async get(id) { return this.tx('projects', 'readonly', s => s ? this.req(s.get(id)) : this.mem.projects.get(id)); },
  async put(p) { p.updated = Date.now(); p.created = p.created || p.updated; await this.tx('projects', 'readwrite', s => s ? s.put(p) : this.mem.projects.set(p.id, p)); App.emit('projects'); return p; },
  async putFile(key, blob) { await this.tx('files', 'readwrite', s => s ? s.put(blob, key) : this.mem.files.set(key, blob)); },
  async getFile(key) { return this.tx('files', 'readonly', s => s ? this.req(s.get(key)) : this.mem.files.get(key)); },
  async remove(id) {
    const p = await this.get(id);
    await this.tx('files', 'readwrite', s => { for (const k of (p && p.files) || []) s ? s.delete(id + ':' + k) : this.mem.files.delete(id + ':' + k); });
    await this.tx('projects', 'readwrite', s => s ? s.delete(id) : this.mem.projects.delete(id));
    App.emit('projects');
  },
  /** Projekt mit Dateien speichern. files = {video: Blob, audio: Blob, ...} */
  async save(meta, files = {}) {
    const p = Object.assign({ id: uid(), status: 'entwurf' }, meta);
    p.files = [...new Set([...(p.files || []), ...Object.keys(files).filter(k => files[k])])];
    p.size = 0;
    for (const [k, b] of Object.entries(files)) if (b) await this.putFile(p.id + ':' + k, b);
    for (const k of p.files) { const b = files[k] || await this.getFile(p.id + ':' + k); if (b) p.size += b.size || 0; }
    return this.put(p);
  },
  async clear() {
    await this.tx('files', 'readwrite', s => s ? s.clear() : this.mem.files.clear());
    await this.tx('projects', 'readwrite', s => s ? s.clear() : this.mem.projects.clear());
    App.emit('projects');
  }
};

/* =========================================================================
   App-Gerüst: Ereignisse, Ansichten, Navigation
   ========================================================================= */
const App = {
  views: {}, current: null, listeners: {},
  on(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); },
  emit(ev, data) { (this.listeners[ev] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } }); },
  view(name, def) { this.views[name] = def; },
  /** Daten zwischen Ansichten weiterreichen, z. B. Transkript → Studio */
  handoff: null,
  go(name, data) { if (data !== undefined) this.handoff = { to: name, data }; if (location.hash === '#' + name) this.route(); else location.hash = '#' + name; },
  /** Kurzadressen, die auf eine Ansicht zeigen */
  alias: { untertitel: 'transcribe' },
  route() {
    // Adressen ohne „/“ (#studio) – alte Links mit „#/studio“ funktionieren weiter
    let name = (location.hash.match(/^#\/?([\w-]+)/) || [])[1] || 'dashboard';
    this.hint = this.alias[name] ? name : null; name = this.alias[name] || name;
    const v = this.views[name] || this.views.dashboard; const key = this.views[name] ? name : 'dashboard';
    $$('.view').forEach(el => el.hidden = el.id !== 'v-' + key);
    $$('.nav a').forEach(a => a.setAttribute('aria-current', a.dataset.view === key ? 'page' : 'false'));
    $('#pageTitle').textContent = v.title; $('#pageSub').textContent = v.sub || '';
    document.title = (key === 'dashboard' ? '' : v.title + ' · ') + 'Clipsmith';
    $('.side').classList.remove('open'); $('#scrim').hidden = true;
    if (this.current && this.current !== key && this.views[this.current].leave) this.views[this.current].leave();
    if (!v._init) { v._init = true; v.init && v.init(); }
    this.current = key;
    let hd = null; if (this.handoff && this.handoff.to === key) { hd = this.handoff.data; this.handoff = null; }
    v.enter && v.enter(hd);
    window.scrollTo(0, 0);
  }
};

/* ---------- Modal ---------- */
function modal({ title, body, actions = [], wide = false, onClose }) {
  const d = document.createElement('dialog');
  if (wide) d.style.width = 'min(980px, calc(100vw - 24px))';
  d.innerHTML = `<div class="dlg"><header><h3>${esc(title)}</h3><button class="iconbtn" data-x aria-label="Schließen">${ic('x')}</button></header><div class="bd"></div>${actions.length ? '<footer></footer>' : ''}</div>`;
  const bd = d.querySelector('.bd'); if (typeof body === 'string') bd.innerHTML = body; else bd.appendChild(body);
  const close = () => { d.close(); };
  d.addEventListener('close', () => { onClose && onClose(); d.remove(); });
  d.querySelector('[data-x]').onclick = close;
  d.addEventListener('click', e => { if (e.target === d) close(); });
  const ft = d.querySelector('footer');
  actions.forEach(a => { const b = document.createElement('button'); b.className = 'btn ' + (a.cls || ''); b.innerHTML = a.label; b.onclick = async () => { const r = a.onClick ? await a.onClick(d) : null; if (r !== false) close(); }; ft.appendChild(b); });
  document.body.appendChild(d); d.showModal();
  return { el: d, body: bd, close };
}
function confirmBox(title, text, okLabel = 'OK', danger = false) {
  return new Promise(res => {
    let ok = false;
    modal({ title, body: `<p style="margin:0;color:var(--ink2)">${text}</p>`, actions: [{ label: 'Abbrechen' }, { label: okLabel, cls: danger ? 'dark danger' : 'prim', onClick: () => { ok = true; } }], onClose: () => res(ok) });
  });
}
