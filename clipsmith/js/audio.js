"use strict";
/* =========================================================================
   AUTOLAB – Stimmen (Piper/VITS im Browser), Skript-Zerlegung, Mischpult,
   WAV, Wortzeiten, Untertitel-Formate, generierte Hintergrundmusik
   ========================================================================= */
const HF = 'https://huggingface.co/diffusionstudio/piper-voices/resolve/main';
const ORT_BASE = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/';
const PH_BASE = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
const QUAL = { x_low: ['schnell', 20], low: ['gut', 63], medium: ['sehr gut', 63], high: ['beste', 114] };
const CURATED = [
  ['de_DE-thorsten-high', 'Thorsten', 'Klar & kräftig – Allrounder für Erklärvideos', 'm'],
  ['de_DE-thorsten_emotional-medium', 'Thorsten · Gefühle', '8 Stimmungen: wütend, flüsternd, müde …', 'm'],
  ['de_DE-kerstin-low', 'Kerstin', 'Freundlich und warm, gut für Storys', 'w'],
  ['de_DE-ramona-low', 'Ramona', 'Ruhig, sachlich – Doku & Fakten', 'w'],
  ['de_DE-eva_k-x_low', 'Eva', 'Leicht & schnell geladen', 'w'],
  ['de_DE-karlsson-low', 'Karlsson', 'Tiefe Männerstimme', 'm'],
  ['de_DE-pavoque-low', 'Pavoque', 'Markant, etwas theatralisch', 'm'],
  ['de_DE-thorsten-medium', 'Thorsten · kompakt', 'Wie Thorsten, halb so groß', 'm'],
  ['de_DE-mls-medium', 'Viele Sprecher', '236 Stimmen zum Durchwürfeln', 'x'],
  ['en_US-ryan-high', 'Ryan', 'US male – confident narrator', 'm'],
  ['en_US-lessac-high', 'Lessac', 'US female – clear & natural', 'w'],
  ['en_US-amy-medium', 'Amy', 'US female – friendly', 'w'],
  ['en_US-joe-medium', 'Joe', 'US male – casual', 'm'],
  ['en_US-kristin-medium', 'Kristin', 'US female – storytelling', 'w'],
  ['en_US-hfc_female-medium', 'Hannah', 'US female – bright & upbeat', 'w'],
  ['en_US-hfc_male-medium', 'Hank', 'US male – deep & calm', 'm'],
  ['en_GB-alan-medium', 'Alan', 'British male – documentary', 'm'],
  ['en_GB-cori-high', 'Cori', 'British female – elegant', 'w'],
  ['en_GB-jenny_dioco-medium', 'Jenny', 'British female – warm', 'w'],
  ['en_GB-northern_english_male-medium', 'Northern', 'Northern English male', 'm'],
  ['en_US-libritts_r-medium', 'Many voices', '900+ speakers – roll the dice', 'x'],
];
const EMO_DE = { amused: 'amüsiert', angry: 'wütend', disgusted: 'angewidert', drunk: 'betrunken', neutral: 'neutral', sleepy: 'müde', surprised: 'überrascht', whisper: 'flüstern' };
const EMO_ICON = { amused: '😄', angry: '😠', disgusted: '🤢', drunk: '🥴', neutral: '😐', sleepy: '😴', surprised: '😲', whisper: '🤫' };
const SAMPLE = {
  de: 'Hey! Das bin ich – deine neue Stimme für deine Videos.', en: 'Hey! This is me, your new voice for short videos.',
  es: '¡Hola! Esta es tu nueva voz para videos.', fr: 'Salut ! Voici ta nouvelle voix pour tes vidéos.',
  it: 'Ciao! Questa è la tua nuova voce per i video.', tr: 'Merhaba! Bu senin yeni sesin.', pl: 'Cześć! To jest twój nowy głos.',
  nl: 'Hoi! Dit is je nieuwe stem voor video’s.', pt: 'Olá! Esta é a tua nova voz para vídeos.', ru: 'Привет! Это твой новый голос.'
};
function parseKey(key) { const [code, name, quality] = key.split('-'); return { code, name, quality, family: (code || '').split('_')[0] }; }
function modelPath(key) { const p = parseKey(key); return `${HF}/${p.family}/${p.code}/${encodeURIComponent(p.name)}/${p.quality}/${encodeURIComponent(key)}.onnx`; }
const voiceInfo = new Map();
CURATED.forEach(([key, label, desc, g]) => { const p = parseKey(key); voiceInfo.set(key, { key, label, desc, g, lang: p.family, code: p.code, quality: p.quality, size: QUAL[p.quality][1] * 1048576, curated: true }); });
const voiceLabel = key => { const v = voiceInfo.get(key); return v ? v.label : (parseKey(key).name || key); };
const langOf = key => parseKey(key).family;

