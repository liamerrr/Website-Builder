"use strict";
/* =========================================================================
   AUTOLAB – KI: Claude (Skripte, Szenen, Captions) & Whisper (Transkription)
   ========================================================================= */

/* ---------- Claude (Messages API, direkt aus dem Browser mit eigenem Schlüssel) ----------
   Hinweis: Clipsmith ist eine statische Seite ohne Build-Schritt, darum ein schlichter
   fetch-Aufruf statt des SDK. Der Schlüssel bleibt im Browser (localStorage). */
const AI = {
  get key() { return store.get('aiKey', ''); },
  get model() { return store.get('aiModel', 'claude-opus-5-5'); },
  /** In der Claude-Ansicht ohne eigenen Schlüssel: Anfragen laufen über dein Claude-Konto */
  get viaClaude() { return !this.key && !!HOST.sample; },
  get ready() { return !!this.key || !!HOST.sample; },
  get label() { return this.viaClaude ? 'über dein Claude-Konto' : 'mit ' + this.model.replace('claude-', 'Claude ').replace(/-(\d)-(\d)$/, ' $1.$2').replace(/(opus|sonnet|haiku)/, s => s[0].toUpperCase() + s.slice(1)); },
  async json(system, prompt, schema, { effort = 'low', maxTokens = 16000 } = {}) {
    if (this.viaClaude) {
      const input = `${system}\n\n${prompt}\n\nAnswer with a single JSON value only (no markdown fences, no commentary) that matches this JSON Schema:\n${JSON.stringify(schema)}`;
      try { return await HOST.sample.json(input, { modelTier: 'default' }); }
      catch (e) {
        const m = { not_granted: 'Du hast die KI für diese Seite nicht erlaubt.', rate_limited: 'Gerade zu viele KI-Anfragen – bitte kurz warten.', invalid_json: 'Die KI-Antwort war unvollständig – bitte erneut versuchen.', cancelled: 'Abgebrochen.' };
        throw new Error(m[e && e.code] || 'KI nicht verfügbar (' + ((e && e.code) || 'Fehler') + ').');
      }
    }
    if (!this.key) throw new Error('Kein Claude-API-Schlüssel hinterlegt (Einstellungen → KI).');
    const body = {
      model: this.model, max_tokens: maxTokens, system,
      messages: [{ role: 'user', content: prompt }],
      output_config: { effort, format: { type: 'json_schema', schema } }
    };
    const headers = {
      'content-type': 'application/json', 'x-api-key': this.key, 'anthropic-version': '2026-10-21',
      'anthropic-dangerous-direct-browser-access': 'true'
    };
    // Server-seitiger Ersatz bei Ablehnung durch Sicherheitsfilter (nur für Modelle, die es unterstützen)
    if (/^claude-(opus-5-5|opus-5|sonnet-5-5|fable-5)/.test(this.model)) { headers['anthropic-beta'] = 'server-side-fallback-2026-07-01'; body.fallbacks = 'default'; }
    let r;
    try { r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers, body: JSON.stringify(body) }); }
    catch { throw new Error('Claude nicht erreichbar – Internetverbindung prüfen.'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = j.error && j.error.message || r.statusText;
      if (r.status === 401) throw new Error('API-Schlüssel ungültig (401).');
      if (r.status === 429) throw new Error('Zu viele Anfragen – kurz warten und erneut versuchen (429).');
      throw new Error(`Claude-Fehler ${r.status}: ${msg}`);
    }
    if (j.stop_reason === 'refusal') throw new Error('Claude hat diese Anfrage abgelehnt. Formuliere das Thema anders.');
    if (j.stop_reason === 'max_tokens') throw new Error('Antwort wurde abgeschnitten – kürzeres Video wählen.');
    const txt = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    try { return JSON.parse(txt); } catch { throw new Error('Antwort von Claude war kein gültiges JSON.'); }
  },
  /** Thema → komplettes Video-Skript mit Szenen */
  async videoPlan({ topic, lang, seconds, tone, format, extra }) {
    const schema = {
      type: 'object', additionalProperties: false, required: ['title', 'hook', 'scenes', 'caption', 'hashtags'],
      properties: {
        title: { type: 'string' }, hook: { type: 'string' }, caption: { type: 'string' },
        hashtags: { type: 'array', items: { type: 'string' } },
        scenes: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['voiceover', 'headline', 'emoji', 'mood'],
          properties: { voiceover: { type: 'string' }, headline: { type: 'string' }, emoji: { type: 'string' }, mood: { type: 'string', enum: ['energetic', 'calm', 'dramatic', 'funny', 'serious', 'happy'] } } } }
      }
    };
    const words = Math.round(seconds * (lang === 'de' ? 2.3 : 2.5));
    const sys = 'You write scripts for vertical short-form videos (TikTok, Reels, Shorts). Spoken text must sound natural when read by a text-to-speech voice: no emojis, no hashtags, no stage directions, numbers written as words when pronunciation matters, short sentences. The first scene is a strong hook that stops the scroll in under 3 seconds. The last scene has a clear call to action. Headlines are on-screen text of at most 5 words. Each scene has exactly one fitting emoji.';
    const prompt = `Language for all text: ${lang === 'de' ? 'German' : lang === 'en' ? 'English' : lang}.
Topic: ${topic}
Format: ${format}
Tone: ${tone}
Target length: about ${seconds} seconds, roughly ${words} spoken words in total, split into ${Math.max(3, Math.min(10, Math.round(seconds / 6)))} scenes.
${extra ? 'Extra instructions: ' + extra : ''}
Also write a post caption (max 150 characters, may contain emojis) and 5–8 relevant hashtags without the # sign.`;
    return this.json(sys, prompt, schema);
  },
  /** Fertiger Text → Caption + Hashtags + Titelideen */
  async postMeta(text, lang = 'de') {
    const schema = { type: 'object', additionalProperties: false, required: ['caption', 'hashtags', 'titles'],
      properties: { caption: { type: 'string' }, hashtags: { type: 'array', items: { type: 'string' } }, titles: { type: 'array', items: { type: 'string' } } } };
    return this.json('You are a social media editor for short vertical videos. Be concrete, no clichés.',
      `Write in ${lang === 'en' ? 'English' : 'German'}. For the video transcript below, write: a post caption (max 150 characters, 1–2 emojis allowed), 6 relevant hashtags without the # sign (mix of broad and niche), and 3 short on-screen title ideas (max 6 words).\n\nTranscript:\n${text.slice(0, 12000)}`, schema);
  },
  /** Transkript → Zusammenfassung & Kernaussagen */
  async summarize(text, lang = 'de') {
    const schema = { type: 'object', additionalProperties: false, required: ['summary', 'keypoints', 'hook'],
      properties: { summary: { type: 'string' }, keypoints: { type: 'array', items: { type: 'string' } }, hook: { type: 'string' } } };
    return this.json('You summarize video transcripts precisely and never invent facts that are not in the transcript.',
      `Write in ${lang === 'en' ? 'English' : 'German'}. Summarize the transcript in 2–3 sentences, list 3–6 key points, and suggest one scroll-stopping hook sentence for a short video about it.\n\nTranscript:\n${text.slice(0, 30000)}`, schema);
  },
  /** Text verbessern / umschreiben */
  async rewrite(text, how, lang = 'de') {
    const schema = { type: 'object', additionalProperties: false, required: ['text'], properties: { text: { type: 'string' } } };
    return this.json('You edit voiceover scripts for short videos. Output only the improved script text: no emojis, no hashtags, no stage directions. Keep [pause] markers and lines starting with "A:" or "B:" if present.',
      `Language: ${lang === 'en' ? 'English' : 'German'}. Task: ${how}\n\nScript:\n${text}`, schema, { effort: 'low' });
  }
};

