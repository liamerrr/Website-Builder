"use strict";
/* =========================================================================
   Transkription: Audio/Video → Text, Untertitel, Weiterverarbeitung
   ========================================================================= */
App.view('transcribe', {
  title: 'Transkription', sub: 'Video oder Audio in Text und Untertitel verwandeln',
  file: null, url: null, segs: [], busy: false, projectId: null, lang: 'de',
  init() {
    $('#trLang').innerHTML = Object.entries(STT_LANGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    $('#trLang').value = store.get('sttLang', 'de');
    $('#trLang').onchange = e => store.set('sttLang', e.target.value);
    const model = store.get('sttModel', 'onnx-community/whisper-base');
    $('#trModel').innerHTML = Object.entries(STT_MODELS).map(([k, v]) => `<button data-m="${k}" aria-pressed="${k === model}">${v[0]}</button>`).join('');
    const hint = () => { const m = $('#trModel [aria-pressed="true"]').dataset.m; $('#trModelHint').textContent = STT_MODELS[m][1] + (navigator.gpu ? ' · WebGPU aktiv' : ' · ohne WebGPU (langsamer)'); };
    $$('#trModel button').forEach(b => b.onclick = () => { $$('#trModel button').forEach(x => x.setAttribute('aria-pressed', x === b)); store.set('sttModel', b.dataset.m); hint(); });
    hint();
    $$('#trTask button').forEach(b => b.onclick = () => $$('#trTask button').forEach(x => x.setAttribute('aria-pressed', x === b)));
    if (LOCAL && LOCAL.stt) {
      // Claude-Ansicht: mitgelieferte Vosk-Erkennung (Deutsch/Englisch), ohne Modellwahl und Übersetzen
      $('#trLang').innerHTML = Object.entries(LOCAL.stt).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');
      $('#trLang').value = LOCAL.stt[store.get('sttLang', 'de')] ? store.get('sttLang', 'de') : 'de';
      $('#trModel').hidden = true; $('#trTask').hidden = true;
      $$('#v-transcribe .lab').forEach(l => { if (/Genauigkeit|Aufgabe/.test(l.textContent)) l.hidden = true; });
      $('#trModelHint').textContent = 'Erkennung: Vosk, in Clipsmith enthalten (Deutsch ca. 46 MB, Englisch ca. 41 MB, einmal pro Sitzung geladen). Ohne Satzzeichen – die kann die KI ergänzen.';
      const note = [...$$('#v-transcribe .hint')].find(h => /Whisper/.test(h.textContent)); if (note) note.textContent = 'Die Erkennung läuft lokal in deinem Browser – deine Datei wird nicht hochgeladen.';
    }
    $('#trPunct').onclick = () => this.punctuate();
    $$('#trViewSeg button').forEach(b => b.onclick = () => { $$('#trViewSeg button').forEach(x => x.setAttribute('aria-pressed', x === b)); this.showPlain(b.dataset.v === 'plain'); });
    bindDrop($('#trDrop'), f => this.setFile(f));
    $('#trGo').onclick = () => this.run();
    $('#trRecord').onclick = () => this.record();
    $('#trCopy').onclick = () => copyText(this.text(), 'Transkript kopiert');
    $('#trPlain').oninput = () => { this.plainDirty = true; };
    $$('#v-transcribe [data-ex]').forEach(b => b.onclick = () => this.exportAs(b.dataset.ex));
    $('#trBurn').onclick = () => this.burn();
    $('#trToStudio').onclick = () => App.go('studio', { text: this.text(), title: this.baseName() });
    $('#trToVoice').onclick = () => App.go('voice', { text: this.text() });
    $('#trSummary').onclick = () => this.summary();
    $('#trSave').onclick = () => this.save();
  },
  async enter(data) {
    if (App.hint === 'untertitel' && !this.file) toast('Lade dein Video hoch – nach der Erkennung „Untertitel ins Video brennen“.', 4000);
    if (data && data.project) {
      const p = await DB.get(data.project); if (!p) return;
      this.projectId = p.id; this.segs = p.segments || [{ start: 0, end: p.duration || 0, text: p.text || '' }]; this.lang = p.lang || 'de';
      const media = await DB.getFile(p.id + ':media');
      if (media) this.setFile(new File([media], p.fileName || 'medien', { type: media.type }), true);
      this.renderSegs();
    }
  },
  leave() { const m = $('#trMediaBox video, #trMediaBox audio'); m && m.pause(); },
  setFile(f, keepSegs) {
    if (!/^(audio|video)\//.test(f.type) && !/\.(mp4|mov|m4a|mp3|wav|webm|ogg|aac|flac|mkv)$/i.test(f.name)) return toast('Bitte eine Audio- oder Videodatei wählen.');
    if (f.size > 1.5e9) return toast('Datei ist zu groß (max. 1,5 GB).');
    this.file = f; if (this.url) URL.revokeObjectURL(this.url); this.url = URL.createObjectURL(f);
    const isVid = f.type.startsWith('video') || /\.(mp4|mov|webm|mkv)$/i.test(f.name);
    const box = $('#trMediaBox'); box.hidden = false;
    box.innerHTML = isVid ? `<video class="media" src="${this.url}" controls playsinline></video>` : `<audio src="${this.url}" controls style="width:100%"></audio>`;
    const m = box.firstElementChild;
    m.addEventListener('timeupdate', () => this.highlight(m.currentTime));
    m.addEventListener('loadedmetadata', () => { $('#trFileInfo').textContent = `${f.name} · ${mmss(m.duration)} · ${mb(f.size)}`; });
    $('#trFileInfo').textContent = `${f.name} · ${mb(f.size)}`;
    $('#trGo').disabled = false;
    if (!keepSegs) { this.projectId = null; }
  },
  async record() {
    if (this.rec) { this.rec.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream); const chunks = [];
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); this.rec = null; $('#trRecord span:last-child').textContent = 'Mit Mikrofon aufnehmen'; const b = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); this.setFile(new File([b], 'aufnahme-' + new Date().toISOString().slice(11, 19).replace(/:/g, '') + '.webm', { type: b.type })); };
      rec.start(); this.rec = rec; $('#trRecord span:last-child').textContent = '⏹ Aufnahme beenden'; toast('Aufnahme läuft …');
    } catch { toast('Kein Mikrofonzugriff.'); }
  },
  prog(f, m) { const p = $('#trProg'); p.hidden = !(f >= 0 && f < 1); p.firstElementChild.style.width = Math.round(f * 100) + '%'; if (m != null) $('#trText').textContent = m; },
  async run() {
    if (this.busy || !this.file) return; this.busy = true; $('#trGo').disabled = true;
    const t0 = performance.now();
    try {
      this.prog(0.03, 'Lese Tonspur …');
      const dec = await decodeFile(this.file, 16000);
      if (dec.duration > 3 * 3600) throw new Error('Datei ist länger als 3 Stunden.');
      const lang = $('#trLang').value, model = $('#trModel [aria-pressed="true"]').dataset.m, task = $('#trTask [aria-pressed="true"]').dataset.t;
      const out = await STT.run(dec.pcm.slice(), { model, language: lang, task }, (f, m) => this.prog(f, m));
      const chunks = (out.chunks && out.chunks.length ? out.chunks : [{ text: out.text, timestamp: [0, dec.duration] }]);
      this.segs = chunks.map((c, i) => ({ start: c.timestamp[0] ?? 0, end: c.timestamp[1] ?? (chunks[i + 1] ? chunks[i + 1].timestamp[0] : dec.duration), text: (c.text || '').trim() })).filter(s => s.text);
      this.duration = dec.duration; this.lang = task === 'translate' ? 'en' : (lang === 'auto' ? 'de' : lang);
      this.projectId = null; this.renderSegs();
      this.prog(1, `✓ ${this.segs.length} Abschnitte aus ${mmss(dec.duration)} erkannt (${fmt((performance.now() - t0) / 1000, 1)} s).`);
    } catch (e) { console.error(e); this.prog(1, '⚠ ' + (HOST.inClaude && !(LOCAL && LOCAL.stt) && !window.__autolabSTT ? 'Die Spracherkennung kann in der Claude-Ansicht nicht geladen werden (Modell-Downloads sind dort gesperrt). Öffne Clipsmith über den direkten Link, um zu transkribieren.' : e.message)); }
    finally { this.busy = false; $('#trGo').disabled = false; }
  },
  renderSegs() {
    $('#trEmpty').hidden = !!this.segs.length; $('#trResult').hidden = !this.segs.length;
    const box = $('#trSegs'); box.innerHTML = '';
    this.segs.forEach((s, i) => {
      const r = document.createElement('div'); r.className = 'segrow'; r.dataset.i = i;
      r.innerHTML = `<button class="ts" title="Hierhin springen">${mmss(s.start)}</button><div contenteditable="true" spellcheck="true">${esc(s.text)}</div><button class="x" title="Abschnitt löschen" aria-label="Abschnitt löschen">${ic('x')}</button>`;
      r.querySelector('.ts').onclick = () => { const m = $('#trMediaBox video, #trMediaBox audio'); if (m) { m.currentTime = s.start; m.play().catch(() => {}); } };
      r.querySelector('[contenteditable]').oninput = e => { s.text = e.target.textContent.trim(); this.stats(); };
      r.querySelector('.x').onclick = () => { this.segs.splice(i, 1); this.renderSegs(); };
      box.appendChild(r);
    });
    $('#trPlain').value = this.text(); this.plainDirty = false; this.stats();
  },
  stats() { const t = this.text(); const w = t.split(/\s+/).filter(Boolean).length; $('#trStats').textContent = `${w} Wörter · ${this.segs.length} Abschnitte`; },
  showPlain(on) {
    if (!on && this.plainDirty) { // Fließtext-Änderungen zurück in Abschnitte verteilen
      const sents = splitSentences($('#trPlain').value.replace(/\n+/g, ' '));
      const start = this.segs[0] ? this.segs[0].start : 0, end = this.segs.length ? this.segs[this.segs.length - 1].end : sents.length * 3;
      const tot = sents.reduce((a, s) => a + s.length, 0) || 1; let t = start;
      this.segs = sents.map(s => { const d = (end - start) * s.length / tot; const seg = { start: t, end: t + d, text: s }; t += d; return seg; });
      this.renderSegs();
    }
    $('#trSegs').hidden = on; $('#trPlain').hidden = !on; if (on) $('#trPlain').value = this.text();
  },
  highlight(t) { $$('#trSegs .segrow').forEach(r => { const s = this.segs[+r.dataset.i]; r.classList.toggle('on', !!s && t >= s.start && t < s.end); }); },
  text() { return this.segs.map(s => s.text).join(' ').replace(/\s+/g, ' ').trim(); },
  baseName() { return (this.file ? this.file.name.replace(/\.[^.]+$/, '') : '') || this.text().slice(0, 50) || 'Transkript'; },
  exportAs(kind) {
    const n = slug(this.baseName());
    const tl = this.segs.map(s => ({ start: s.start, end: s.end, text: s.text }));
    if (kind === 'txt') download(new Blob([this.segs.map(s => s.text).join('\n')], { type: 'text/plain;charset=utf-8' }), n + '.txt');
    if (kind === 'srt') download(new Blob([toSRT(tl, 10)], { type: 'application/x-subrip' }), n + '.srt');
    if (kind === 'vtt') download(new Blob([toVTT(tl, 10)], { type: 'text/vtt' }), n + '.vtt');
    if (kind === 'json') download(new Blob([JSON.stringify({ language: this.lang, segments: this.segs }, null, 2)], { type: 'application/json' }), n + '.json');
  },
  burn() {
    if (!this.file) return toast('Für eingebrannte Untertitel wird die Originaldatei benötigt.');
    App.go('studio', { own: { file: this.file, segments: this.segs.map(s => ({ ...s })), title: this.baseName() } });
  },
  /** Satzzeichen und Großschreibung per KI ergänzen – Abschnitte und Zeiten bleiben gleich */
  async punctuate() {
    if (!AI.ready) { toast('Für die KI in den Optionen einen Claude-Schlüssel hinterlegen.'); return App.go('optionen'); }
    if (!this.segs.length) return;
    const btn = $('#trPunct'); btn.disabled = true; this.prog(0.5, 'KI setzt Satzzeichen …');
    try {
      const schema = { type: 'object', additionalProperties: false, required: ['lines'], properties: { lines: { type: 'array', items: { type: 'string' } } } };
      const out = [];
      for (let i = 0; i < this.segs.length; i += 120) {
        const part = this.segs.slice(i, i + 120).map(s => s.text);
        const r = await AI.json('You restore punctuation and capitalization in speech-recognition transcripts. Never add, remove or reorder words, except fixing obvious misrecognitions of common words. Keep exactly one output line per input line.',
          `Language: ${this.lang === 'en' ? 'English' : 'German'}. Fix punctuation and capitalization of these ${part.length} transcript lines (they belong together, sentences may continue across lines). Return the same number of lines.\n\n${JSON.stringify(part)}`, schema);
        if (!r.lines || r.lines.length !== part.length) throw new Error('Die KI hat die Abschnitte verändert – bitte erneut versuchen.');
        out.push(...r.lines);
      }
      out.forEach((t, i) => { this.segs[i].text = t.trim(); });
      this.renderSegs(); this.prog(1, '✓ Satzzeichen und Großschreibung ergänzt.');
    } catch (e) { this.prog(1, '⚠ ' + e.message); }
    finally { btn.disabled = false; }
  },
  async summary() {
    if (!AI.ready) { toast('Für KI-Zusammenfassungen in den Einstellungen einen Claude-Schlüssel hinterlegen.'); return App.go('optionen'); }
    const box = $('#trSumBox'); box.hidden = false; box.innerHTML = '<span class="hint">KI fasst zusammen …</span>';
    try {
      const r = await AI.summarize(this.text(), this.lang);
      box.innerHTML = `<b>Zusammenfassung</b><p style="margin:4px 0 8px">${esc(r.summary)}</p><b>Kernaussagen</b><ul style="margin:4px 0 8px;padding-left:18px">${r.keypoints.map(k => `<li>${esc(k)}</li>`).join('')}</ul><b>Hook-Idee</b><p style="margin:4px 0 0">„${esc(r.hook)}“</p>`;
      this.summaryData = r;
    } catch (e) { box.innerHTML = '⚠ ' + esc(e.message); }
  },
  async save() {
    if (!this.segs.length) return;
    const files = {}; if (this.file && this.file.size < 300e6) files.media = this.file;
    const meta = { kind: 'text', title: this.baseName(), text: this.text(), segments: this.segs, lang: this.lang, duration: this.duration || (this.segs.length ? this.segs[this.segs.length - 1].end : 0), status: 'fertig', fileName: this.file && this.file.name, srt: toSRT(this.segs, 10) };
    if (this.summaryData) meta.summary = this.summaryData;
    if (this.projectId) { const p = await DB.get(this.projectId); if (p) Object.assign(meta, { id: p.id, created: p.created, files: p.files }); }
    const p = await DB.save(meta, files); this.projectId = p.id;
    toast('✓ Transkript gespeichert' + (this.file && !files.media ? ' (ohne Mediendatei, zu groß)' : ''));
  }
});