/* ---------- Engine ---------- */
/* ---------- Mitgelieferte Stimmen (Claude-Ansicht) ----------
   In claude.ai sind Downloads von Hugging Face gesperrt. Die Artifact-Version bringt
   darum Engine und zwei deutsche Stimmen als eigene Dateien mit (in Teile zerlegt,
   weil einzelne Dateien dort höchstens 15 MB groß sein dürfen). */
const LOCAL = HOST.inClaude && window.__AUTOLAB_LOCAL || null;
if (LOCAL) for (const [k, v] of Object.entries(LOCAL.voices)) { const p = parseKey(k); voiceInfo.set(k, { key: k, label: v.label, desc: v.desc, g: v.g, lang: p.family, code: p.code, quality: p.quality, size: v.size, local: true }); }
/** Stimme, die wirklich benutzt wird: in der Claude-Ansicht die passende mitgelieferte */
function realVoice(key) {
  if (!LOCAL || LOCAL.voices[key] || key === 'none') return key;
  const g = (voiceInfo.get(key) || {}).g; const ks = Object.keys(LOCAL.voices);
  return ks.find(k => LOCAL.voices[k].g === g) || ks[0];
}
async function fetchParts(urls, onProg) {
  const bufs = []; let got = 0;
  for (const u of urls) { const r = await fetch(u); if (!r.ok) throw new Error('Datei fehlt: ' + u + ' (' + r.status + ')'); const b = new Uint8Array(await r.arrayBuffer()); bufs.push(b); got += b.length; onProg && onProg(got); }
  const out = new Uint8Array(got); let o = 0; for (const b of bufs) { out.set(b, o); o += b.length; } return out;
}
class PiperEngine {
  constructor() { this.sessions = new Map(); this.configs = new Map(); this.ph = null; }
  setState(s, msg) { App.emit('engine', { s, msg }); }
  async cacheOpen() { try { return await caches.open('autolab-modelle-v1'); } catch { return null; } }
  async fetchBytes(url, onProg, cache = true) {
    const c = cache ? await this.cacheOpen() : null;
    if (c) { try { const hit = await c.match(url); if (hit) return new Uint8Array(await hit.arrayBuffer()); } catch {} }
    const r = await fetch(url);
    if (!r.ok) throw new Error('Download fehlgeschlagen (' + r.status + ')');
    const total = +(r.headers.get('Content-Length') || 0);
    let buf;
    if (r.body && onProg) {
      const rd = r.body.getReader(), parts = []; let got = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onProg(got, total); }
      buf = new Uint8Array(got); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; }
    } else buf = new Uint8Array(await r.arrayBuffer());
    if (c) { try { await c.put(url, new Response(buf.slice(), { headers: { 'Content-Type': 'application/octet-stream' } })); } catch {} }
    return buf;
  }
  async config(key) {
    key = realVoice(key);
    if (this.configs.has(key)) return this.configs.get(key);
    const cfg = LOCAL ? await (await fetch(LOCAL.voices[key].json)).json() : JSON.parse(new TextDecoder().decode(await this.fetchBytes(modelPath(key) + '.json')));
    this.configs.set(key, cfg); return cfg;
  }
  async runtime(onMsg) {
    if (window.ort && this.ph) return;
    this.setState('busy', 'Stimmen-Engine lädt …');
    onMsg && onMsg('Lade Sprach-Engine (einmalig) …');
    await loadScript(ORT_BASE + 'ort.wasm.min.js');
    ort.env.wasm.wasmPaths = LOCAL ? LOCAL.ortBase : ORT_BASE;
    ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
    await loadScript(PH_BASE + '.js');
    const [wasm, data] = LOCAL ? await Promise.all([fetchParts([LOCAL.phWasm]), fetchParts(LOCAL.phData, g => onMsg && onMsg('Lade Aussprache-Daten … ' + mb(g)))]) : await Promise.all([
      this.fetchBytes(PH_BASE + '.wasm'),
      this.fetchBytes(PH_BASE + '.data', (g, t) => onMsg && onMsg('Lade Aussprache-Daten … ' + (t ? Math.round(g / t * 100) + ' %' : mb(g))))
    ]);
    this.ph = { wasm: wasm.buffer, data: data.buffer };
    this.setState('ok', 'Stimmen bereit');
  }
  async phonemize(text, voice, idMap) {
    const lines = [];
    const mod = await createPiperPhonemize({
      print: l => lines.push(l), printErr: l => console.warn('[espeak]', l),
      wasmBinary: this.ph.wasm, getPreloadedPackage: () => this.ph.data,
      locateFile: f => f.endsWith('.wasm') ? PH_BASE + '.wasm' : f.endsWith('.data') ? PH_BASE + '.data' : f
    });
    mod.callMain(['-l', voice, '--input', JSON.stringify([{ text }]), '--espeak_data', '/espeak-ng-data']);
    const ids = [];
    for (const l of lines) {
      let j; try { j = JSON.parse(l); } catch { continue; }
      if (idMap && j.phonemes && idMap['^'] && idMap['$'] && idMap['_']) {
        // Laute mit der Tabelle DIESES Modells in Nummern übersetzen (wie Piper selbst):
        // ^ _ (Laut _)* $ – unbekannte Laute werden übersprungen
        const pad = idMap['_'][0]; ids.push(idMap['^'][0], pad);
        for (const ph of j.phonemes) if (idMap[ph]) ids.push(idMap[ph][0], pad);
        ids.push(idMap['$'][0]);
      } else if (j.phoneme_ids) ids.push(...j.phoneme_ids);
    }
    return ids;
  }
  async load(key, onMsg) {
    key = realVoice(key);
    await this.runtime(onMsg);
    if (this.sessions.has(key)) return this.sessions.get(key);
    const cfg = await this.config(key);
    const bytes = LOCAL ? await fetchParts(LOCAL.voices[key].parts, g => onMsg && onMsg(`Lade Stimme „${voiceLabel(key)}“ … ${Math.round(g / LOCAL.voices[key].size * 100)} %`)) : await this.fetchBytes(modelPath(key), (g, t) => onMsg && onMsg(`Lade Stimme „${voiceLabel(key)}“ … ${t ? Math.round(g / t * 100) + ' %' : mb(g)}`));
    onMsg && onMsg(`Starte Stimme „${voiceLabel(key)}“ …`);
    const session = await ort.InferenceSession.create(bytes, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    if (this.sessions.size >= 2) { const [k, s] = this.sessions.entries().next().value; try { s.session.release && s.session.release(); } catch {} this.sessions.delete(k); }
    const v = { session, cfg }; this.sessions.set(key, v); return v;
  }
  async synth(text, key, { length = 1, noise = 1, sid = 0 } = {}, onMsg) {
    key = realVoice(key);
    const { session, cfg } = await this.load(key, onMsg);
    const ids = await this.phonemize(text, cfg.espeak.voice, cfg.phoneme_id_map);
    if (!ids.length) return { pcm: new Float32Array(0), sampleRate: cfg.audio.sample_rate };
    const inf = cfg.inference || {};
    const feeds = {
      input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
      scales: new ort.Tensor('float32', Float32Array.from([(inf.noise_scale ?? 0.667) * noise, (inf.length_scale ?? 1) * length, (inf.noise_w ?? 0.8) * Math.min(1.4, noise)]), [3])
    };
    if (cfg.num_speakers > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([BigInt(sid)]), [1]);
    const out = await session.run(feeds);
    const o = out.output || out[session.outputNames[0]];
    return { pcm: Float32Array.from(o.data), sampleRate: cfg.audio.sample_rate };
  }
  async stored() {
    const c = await this.cacheOpen(); if (!c) return [];
    return (await c.keys()).map(r => r.url).filter(u => u.endsWith('.onnx')).map(u => decodeURIComponent(u.split('/').pop().replace('.onnx', '')));
  }
  async remove(key) { const c = await this.cacheOpen(); if (!c) return; await c.delete(modelPath(key)); await c.delete(modelPath(key) + '.json'); this.sessions.delete(key); }
  async voiceList() { return Object.values(JSON.parse(new TextDecoder().decode(await this.fetchBytes(HF + '/voices.json')))); }
}
// Für automatische Tests kann eine Ersatz-Engine untergeschoben werden.
const engine = window.__autolabEngine || new PiperEngine();