/* ---------- Ohne KI: Szenen aus eigenem Text ---------- */
const EMOJI_HINTS = [
  [/geld|euro|dollar|preis|kost|spar|money|price|cash/i, '💸'], [/zeit|uhr|minute|stunde|time|hour/i, '⏰'], [/idee|tipp|trick|hack|idea|tip/i, '💡'],
  [/herz|liebe|love|heart/i, '❤️'], [/essen|kaffee|food|coffee|kochen|cook/i, '☕'], [/sport|fit|train|gym|lauf/i, '💪'], [/handy|app|phone|computer|laptop|tech|software/i, '📱'],
  [/reise|urlaub|travel|flug|welt|world/i, '✈️'], [/schlaf|müde|sleep|tired/i, '😴'], [/warn|achtung|fehler|mistake|stop|nie|never/i, '⚠️'], [/frage|warum|wieso|why|\?/i, '🤔'],
  [/folg|abonn|follow|like|teil|share/i, '👉'], [/fakt|wusstest|fact|know/i, '🧠'], [/geheim|secret/i, '🤫'], [/erfolg|gewinn|win|success|ziel|goal/i, '🏆'], [/natur|tier|animal|ocean|meer/i, '🌊']
];
function guessEmoji(t, i) { for (const [re, e] of EMOJI_HINTS) if (re.test(t)) return e; return ['✨', '🔥', '🎯', '🚀', '⭐', '🎬'][i % 6]; }
function headlineOf(t) {
  const w = cleanSpoken(t).replace(/[.!?…,;:]+/g, '').split(/\s+/).filter(x => x.length > 2);
  const strong = w.filter(x => /^\p{Lu}/u.test(x) || x.length > 6);
  return (strong.length >= 2 ? strong : w).slice(0, 3).join(' ');
}
/** Eigener Text → Szenen (Absätze; lange Absätze werden auf ~2 Sätze geteilt) */
function scenesFromText(text) {
  const paras = text.replace(/\r/g, '').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
  const out = [];
  for (const p of paras) {
    const sents = splitSentences(p.replace(/\n/g, ' '));
    if (sents.length <= 3) out.push(p);
    else for (let i = 0; i < sents.length; i += 2) out.push(sents.slice(i, i + 2).join(' '));
  }
  return out.map((v, i) => ({ voiceover: v, headline: headlineOf(v), emoji: guessEmoji(v, i), mood: 'energetic' }));
}

