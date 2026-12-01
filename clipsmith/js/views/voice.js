"use strict";
/* =========================================================================
   KI-Stimmen (Voiceover)
   ========================================================================= */
const TEMPLATES = [
  ['Fakten-Hook', 'Wusstest du, dass Oktopusse drei Herzen haben? [pause]\nUnd das ist noch nicht mal das Verrückteste.\nIhr Blut ist blau – und jeder ihrer acht Arme kann selbstständig Entscheidungen treffen.\n\nFolg mir für mehr Fakten, die keiner kennt!'],
  ['Story-Zeit', 'Das ist die Geschichte, wie ich aus Versehen auf einer fremden Hochzeit gelandet bin.\nEs war Samstag, ich hatte einen Anzug an, und das Navi hat mich zur falschen Kirche geschickt. [pause]\nUnd das Schlimmste? Ich habe eine Rede gehalten.\n\nTeil zwei kommt morgen.'],
  ['POV', 'POV: Du hast genau eine Stunde Zeit für die Präsentation, die du seit zwei Wochen vor dir herschiebst. [pause]\nUnd dein Laptop sagt: Updates werden installiert.'],
  ['Produkt-Review', 'Dieses kleine Teil für zwölf Euro hat meinen Schreibtisch komplett verändert.\nKeine Kabel mehr, kein Chaos, und es sieht auch noch gut aus.\nLink ist in meiner Bio.'],
  ['Tutorial', 'So machst du in dreißig Sekunden den perfekten Kaffee ohne Maschine.\nSchritt eins: Wasser auf zweiundneunzig Grad erhitzen.\nSchritt zwei: Fünfzehn Gramm Kaffee, grob gemahlen.\nSchritt drei: Vier Minuten ziehen lassen, dann langsam abgießen. [pause]\nFertig. Speicher dir das!'],
  ['Dialog (2 Stimmen)', 'A: Hast du schon das neue Update gesehen?\nB: Nein, was ist neu?\nA: Alles. Wirklich alles.\nB: [pause] Auch die Farbe von dem Knopf?\nA: Besonders die Farbe von dem Knopf.', true],
  ['Gefühle (Thorsten)', '[neutral] Okay. Ganz ruhig bleiben.\n[wütend] Wer hat meinen Döner aus dem Kühlschrank gegessen?!\n[flüstern] Ich weiß, dass du es warst.\n[müde] Ach, egal. Ich geh schlafen.', false, 'de_DE-thorsten_emotional-medium'],
  ['English hook', 'Stop scrolling. [pause]\nThis is the one trick that saved me three hours every single week.\nYou write everything down the night before. That is it.\nFollow for more simple habits that actually work.', false, 'en_US-ryan-high'],
];
const PRESETS = {
  normal: { tempo: 1, pitch: 1, expr: 1, fx: 'none' }, hype: { tempo: 1.18, pitch: 1.06, expr: 1.25, fx: 'none' },
  erzaehler: { tempo: 0.92, pitch: 0.95, expr: 0.9, fx: 'hall' }, doku: { tempo: 0.95, pitch: 0.92, expr: 0.7, fx: 'none' },
  chipmunk: { tempo: 1.1, pitch: 1.55, expr: 1.1, fx: 'none' }, monster: { tempo: 0.9, pitch: 0.66, expr: 1, fx: 'hall' }
};
let allVoices = null, storedSet = new Set();
async function refreshStored() {
  try { storedSet = new Set(await engine.stored()); } catch { storedSet = new Set(); }
  App.emit('stored');
}
function slotLabel(slot) {
  const s = VS.slots[slot]; let l = voiceLabel(s.voice); const cfg = engine.configs.get(s.voice);
  if (cfg && cfg.num_speakers > 1) { const nm = Object.entries(cfg.speaker_id_map || {}).find(([, v]) => v === s.sid); if (nm) l += ' · ' + (EMO_DE[nm[0]] || '#' + nm[0]); }
  return l;
}
const avatarColor = key => { let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 62% 48%)`; };

App.view('voice', {
  title: 'KI-Stimmen', sub: 'Text in natürliche Sprache verwandeln',
  result: null, busy: false, audio: new Audio(), raf: 0,
  init() {
    const a = this.audio; a.preload = 'auto';
    // Vorlagen
    $('#tplSel').innerHTML += TEMPLATES.map((t, i) => `<option value="${i}">${t[0]}</option>`).join('');
    $('#tplSel').onchange = e => {
      const t = TEMPLATES[+e.target.value]; e.target.value = ''; if (!t) return;
      $('#script').value = t[1]; VS.dialog = !!t[2]; $('#dialogT').checked = VS.dialog;
      if (t[3]) { VS.active = 'A'; VS.slots.A.voice = t[3]; VS.slots.A.sid = 0; this.setLang(langOf(t[3])); }
      saveVS(); this.renderSlots(); this.renderVoices(); this.refreshSpeakers(); this.stats();
    };
    const saved = store.get('script', null);
    $('#script').value = saved != null ? saved : TEMPLATES[0][1];
    $('#script').addEventListener('input', () => this.stats());
    $('#script').addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); this.generate(); } });
    $$('#v-voice [data-ins]').forEach(b => b.onclick = () => this.insert(' ' + b.dataset.ins + ' '));
    $('#clearBtn').onclick = () => { $('#script').value = ''; this.stats(); $('#script').focus(); };
    $('#aiPolish').onclick = () => this.polish();
    $('#dialogT').checked = VS.dialog;
    $('#dialogT').onchange = e => { VS.dialog = e.target.checked; if (!VS.dialog) VS.active = 'A'; saveVS(); this.renderSlots(); this.renderVoices(); this.refreshSpeakers(); this.stats(); };
    // Stimmen
    $$('#langSeg button').forEach(b => b.onclick = () => this.setLang(b.dataset.lang));
    $('#langSel').onchange = e => { VS.otherLang = e.target.value; saveVS(); this.renderVoices(); };
    $$('#slots .slot').forEach(b => b.onclick = () => { VS.active = b.dataset.slot; const l = langOf(VS.slots[VS.active].voice); this.setLang(l === 'de' || l === 'en' ? l : 'xx'); this.renderSlots(); this.refreshSpeakers(); });
    $('#spkNum').onchange = e => { const s = VS.slots[VS.active]; s.sid = Math.max(0, Math.min(+e.target.max || 0, Math.round(+e.target.value || 0))); e.target.value = s.sid; saveVS(); this.renderSlots(); };
    $('#spkRnd').onclick = () => { const n = +$('#spkNum').max || 0; $('#spkNum').value = Math.floor(Math.random() * (n + 1)); $('#spkNum').onchange({ target: $('#spkNum') }); };
    // Klang
    const bind = (id, key) => $('#' + id).addEventListener('input', e => { VS[key] = +e.target.value; saveVS(); this.syncSound(); });
    bind('tempo', 'tempo'); bind('pitch', 'pitch'); bind('expr', 'expr'); bind('gap', 'gap');
    $$('#fxChips button').forEach(b => b.onclick = () => { VS.fx = b.dataset.fx; saveVS(); this.syncSound(); });
    $$('#presetChips button').forEach(b => b.onclick = () => { Object.assign(VS, PRESETS[b.dataset.preset]); saveVS(); this.syncSound(); });
    $('#loudT').onchange = e => { VS.loud = e.target.checked; saveVS(); };
    // Ergebnis
    $('#genBtn').onclick = () => this.generate();
    $('#playBtn').onclick = () => { if (!this.result) return; a.paused ? a.play().catch(() => {}) : a.pause(); };
    $('#wave').onclick = e => { if (!this.result) return; const r = e.currentTarget.getBoundingClientRect(); a.currentTime = (e.clientX - r.left) / r.width * this.result.duration; this.draw(a.currentTime); };
    $('#dlWav').onclick = () => this.result && download(this.result.blob, this.result.name + '.wav');
    $('#dlSrt').onclick = () => this.result && download(new Blob([toSRT(this.result.timeline)], { type: 'application/x-subrip' }), this.result.name + '.srt');
    $('#dlVtt').onclick = () => this.result && download(new Blob([toVTT(this.result.timeline)], { type: 'text/vtt' }), this.result.name + '.vtt');
    $('#cpTxt').onclick = () => this.result && copyText(this.result.timeline.map(s => s.text).join('\n'), 'Text kopiert');
    $('#saveVoice').onclick = () => this.save();
    $('#toVideo').onclick = () => App.go('studio', { text: $('#script').value, title: this.result ? this.result.title : '' });
    a.addEventListener('play', () => { $('#playBtn').innerHTML = ic('pause'); $('#playBtn').setAttribute('aria-label', 'Pause'); this.loop(); });
    a.addEventListener('pause', () => { $('#playBtn').innerHTML = ic('play'); $('#playBtn').setAttribute('aria-label', 'Abspielen'); });
    a.addEventListener('ended', () => this.draw(this.result ? this.result.duration : 0));
    addEventListener('resize', () => App.current === 'voice' && this.draw(a.currentTime));
    App.on('stored', () => this.renderVoices());
    this.setLang(VS.lang); this.syncSound(); this.renderSlots(); this.refreshSpeakers(); refreshStored();
  },
  enter(data) { if (data && data.text) { $('#script').value = data.text; this.stats(); } this.stats(); this.draw(this.audio.currentTime); },
  leave() { this.audio.pause(); },
  insert(s) { const ta = $('#script'); const a = ta.selectionStart, b = ta.selectionEnd; ta.value = ta.value.slice(0, a) + s + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a + s.length; ta.focus(); this.stats(); },
  stats() {
    const txt = $('#script').value; store.set('script', txt);
    const segs = parseScript(txt, VS.dialog); const e = estimateDuration(segs);
    $('#stWords').textContent = e.words; $('#stChars').textContent = e.chars; $('#stDur').textContent = Math.round(e.dur) + ' s';
    $('#stSegs').textContent = segs.length ? `${segs.length} ${segs.length === 1 ? 'Satz' : 'Sätze'}` : '';
    $('#lenFill').style.width = Math.min(100, e.dur / 60 * 100) + '%';
    return segs;
  },
  setLang(l) {
    VS.lang = l; saveVS();
    $$('#langSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
    $('#otherLangs').hidden = l !== 'xx' || !!LOCAL; this.renderVoices(); if (l === 'xx' && !LOCAL) this.loadAll();
    if (LOCAL) { $('#langSeg').hidden = true; if (!LOCAL.voices[VS.slots.A.voice]) { VS.slots.A.voice = realVoice(VS.slots.A.voice); VS.slots.B.voice = realVoice(VS.slots.B.voice); } }
  },
  async loadAll() {
    if (allVoices) return;
    try { allVoices = await engine.voiceList(); } catch (e) { $('#voices').innerHTML = `<span class="hint">Stimmenliste konnte nicht geladen werden (${esc(e.message)}).</span>`; return; }
    const langs = new Map();
    for (const v of allVoices) if (!['de', 'en'].includes(v.language.family)) langs.set(v.language.code, `${v.language.name_native} (${v.language.country_english})`);
    const sorted = [...langs.entries()].sort((a, b) => a[1].localeCompare(b[1]));
    if (!langs.has(VS.otherLang) && sorted[0]) VS.otherLang = sorted[0][0];
    $('#langSel').innerHTML = sorted.map(([c, n]) => `<option value="${c}" ${c === VS.otherLang ? 'selected' : ''}>${esc(n)}</option>`).join('');
    this.renderVoices();
  },
  visible() {
    if (LOCAL) return Object.keys(LOCAL.voices).map(k => voiceInfo.get(k));
    if (VS.lang === 'de' || VS.lang === 'en') return [...voiceInfo.values()].filter(v => v.curated && v.lang === VS.lang);
    if (!allVoices) return null;
    return allVoices.filter(v => v.language.code === VS.otherLang).map(v => {
      if (!voiceInfo.has(v.key)) {
        const sz = Object.entries(v.files || {}).find(([f]) => f.endsWith('.onnx'));
        voiceInfo.set(v.key, { key: v.key, label: v.name.charAt(0).toUpperCase() + v.name.slice(1).replace(/_/g, ' '), desc: `${v.language.name_native}${v.num_speakers > 1 ? ' · ' + v.num_speakers + ' Sprecher' : ''}`, g: 'x', lang: v.language.family, code: v.language.code, quality: v.quality, size: sz ? sz[1].size_bytes : (QUAL[v.quality] || [0, 60])[1] * 1048576 });
      }
      return voiceInfo.get(v.key);
    });
  },
  renderVoices() {
    const box = $('#voices'); const list = this.visible(); const cur = VS.slots[VS.active].voice;
    if (!list) { box.innerHTML = '<span class="hint">Lade Stimmenliste …</span>'; return; }
    box.innerHTML = '';
    for (const v of list) {
      const el = document.createElement('div'); el.className = 'voice'; el.setAttribute('role', 'listitem'); el.tabIndex = 0;
      el.setAttribute('aria-pressed', v.key === cur);
      const g = v.g === 'w' ? 'weiblich' : v.g === 'm' ? 'männlich' : '';
      el.innerHTML = `<div class="nm"><span class="avatar" style="background:${avatarColor(v.key)}">${esc(v.label[0])}</span><span>${esc(v.label)}</span></div>
        <div class="ds">${esc(v.desc)}</div>
        <div class="meta">${g ? `<span>${g}</span>·` : ''}<span class="q">${QUAL[v.quality] ? QUAL[v.quality][0] : esc(v.quality)}</span>${storedSet.has(v.key) ? '<span class="have">✓ gespeichert</span>' : `<span>↓ ${mb(v.size)}</span>`}</div>
        <button class="play" aria-label="Hörprobe ${esc(v.label)}">${ic('play')}</button>`;
      el.addEventListener('click', e => { if (!e.target.closest('.play')) this.pick(v.key); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.pick(v.key); } });
      el.querySelector('.play').addEventListener('click', e => { e.stopPropagation(); this.preview(v.key, e.currentTarget); });
      box.appendChild(el);
    }
    if (!list.length) box.innerHTML = '<span class="hint">Keine Stimmen für diese Sprache.</span>';
  },
  async pick(key) {
    const s = VS.slots[VS.active]; if (s.voice !== key) { s.voice = key; s.sid = 0; }
    saveVS(); this.renderVoices(); this.renderSlots(); App.emit('voicechange'); await this.refreshSpeakers();
  },
  renderSlots() {
    $('#slots').hidden = !VS.dialog;
    $$('#slots .slot').forEach(b => b.setAttribute('aria-pressed', b.dataset.slot === VS.active));
    $('#slotA').textContent = slotLabel('A'); $('#slotB').textContent = slotLabel('B');
  },
  async refreshSpeakers() {
    const s = VS.slots[VS.active]; const box = $('#speakerBox'); let cfg = engine.configs.get(s.voice);
    if (!cfg) { try { cfg = await engine.config(s.voice); } catch { box.hidden = true; return; } }
    if (VS.slots[VS.active].voice !== s.voice) return;
    const map = cfg.speaker_id_map || {}; const n = cfg.num_speakers || 1;
    if (n <= 1) { box.hidden = true; this.renderTags(); this.renderSlots(); return; }
    box.hidden = false; const names = Object.keys(map); const emotional = names.length && names.every(k => EMO_DE[k]);
    $('#emoRow').hidden = !emotional; $('#spkRow').hidden = emotional;
    if (emotional) {
      $('#speakerLab').textContent = 'Gefühl (Grundstimmung)';
      if (!Object.values(map).includes(s.sid)) s.sid = map.neutral ?? 0;
      $('#emoRow').innerHTML = names.map(k => `<button data-sid="${map[k]}" aria-pressed="${map[k] === s.sid}">${EMO_ICON[k] || ''} ${EMO_DE[k]}</button>`).join('');
      $$('#emoRow button').forEach(b => b.onclick = () => { s.sid = +b.dataset.sid; saveVS(); this.refreshSpeakers(); });
    } else { $('#speakerLab').textContent = `Sprecher (0 – ${n - 1})`; $('#spkNum').max = n - 1; $('#spkNum').value = s.sid; $('#spkInfo').textContent = `${n} Stimmen in diesem Modell`; }
    this.renderTags(); this.renderSlots();
  },
  renderTags() {
    const any = ['A', ...(VS.dialog ? ['B'] : [])].some(sl => { const c = engine.configs.get(VS.slots[sl].voice); return c && Object.keys(c.speaker_id_map || {}).some(k => EMO_DE[k]); });
    $('#tagBox').hidden = !any;
    if (any) { $('#tagRow').innerHTML = Object.entries(EMO_DE).map(([en, de]) => `<button class="tag" data-ins="[${de}]">${EMO_ICON[en]} [${de}]</button>`).join(''); $$('#tagRow .tag').forEach(b => b.onclick = () => this.insert(b.dataset.ins + ' ')); }
  },
  syncSound() {
    $('#tempo').value = VS.tempo; $('#tempoO').textContent = fmt(VS.tempo) + '×';
    $('#pitch').value = VS.pitch; const st = 12 * Math.log2(VS.pitch); $('#pitchO').textContent = Math.abs(st) < 0.05 ? '±0' : (st > 0 ? '+' : '−') + fmt(Math.abs(st), 1);
    $('#expr').value = VS.expr; $('#exprO').textContent = Math.round(VS.expr * 100) + ' %';
    $('#gap').value = VS.gap; $('#gapO').textContent = fmt(VS.gap) + ' s';
    $$('#fxChips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.fx === VS.fx));
    $('#loudT').checked = VS.loud;
    $$('#presetChips button').forEach(b => { const p = PRESETS[b.dataset.preset]; b.setAttribute('aria-pressed', Object.entries(p).every(([k, v]) => typeof v === 'number' ? Math.abs(VS[k] - v) < 0.001 : VS[k] === v)); });
    this.stats();
  },
  prog(frac, msg) { const p = $('#vProg'); p.hidden = !(frac >= 0 && frac < 1); p.firstElementChild.style.width = Math.round(Math.max(0, frac) * 100) + '%'; if (msg != null) $('#vText').textContent = msg; },
  async preview(key, btn) {
    if (this.busy) return toast('Bitte warten …');
    this.busy = true; btn.disabled = true;
    try {
      const cfg = await engine.config(key).catch(() => null); let sid = 0;
      if (cfg && cfg.speaker_id_map && cfg.speaker_id_map.neutral != null) sid = cfg.speaker_id_map.neutral;
      if (key === VS.slots[VS.active].voice) sid = VS.slots[VS.active].sid;
      const r = await engine.synth(SAMPLE[langOf(key)] || SAMPLE.en, key, { sid }, m => this.prog(0.5, m));
      const au = new Audio(URL.createObjectURL(wavBlob(r.pcm, r.sampleRate))); au.play().catch(() => {});
      this.prog(1, `Hörprobe: ${voiceLabel(key)}`); refreshStored();
    } catch (e) { this.fail(e); }
    finally { this.busy = false; btn.disabled = false; }
  },
  fail(e) { console.error(e); this.prog(1, '⚠ ' + e.message); App.emit('engine', { s: 'err', msg: 'Fehler – erneut versuchen' }); },
  async polish() {
    if (!AI.ready) { toast('Für „KI verbessern“ in den Einstellungen einen Claude-Schlüssel hinterlegen.'); return App.go('optionen'); }
    const txt = $('#script').value.trim(); if (!txt) return toast('Erst Text schreiben.');
    const how = await new Promise(res => {
      const opts = [['Klarer und flüssiger zum Vorlesen machen', 'Flüssiger'], ['Stärkeren Hook am Anfang, mehr Spannung, gleiche Länge', 'Mehr Hook'], ['Auf etwa die Hälfte kürzen, Kernaussage behalten', 'Kürzen'], ['Lockerer und witziger formulieren', 'Lockerer'], ['Ins Englische übersetzen', 'Englisch']];
      let chosen = null; const m = modal({ title: 'Skript mit KI verbessern', body: `<div class="share-opts">${opts.map((o, i) => `<button class="btn" data-i="${i}" style="justify-content:flex-start">${ic('spark')}${o[1]} – <span class="hint">${o[0]}</span></button>`).join('')}</div>`, onClose: () => res(chosen) });
      m.body.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { chosen = opts[+b.dataset.i][0]; m.close(); });
    });
    if (!how) return;
    this.prog(0.3, 'KI überarbeitet dein Skript …');
    try { const r = await AI.rewrite(txt, how, langOf(VS.slots.A.voice)); $('#script').value = r.text; this.stats(); this.prog(1, '✓ Skript überarbeitet – mit Strg+Z rückgängig nicht möglich, alter Text ist in der Zwischenablage.'); copyText(txt, 'Alter Text in Zwischenablage'); }
    catch (e) { this.prog(1, '⚠ ' + e.message); }
  },
  async generate() {
    if (this.busy) return;
    const segs = this.stats();
    if (!segs.length) { toast('Schreib zuerst einen Text.'); $('#script').focus(); return; }
    if (segs.length > 400) return toast('Text ist zu lang (max. ca. 400 Sätze).');
    if (segs.some(sg => VS.slots[sg.slot].voice === NO_VOICE)) { toast('Bitte zuerst eine Stimme auswählen.'); return; }
    this.busy = true; $('#genBtn').disabled = true; $('#genLabel').textContent = 'Erzeuge …'; this.audio.pause();
    const t0 = performance.now();
    try {
      const parts = await synthSegments(segs, (f, m) => this.prog(f, m));
      this.prog(0.93, 'Mische & veredle Klang …');
      const mix = await renderMix(parts, { gap: VS.gap, pitch: VS.pitch, fx: VS.fx, loud: VS.loud });
      mix.words = wordTimes(mix.timeline); mix.blob = wavBlob(mix.pcm, mix.sampleRate);
      if (this.result) URL.revokeObjectURL(this.result.url);
      mix.url = URL.createObjectURL(mix.blob); mix.title = segs[0].text.slice(0, 60); mix.name = 'clipsmith-' + slug(segs[0].text, 30);
      mix.voices = [...new Set(segs.map(s => voiceLabel(VS.slots[s.slot].voice)))].join(' + ');
      this.result = mix; this.saved = false;
      this.audio.src = mix.url;
      ['#playBtn', '#dlWav', '#dlSrt', '#dlVtt', '#cpTxt', '#saveVoice', '#toVideo'].forEach(s => $(s).disabled = false);
      $('#wavePh').hidden = true; $('#capLine').dataset.si = '';
      this.prog(1, `✓ ${fmt(mix.duration, 1)} s Audio in ${fmt((performance.now() - t0) / 1000, 1)} s erzeugt.`);
      App.emit('engine', { s: 'ok', msg: 'Stimmen bereit' }); refreshStored();
      this.audio.currentTime = 0; this.audio.play().catch(() => {}); this.draw(0);
    } catch (e) { this.fail(e); }
    finally { this.busy = false; $('#genBtn').disabled = false; $('#genLabel').textContent = 'Stimme erzeugen'; }
  },
  async save() {
    const r = this.result; if (!r) return;
    if (this.saved) return toast('Schon in der Bibliothek.');
    await DB.save({ kind: 'audio', title: r.title, duration: r.duration, voice: r.voices, text: r.timeline.map(s => s.text).join(' '), ext: 'wav', status: 'fertig', srt: toSRT(r.timeline) }, { audio: r.blob });
    this.saved = true; toast('✓ In der Bibliothek gespeichert');
  },
  loop() { cancelAnimationFrame(this.raf); const tick = () => { this.draw(this.audio.currentTime); if (!this.audio.paused) this.raf = requestAnimationFrame(tick); }; tick(); },
  draw(t = 0) {
    const r = this.result; const cv = $('#waveCanvas'); const dpr = Math.min(2, devicePixelRatio || 1);
    const W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); if (!r) return;
    const acc = cssVar('--acc'), ink3 = cssVar('--ink3'), line = cssVar('--line2');
    const d = r.pcm, dur = r.duration, bars = Math.floor(W / 3), per = Math.floor(d.length / bars);
    g.fillStyle = line; for (const s of r.timeline) { g.globalAlpha = s.slot === 'B' ? 1 : 0.6; g.fillRect(s.start / dur * W, H - 3, (s.end - s.start) / dur * W, 3); }
    for (let i = 0; i < bars; i++) {
      let mx = 0; for (let j = i * per, e = j + per; j < e; j += 4) { const v = Math.abs(d[j]); if (v > mx) mx = v; }
      const h = Math.max(1.5, mx * (H - 16)); const past = (i / bars) * dur <= t;
      g.fillStyle = past ? acc : ink3; g.globalAlpha = past ? 1 : 0.5; g.fillRect(i * 3, (H - 4 - h) / 2, 2, h);
    }
    g.globalAlpha = 1; g.fillStyle = cssVar('--ink'); g.fillRect(t / dur * W - 1, 0, 2, H);
    $('#timeO').textContent = `${mmss(t)} / ${mmss(dur)}`;
    // Mitlaufende Untertitel
    const si = r.timeline.findIndex(s => t >= s.start - 0.05 && t <= s.end + 0.3); const idx = si < 0 && t < 0.1 ? 0 : si; if (idx < 0) return;
    const box = $('#capLine'); const ws = r.words.filter(w => w.si === idx);
    if (box.dataset.si !== String(idx)) { box.dataset.si = idx; box.innerHTML = (VS.dialog ? `<b class="mono" style="color:var(--acc)">${r.timeline[idx].slot}: </b>` : '') + ws.map(w => `<span class="w">${esc(w.w)}</span>`).join(' '); }
    box.querySelectorAll('.w').forEach((el, i) => { const w = ws[i]; el.className = 'w' + (t >= w.start && t < w.end ? ' on' : t >= w.end ? ' done' : ''); });
  }
});