/* ---------- Gemeinsame Stimmen-Einstellungen (Voiceover + Studio) ---------- */
const VS = Object.assign({
  lang: 'de', otherLang: 'es_ES', dialog: false, active: 'A',
  slots: { A: { voice: 'de_DE-thorsten-high', sid: 0 }, B: { voice: 'de_DE-kerstin-low', sid: 0 } },
  tempo: 1, pitch: 1, expr: 1, gap: 0.2, fx: 'none', loud: true
}, store.get('voice', {}));
const saveVS = () => store.set('voice', VS);

/* ---------- Skript → Sätze ---------- */
const EMO_ALIASES = (() => {
  const m = {}; for (const [en, de] of Object.entries(EMO_DE)) { m[en] = en; m[de] = en; }
  Object.assign(m, { 'flüsternd': 'whisper', 'fluestern': 'whisper', 'wuetend': 'angry', 'sauer': 'angry', 'muede': 'sleepy', 'froh': 'amused', 'lustig': 'amused', 'ekel': 'disgusted', 'normal': 'neutral' });
  return m;
})();
function cleanSpoken(s) {
  return s.replace(/\p{Extended_Pictographic}|️|‍/gu, '').replace(/#(\p{L}[\p{L}\p{N}_]*)/gu, '$1')
    .replace(/https?:\/\/\S+/g, '').replace(/[*_~`]/g, '').replace(/\s+/g, ' ').trim();
}
function splitSentences(clean) {
  const out = [];
  for (let s of clean.match(/[^.!?…]+(?:[.!?…]+["“”'»«)]*|$)/g) || [clean]) {
    s = s.trim(); if (!s) continue;
    if (s.length > 220) {
      let cur = '';
      for (const piece of s.split(/(?<=[,;:–—-])\s+/)) { if ((cur + ' ' + piece).length > 200 && cur) { out.push(cur); cur = piece; } else cur = cur ? cur + ' ' + piece : piece; }
      if (cur) out.push(cur);
    } else out.push(s);
  }
  return out;
}
/** Text → [{text, slot, emo, pauseBefore, scene}] */
function parseScript(text, dialog, scene = 0) {
  const segs = []; let slot = 'A'; let pend = 0; const emo = { A: null, B: null }; let first = true;
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    let line = raw;
    if (!line.trim()) { pend = Math.max(pend, 0.55); continue; }
    if (dialog) {
      const m = line.match(/^\s*(A|B|1|2)\s*[:：]\s*/i);
      if (m) { const ns = /^(A|1)$/i.test(m[1]) ? 'A' : 'B'; if (ns !== slot && !first) pend = Math.max(pend, 0.35); slot = ns; line = line.slice(m[0].length); }
    }
    for (const part of line.split(/(\[[^\]]{1,24}\])/)) {
      const tag = part.match(/^\[\s*([^\]]+?)\s*\]$/);
      if (tag) {
        const t = tag[1].toLowerCase();
        const pm = t.match(/^(pause|stop|p)\s*([\d.,]+)?\s*s?$/);
        if (pm) { pend += pm[2] ? Math.min(10, parseFloat(pm[2].replace(',', '.')) || 0.8) : 0.8; continue; }
        if (EMO_ALIASES[t]) { emo[slot] = EMO_ALIASES[t]; continue; }
      }
      const clean = part.trim(); if (!clean) continue;
      for (const c of splitSentences(clean)) {
        const spoken = cleanSpoken(c);
        if (!/[\p{L}\p{N}]/u.test(spoken)) continue;
        segs.push({ text: spoken, slot, emo: emo[slot], pauseBefore: first ? 0 : pend, scene });
        first = false; pend = 0;
      }
    }
  }
  return segs;
}
function estimateDuration(segs) {
  const words = segs.reduce((a, s) => a + s.text.split(/\s+/).filter(Boolean).length, 0);
  const wps = (langOf(VS.slots.A.voice) === 'de' ? 2.35 : 2.6) * VS.tempo;
  return { words, chars: segs.reduce((a, s) => a + s.text.length, 0), dur: words / wps + segs.reduce((a, s, i) => a + (i ? s.pauseBefore + VS.gap : 0), 0) };
}

/** Sätze sprechen lassen → Teile mit PCM. onProg(frac, msg) */
const NO_VOICE = 'none';
voiceInfo.set(NO_VOICE, { key: NO_VOICE, label: 'Ohne Sprecher', desc: 'Nur Musik & Untertitel', g: 'x', lang: 'xx', quality: 'x_low', size: 0 });
/** Stille in Sprechlänge – für Videos ohne Stimme (Untertitel laufen im Lesetempo) */
function silentPart(text) {
  const sr = 22050, words = text.split(/\s+/).filter(Boolean).length;
  return { pcm: new Float32Array(Math.round(sr * Math.max(1.2, words / (2.3 * VS.tempo)))), sampleRate: sr };
}
function voiceError(e) {
  if (HOST.inClaude) return new Error('Die Sprach-Engine konnte in der Claude-Ansicht nicht starten (' + (e && e.message || 'Fehler') + '). Wähle „Ohne Sprecher“ oder öffne Clipsmith über den direkten Link.');
  return e;
}
async function synthSegments(segs, onProg) {
  const slotsUsed = [...new Set(segs.map(s => s.slot))];
  try { for (const sl of slotsUsed) if (VS.slots[sl].voice !== NO_VOICE) await engine.load(VS.slots[sl].voice, m => onProg(0.02, m)); }
  catch (e) { App.emit('engine', { s: 'err', msg: 'Stimmen nicht verfügbar' }); throw voiceError(e); }
  const parts = [];
  for (let i = 0; i < segs.length; i++) {
    const sg = segs[i]; const slot = VS.slots[sg.slot]; const cfg = engine.configs.get(slot.voice);
    let sid = slot.sid;
    if (sg.emo && cfg && cfg.speaker_id_map && cfg.speaker_id_map[sg.emo] != null) sid = cfg.speaker_id_map[sg.emo];
    onProg(0.05 + 0.85 * i / segs.length, `Spreche Satz ${i + 1} von ${segs.length} …`);
    // Tonhöhe ohne Tempo-Änderung: langsamer erzeugen, schneller abspielen
    const r = slot.voice === NO_VOICE ? silentPart(sg.text) : await engine.synth(sg.text, slot.voice, { length: VS.pitch / VS.tempo, noise: VS.expr, sid });
    parts.push({ ...r, silent: slot.voice === NO_VOICE, pauseBefore: sg.pauseBefore, text: sg.text, slot: sg.slot, scene: sg.scene });
    await sleep(0);
  }
  return parts;
}

/* ---------- Effekte & Mischung ---------- */
const OUT_SR = 44100;
function impulse(ctx, secs, decay) {
  const n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
  return b;
}
function shaper(ctx, amount) {
  const ws = ctx.createWaveShaper(), n = 2048, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; curve[i] = (1 + amount) * x / (1 + amount * Math.abs(x)); }
  ws.curve = curve; ws.oversample = '4x'; return ws;
}
function buildFx(ctx, fx) {
  const input = ctx.createGain(), output = ctx.createGain();
  const filt = (type, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); };
  switch (fx) {
    case 'robot': {
      const ring = ctx.createGain(); ring.gain.value = 0;
      const osc = ctx.createOscillator(); osc.frequency.value = 52; osc.connect(ring.gain); osc.start();
      const comb = ctx.createDelay(); comb.delayTime.value = 0.006; const fb = ctx.createGain(); fb.gain.value = 0.55; comb.connect(fb); fb.connect(comb);
      const dry = ctx.createGain(); dry.gain.value = 0.35;
      input.connect(ring); ring.connect(comb); comb.connect(output); ring.connect(output); input.connect(dry); dry.connect(output); output.gain.value = 0.9; break;
    }
    case 'phone': chain(input, filt('highpass', 420), filt('lowpass', 3300), shaper(ctx, 4), output); output.gain.value = 0.8; break;
    case 'radio': chain(input, filt('highpass', 220), filt('peaking', 1800, 1), filt('lowpass', 5200), shaper(ctx, 2.5), output); output.gain.value = 0.85; break;
    case 'mega': { const pk = filt('peaking', 1600, 1.2); pk.gain.value = 9; chain(input, filt('highpass', 650), pk, shaper(ctx, 18), filt('lowpass', 4200), output); output.gain.value = 0.55; break; }
    case 'hall': { const conv = ctx.createConvolver(); conv.buffer = impulse(ctx, 2.6, 3); const wet = ctx.createGain(); wet.gain.value = 0.32; input.connect(output); input.connect(conv); conv.connect(wet); wet.connect(output); break; }
    case 'echo': {
      const d = ctx.createDelay(2); d.delayTime.value = 0.27; const fb = ctx.createGain(); fb.gain.value = 0.38; const wet = ctx.createGain(); wet.gain.value = 0.45; const lp = filt('lowpass', 3500);
      input.connect(output); input.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(wet); wet.connect(output); break;
    }
    default: input.connect(output);
  }
  return { input, output };
}
/** Teile zu einer Spur mischen. opt: {gap, pitch, fx, loud, sceneGap, minSceneDur:[...]} */
async function renderMix(parts, opt) {
  const lead = 0.12; let t = lead; const timeline = [];
  parts.forEach((p, i) => {
    if (i > 0) t += opt.gap + p.pauseBefore + (opt.sceneGap && p.scene !== parts[i - 1].scene ? opt.sceneGap : 0);
    let a = 0, b = p.pcm.length - 1; const th = 0.012;
    if (p.silent) { p.trim = p.pcm; const dur = p.pcm.length / p.sampleRate; timeline.push({ start: t, end: t + dur, text: p.text, slot: p.slot, scene: p.scene }); p.start = t; t += dur; return; }
    while (a < b && Math.abs(p.pcm[a]) < th) a++;
    while (b > a && Math.abs(p.pcm[b]) < th) b--;
    a = Math.max(0, a - Math.round(p.sampleRate * 0.02)); b = Math.min(p.pcm.length - 1, b + Math.round(p.sampleRate * 0.06));
    p.trim = p.pcm.subarray(a, b + 1);
    const dur = p.trim.length / p.sampleRate / opt.pitch;
    timeline.push({ start: t, end: t + dur, text: p.text, slot: p.slot, scene: p.scene });
    p.start = t; t += dur;
  });
  const total = t + 0.35 + ({ hall: 1.3, echo: 1 }[opt.fx] || 0);
  const ctx = new OfflineAudioContext(1, Math.ceil(total * OUT_SR), OUT_SR);
  const fx = buildFx(ctx, opt.fx); let last = fx.output;
  if (opt.loud) {
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 70;
    const pres = ctx.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3200; pres.Q.value = 0.8; pres.gain.value = 2.5;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -26; comp.knee.value = 8; comp.ratio.value = 4.5; comp.attack.value = 0.004; comp.release.value = 0.16;
    last.connect(hp); hp.connect(pres); pres.connect(comp); last = comp;
  }
  last.connect(ctx.destination);
  for (const p of parts) {
    if (!p.trim.length) continue;
    const buf = ctx.createBuffer(1, p.trim.length, p.sampleRate); buf.copyToChannel(p.trim, 0);
    const src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = opt.pitch; src.connect(fx.input); src.start(p.start);
  }
  const out = await ctx.startRendering();
  const d = out.getChannelData(0); normalize(d, opt.loud ? 0.944 : null);
  let end = d.length - 1; while (end > 0 && Math.abs(d[end]) < 0.001) end--;
  // Stille am Ende kürzen, aber nie vor dem Ende des letzten Satzes
  const len = Math.min(d.length, Math.max(end + Math.round(OUT_SR * 0.25), Math.ceil((t + 0.3) * OUT_SR)));
  return { pcm: d.slice(0, len), sampleRate: OUT_SR, duration: len / OUT_SR, timeline };
}
function normalize(d, target) {
  let peak = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
  if (!peak) return; const g = target ? target / peak : peak > 0.99 ? 0.99 / peak : 1;
  if (Math.abs(g - 1) > 0.001) for (let i = 0; i < d.length; i++) d[i] *= g;
}
function wavBlob(pcm, sr) {
  const n = pcm.length, dv = new DataView(new ArrayBuffer(44 + n * 2));
  const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true);
  dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
  for (let i = 0, o = 44; i < n; i++, o += 2) { const s = Math.max(-1, Math.min(1, pcm[i])); dv.setInt16(o, s < 0 ? s * 32768 : s * 32767, true); }
  return new Blob([dv.buffer], { type: 'audio/wav' });
}
function envelope(pcm, sr, fps = 60) {
  const step = Math.max(1, Math.floor(sr / fps)), n = Math.ceil(pcm.length / step), env = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; const a = i * step, b = Math.min(pcm.length, a + step); for (let j = a; j < b; j += 2) s += pcm[j] * pcm[j]; env[i] = Math.sqrt(s / Math.max(1, (b - a) / 2)); }
  let mx = 0; for (const v of env) mx = Math.max(mx, v); if (mx) for (let i = 0; i < n; i++) env[i] /= mx;
  return env;
}
const envAt = (env, t) => env ? (env[Math.max(0, Math.min(env.length - 1, Math.floor(t * 60)))] || 0) : 0;

/** Datei (Audio oder Video) → Mono-PCM mit gewünschter Abtastrate */
async function decodeFile(file, sr) {
  const buf = await file.arrayBuffer();
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC({ sampleRate: sr });
  try {
    const ab = await ctx.decodeAudioData(buf);
    const n = ab.length, out = new Float32Array(n);
    for (let c = 0; c < ab.numberOfChannels; c++) { const d = ab.getChannelData(c); for (let i = 0; i < n; i++) out[i] += d[i] / ab.numberOfChannels; }
    return { pcm: out, sampleRate: ab.sampleRate, duration: ab.duration };
  } catch { throw new Error('Diese Datei hat keine lesbare Tonspur (Format wird vom Browser nicht unterstützt).'); }
  finally { ctx.close && ctx.close(); }
}

/* ---------- Wortzeiten & Untertitel ---------- */
/** timeline [{start,end,text}] → Wörter mit geschätzten Zeiten (nach Silben verteilt) */
function wordTimes(timeline) {
  const words = [];
  const weight = w => { const core = w.replace(/[^\p{L}\p{N}]/gu, ''); const syl = (core.match(/[aeiouyäöüáéíóúàèìòùâêîôû]+/gi) || []).length || 1; return 0.6 + syl + (/[,;:–—]$/.test(w) ? 0.9 : 0) + (/[.!?…]$/.test(w) ? 0.4 : 0); };
  timeline.forEach((seg, si) => {
    const ws = seg.text.split(/\s+/).filter(Boolean); const tot = ws.reduce((a, w) => a + weight(w), 0) || 1;
    let t = seg.start; const span = Math.max(0.05, seg.end - seg.start);
    for (const w of ws) { const d = span * weight(w) / tot; words.push({ w, start: t, end: t + d, si }); t += d; }
  });
  return words;
}
function cues(timeline, maxWords = 7) {
  const words = wordTimes(timeline); const out = []; let cur = [];
  for (let i = 0; i < words.length; i++) {
    cur.push(words[i]); const nx = words[i + 1];
    if (!nx || nx.si !== words[i].si || cur.length >= maxWords || (/[,;:]$/.test(words[i].w) && cur.length >= 3)) { out.push({ start: cur[0].start, end: cur[cur.length - 1].end, text: cur.map(x => x.w).join(' ') }); cur = []; }
  }
  return out;
}
const tsSrt = s => { const ms = Math.round(Math.max(0, s) * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
const toSRT = (tl, n) => cues(tl, n).map((c, i) => `${i + 1}\n${tsSrt(c.start)} --> ${tsSrt(c.end)}\n${c.text}\n`).join('\n');
const toVTT = (tl, n) => 'WEBVTT\n\n' + cues(tl, n).map(c => `${tsSrt(c.start).replace(',', '.')} --> ${tsSrt(c.end).replace(',', '.')}\n${c.text}\n`).join('\n');

/* ---------- Generierte Hintergrundmusik (lizenzfrei, entsteht im Browser) ---------- */
const MUSIC = { none: 'Keine', lofi: 'Lo-Fi', pulse: 'Puls', ambient: 'Ambient', hype: 'Hype' };
async function renderMusic(style, dur, sr = OUT_SR) {
  if (style === 'none' || !dur) return null;
  const ctx = new OfflineAudioContext(2, Math.ceil((dur + 0.5) * sr), sr);
  const master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  const bpm = { lofi: 78, pulse: 112, ambient: 60, hype: 128 }[style];
  const beat = 60 / bpm, bar = beat * 4;
  const prog = { lofi: [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]], pulse: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], ambient: [[50, 57, 62, 66], [47, 54, 59, 62], [45, 52, 57, 61], [43, 50, 55, 59]], hype: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]] }[style];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = style === 'hype' ? 5000 : style === 'pulse' ? 2600 : 1500; lp.connect(master);
  const rv = ctx.createConvolver(); rv.buffer = impulse(ctx, 2.5, 2.5); const rvg = ctx.createGain(); rvg.gain.value = style === 'ambient' ? 0.6 : 0.25; lp.connect(rv); rv.connect(rvg); rvg.connect(master);
  // Fade-in/out
  master.gain.setValueAtTime(0, 0); master.gain.linearRampToValueAtTime(0.5, 1.2); master.gain.setValueAtTime(0.5, Math.max(1.3, dur - 1.5)); master.gain.linearRampToValueAtTime(0, dur + 0.3);
  for (let b = 0, t = 0; t < dur + 0.3; b++, t += bar) {
    const ch = prog[b % prog.length];
    for (const m of ch) {
      const o = ctx.createOscillator(); o.type = style === 'hype' ? 'sawtooth' : 'triangle'; o.frequency.value = hz(m); o.detune.value = (Math.random() - 0.5) * 12;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(style === 'hype' ? 0.035 : 0.06, t + (style === 'ambient' ? 1.2 : 0.08)); g.gain.linearRampToValueAtTime(0, t + bar + 0.05);
      o.connect(g); g.connect(lp); o.start(t); o.stop(t + bar + 0.1);
    }
    if (style !== 'ambient') {
      // Bass
      for (let k = 0; k < 4; k += style === 'lofi' ? 2 : 1) {
        const tt = t + k * beat; const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz(ch[0] - 12);
        const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.22, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + beat * 0.9);
        o.connect(g); g.connect(master); o.start(tt); o.stop(tt + beat);
      }
      // Kick + Hi-Hat
      for (let k = 0; k < 8; k++) {
        const tt = t + k * beat / 2;
        if (k % 2 === 0 && (style !== 'lofi' || k % 4 === 0)) {
          const o = ctx.createOscillator(); o.frequency.setValueAtTime(130, tt); o.frequency.exponentialRampToValueAtTime(40, tt + 0.12);
          const g = ctx.createGain(); g.gain.setValueAtTime(0.5, tt); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.25); o.connect(g); g.connect(master); o.start(tt); o.stop(tt + 0.3);
        }
        const nb = ctx.createBuffer(1, Math.floor(sr * 0.05), sr); const nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * (1 - i / nd.length);
        const ns = ctx.createBufferSource(); ns.buffer = nb; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000;
        const g = ctx.createGain(); g.gain.value = k % 2 ? 0.05 : 0.025; ns.connect(hp); hp.connect(g); g.connect(master); ns.start(tt);
      }
    }
  }
  const out = await ctx.startRendering();
  const L = out.getChannelData(0), R = out.getChannelData(1), m = new Float32Array(L.length);
  for (let i = 0; i < m.length; i++) m[i] = (L[i] + R[i]) / 2;
  return m;
}
/** Musik unter die Stimme legen, mit automatischem Absenken (Ducking) */
function mixMusicUnder(voice, music, vol) {
  if (!music) return voice;
  const out = new Float32Array(Math.max(voice.length, 1)); const env = envelope(voice, OUT_SR, 50); let duck = 0;
  for (let i = 0; i < out.length; i++) {
    const e = env[Math.min(env.length - 1, Math.floor(i / OUT_SR * 50))] || 0;
    const target = e > 0.08 ? 1 : 0; duck += (target - duck) * (target > duck ? 0.004 : 0.00025);
    out[i] = voice[i] + (music[i] || 0) * vol * (1 - 0.65 * duck);
  }
  normalize(out, null); return out;
}