/* ---------- Whisper (transformers.js in einem Web-Worker) ---------- */
const STT_MODELS = {
  'onnx-community/whisper-tiny': ['Tiny', 'am schnellsten, ca. 40 MB'],
  'onnx-community/whisper-base': ['Base', 'ausgewogen, ca. 80 MB'],
  'onnx-community/whisper-small': ['Small', 'am genauesten, ca. 250 MB']
};
const STT_LANGS = { auto: 'Automatisch erkennen', de: 'Deutsch', en: 'Englisch', es: 'Spanisch', fr: 'Französisch', it: 'Italienisch', tr: 'Türkisch', pl: 'Polnisch', nl: 'Niederländisch', pt: 'Portugiesisch', ru: 'Russisch', ar: 'Arabisch', uk: 'Ukrainisch', ja: 'Japanisch', zh: 'Chinesisch' };
const STT_WORKER = `
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1';
env.allowLocalModels = false;
let asr = null, cur = '';
async function load(model, device) {
  const opts = { device, progress_callback: p => self.postMessage({ type: 'progress', p }) };
  opts.dtype = device === 'webgpu' ? { encoder_model: 'fp32', decoder_model_merged: 'q4' } : 'q8';
  return pipeline('automatic-speech-recognition', model, opts);
}
self.onmessage = async ({ data }) => {
  try {
    if (!asr || cur !== data.model + data.device) {
      try { asr = await load(data.model, data.device); }
      catch (e) { if (data.device !== 'webgpu') throw e; self.postMessage({ type: 'info', msg: 'WebGPU nicht verfügbar – nutze CPU' }); data.device = 'wasm'; asr = await load(data.model, 'wasm'); }
      cur = data.model + data.device;
    }
    self.postMessage({ type: 'info', msg: 'transcribing' });
    const opts = { task: data.task, return_timestamps: true, chunk_length_s: 30, stride_length_s: 5 };
    if (data.language && data.language !== 'auto') opts.language = data.language;
    const out = await asr(data.audio, opts);
    self.postMessage({ type: 'done', out });
  } catch (e) { self.postMessage({ type: 'error', message: String(e && e.message || e) }); }
};`;
/* ---------- Vosk (Kaldi) – mitgelieferte Erkennung für die Claude-Ansicht ----------
   Whisper braucht Downloads von Hugging Face, die dort gesperrt sind. Vosk läuft als
   einzelnes Skript; die Sprachmodelle liegen als Teile neben der Seite. */
const VOSK_SRC = 'https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js';
async function voskRun(audio16k, { language }, onMsg) {
  const lang = LOCAL.stt[language] ? language : Object.keys(LOCAL.stt)[0];
  const m = LOCAL.stt[lang];
  onMsg(0.03, 'Lade Spracherkennung …');
  await loadScript(VOSK_SRC);
  if (!STT.vosk || STT.voskLang !== lang) {
    const bytes = await fetchParts(m.parts, g => onMsg(0.03 + 0.37 * g / m.size, `Lade Sprachmodell (${m.label}) … ${Math.round(g / m.size * 100)} %`));
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/gzip' }));
    onMsg(0.42, 'Entpacke Sprachmodell …');
    try { STT.vosk && STT.vosk.terminate(); } catch {}
    STT.vosk = await Vosk.createModel(url); STT.voskLang = lang;
    URL.revokeObjectURL(url);
  }
  const rec = new STT.vosk.KaldiRecognizer(16000); rec.setWords(true);
  const step = 16000; const chunks = Math.ceil(audio16k.length / step);
  const results = []; let seen = 0;
  const done = new Promise((res, rej) => {
    const tick = () => { seen++; if (seen % 20 === 0) onMsg(0.45 + 0.53 * Math.min(1, seen / chunks), `Erkenne Sprache … ${Math.round(Math.min(1, seen / chunks) * 100)} %`); if (seen === chunks + 1) res(); };
    rec.on('result', msg => { if (msg.result && msg.result.result && msg.result.result.length) results.push(msg.result); tick(); });
    rec.on('partialresult', tick);
    rec.on('error', msg => rej(new Error(msg.error || 'Erkennung fehlgeschlagen')));
  });
  for (let i = 0; i < chunks; i++) rec.acceptWaveformFloat(audio16k.slice(i * step, (i + 1) * step).map(v => v * (window.__voskScale ?? 32767)), 16000);
  rec.retrieveFinalResult();
  await done;
  try { rec.remove(); } catch {}
  // In kurze Abschnitte (≤ 8 Wörter, an Pausen getrennt) aufteilen – mit echten Wortzeiten
  const chunksOut = [];
  for (const r of results) {
    let cur = [];
    r.result.forEach((w, i) => {
      const nx = r.result[i + 1]; cur.push(w);
      if (!nx || cur.length >= 8 || nx.start - w.end > 0.45) { chunksOut.push({ text: cur.map(x => x.word).join(' '), timestamp: [cur[0].start, cur[cur.length - 1].end] }); cur = []; }
    });
  }
  chunksOut.forEach(c => { c.text = ' ' + c.text.charAt(0).toUpperCase() + c.text.slice(1); });
  return { text: chunksOut.map(c => c.text).join(''), chunks: chunksOut, engine: 'vosk' };
}
const STT = {
  worker: null,
  run(audio16k, { model, language, task }, onMsg) {
    if (window.__autolabSTT) return window.__autolabSTT(audio16k, { model, language, task }, onMsg);
    if (LOCAL && LOCAL.stt) return voskRun(audio16k, { language }, onMsg);
    return new Promise((res, rej) => {
      if (!this.worker) {
        try { this.worker = new Worker(URL.createObjectURL(new Blob([STT_WORKER], { type: 'text/javascript' })), { type: 'module' }); }
        catch (e) { return rej(new Error('Dieser Browser unterstützt keine Modul-Worker – bitte aktuelles Chrome, Edge oder Firefox nutzen.')); }
      }
      const files = {};
      this.worker.onmessage = ({ data }) => {
        if (data.type === 'progress') {
          const p = data.p;
          if (p.status === 'progress' && p.file) { files[p.file] = [p.loaded || 0, p.total || 0]; const l = Object.values(files).reduce((a, f) => a + f[0], 0), t = Object.values(files).reduce((a, f) => a + f[1], 0); onMsg(t ? l / t * 0.5 : 0.1, `Lade Erkennungs-Modell … ${t ? Math.round(l / t * 100) + ' %' : ''}`); }
          else if (p.status === 'ready') onMsg(0.5, 'Modell bereit');
        } else if (data.type === 'info') onMsg(0.55, data.msg === 'transcribing' ? 'Erkenne Sprache … (dauert etwa ¼–1× der Länge)' : data.msg);
        else if (data.type === 'done') res(data.out);
        else if (data.type === 'error') rej(new Error(data.message));
      };
      this.worker.onerror = e => rej(new Error(e.message || 'Fehler im Erkennungs-Worker (Modell konnte nicht geladen werden?)'));
      this.worker.postMessage({ audio: audio16k, model, language, task, device: navigator.gpu ? 'webgpu' : 'wasm' }, [audio16k.buffer]);
    });
  }
};
