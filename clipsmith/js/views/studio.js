"use strict";
/* =========================================================================
   Studio: Text → Video (mit KI), eigenes Video mit Auto-Untertiteln
   ========================================================================= */
const STYLE_DEFAULT = { bg: 'gradient', color: 0, vary: true, cap: 'pop', capWords: 2, capPos: 0.62, font: 'montserrat', title: '', headlines: true, music: 'lofi', musicVol: 0.2, hi: '#ffe14d' };

App.view('studio', {
  title: 'Text → Video', sub: 'Skript, Stimme, Szenen und Untertitel – automatisch geschnitten',
  mode: 'ai', scenes: [], comp: null, audio: null, sr: OUT_SR, dirty: true, projectId: null, meta: {}, own: null,
  player: new Audio(), playing: false, busy: false,
  init() {
    this.style = Object.assign({}, STYLE_DEFAULT, store.get('studioStyle', {}));
    $$('#stMode button').forEach(b => b.onclick = () => this.setMode(b.dataset.m));
    $('#stGenAi').onclick = () => this.genAi();
    $('#stSplit').onclick = () => { const t = $('#stScript').value.trim(); if (!t) return toast('Erst Text eingeben.'); this.scenes = scenesFromText(t).map(s => this.mkScene(s)); this.meta.title = this.meta.title || t.slice(0, 50); this.markDirty(); this.renderScenes(); };
    $('#stAddScene').onclick = () => { this.scenes.push(this.mkScene({ voiceover: '', headline: '', emoji: '✨' })); this.markDirty(); this.renderScenes(); const tas = $$('#stScenes textarea'); tas[tas.length - 1] && tas[tas.length - 1].focus(); };
    $('#stScript').value = store.get('studioScript', '');
    $('#stScript').oninput = e => store.set('studioScript', e.target.value);
    $('#stTopic').value = store.get('studioTopic', '');
    $('#stTopic').oninput = e => store.set('studioTopic', e.target.value);
    // Stimme
    this.fillVoices(); App.on('voicechange', () => this.fillVoices());
    $('#stVoice').onchange = e => { VS.slots.A.voice = e.target.value; VS.slots.A.sid = 0; saveVS(); this.markDirty(); };
    // Stil
    const st = this.style; const set = (k, v, redraw = true) => { st[k] = v; store.set('studioStyle', st); if (this.comp) { this.comp._chunks = null; } redraw && this.draw(this.time()); };
    const chips = (sel, attr, key) => { $$(sel + ' button').forEach(b => { b.setAttribute('aria-pressed', b.dataset[attr] === String(st[key])); b.onclick = () => { set(key, b.dataset[attr]); $$(sel + ' button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; }); };
    chips('#stCap', 'cap', 'cap'); chips('#stBg', 'bg', 'bg');
    $('#stCapWords').value = st.capWords; $('#stCapWords').onchange = e => set('capWords', +e.target.value);
    $('#stCapPos').value = st.capPos; $('#stCapPos').onchange = e => set('capPos', +e.target.value);
    $('#stFont').value = st.font; $('#stFont').onchange = e => { set('font', e.target.value); document.fonts && document.fonts.load(`900 40px ${CAP_FONTS[e.target.value][0]}`).then(() => this.draw(this.time())).catch(() => {}); };
    $('#stTitle').value = st.title; $('#stTitle').oninput = e => set('title', e.target.value);
    $('#stVary').checked = st.vary; $('#stVary').onchange = e => { set('vary', e.target.checked); this.renderScenes(); };
    $('#stHeads').checked = st.headlines; $('#stHeads').onchange = e => set('headlines', e.target.checked);
    $('#stColors').innerHTML = COLORS.map((c, i) => `<button class="iconbtn" data-c="${i}" aria-label="Farbwelt ${i + 1}" aria-pressed="${i === st.color}" style="border-radius:50%;width:28px;height:28px;background:linear-gradient(135deg,${c[0]},${c[1]});border:2px solid var(--panel);box-shadow:0 0 0 ${i === st.color ? 2 : 1}px ${i === st.color ? 'var(--ink)' : 'var(--line2)'}"></button>`).join('');
    $$('#stColors button').forEach(b => b.onclick = () => { set('color', +b.dataset.c); $$('#stColors button').forEach(x => x.style.boxShadow = `0 0 0 ${x === b ? 2 : 1}px ${x === b ? 'var(--ink)' : 'var(--line2)'}`); this.renderScenes(); });
    $('#stMusic').innerHTML = Object.entries(MUSIC).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    $('#stMusic').value = st.music; $('#stMusic').onchange = e => { set('music', e.target.value, false); this.markDirty(); };
    $('#stMusicVol').value = st.musicVol; $('#stMusicVol').onchange = e => { set('musicVol', +e.target.value, false); this.markDirty(); };
    // Vorlagen
    this.tplLang = store.get('tplFilter', 'fun');
    $$('#tplFilter button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.l === this.tplLang); b.onclick = () => { this.tplLang = b.dataset.l; store.set('tplFilter', b.dataset.l); $$('#tplFilter button').forEach(x => x.setAttribute('aria-pressed', x === b)); this.renderTemplates(); }; });
    this.renderTemplates();
    document.fonts && document.fonts.ready.then(() => this.renderTemplates());
    // Wiedergabe
    $('#stRender').onclick = () => this.render();
    $('#stPlay').onclick = () => this.togglePlay();
    $('#stScrub').oninput = e => { const t = +e.target.value; this.seek(t); };
    $('#stExport').onclick = () => this.export();
    $('#stPost').onclick = () => this.post();
    this.player.addEventListener('ended', () => this.stop());
    this.setMode(store.get('studioMode', 'ai'));
    this.idle();
  },
  enter(data) {
    $('#stAiHint').textContent = AI.ready ? AI.label : 'Claude-Schlüssel in den Optionen hinterlegen';
    if (!data) { this.draw(this.time()); return; }
    if (data.template) { const t = VIDEO_TEMPLATES.find(x => x.id === data.template); if (t) this.applyTemplate(t, true); }
    if (data.text) { this.reset(); this.setMode('text'); $('#stScript').value = data.text; store.set('studioScript', data.text); this.scenes = scenesFromText(data.text).map(s => this.mkScene(s)); this.meta.title = data.title || data.text.slice(0, 50); this.renderScenes(); toast('Szenen erstellt – jetzt „Vertonen & Vorschau“'); }
    if (data.own) { this.reset(); this.loadOwn(data.own); }
    if (data.project) this.loadProject(data.project);
    this.draw(0);
  },
  leave() { this.stop(); },
  reset() { this.stop(); this.scenes.forEach(s => s.media && URL.revokeObjectURL(s.media.url)); this.scenes = []; this.comp = null; this.audio = null; this.projectId = null; this.meta = {}; this.own = null; this.markDirty(); this.renderScenes(); },
  setMode(m) {
    if (this.own && m !== 'own') { this.own = null; this.comp = null; this.markDirty(); }
    this.mode = m; store.set('studioMode', m === 'own' ? 'ai' : m);
    $$('#stMode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
    $('#stAi').hidden = m !== 'ai'; $('#stText').hidden = m !== 'text'; $('#stOwn').hidden = m !== 'own' || !!this.own;
    this.renderScenes();
  },
  renderTemplates() {
    const box = $('#stTemplates'); box.innerHTML = '';
    const f = this.tplLang;
    VIDEO_TEMPLATES.filter(t => f === 'fun' ? t.fun : f === 'en' ? t.lang === 'en' && !t.fun : t.lang === 'de' && !t.fun).forEach(t => {
      box.appendChild(templateCard(t, x => this.applyTemplate(x)));
    });
  },
  async applyTemplate(t, skipAsk) {
    if (!skipAsk && (this.scenes.length || this.own) && !(await confirmBox('Vorlage laden?', 'Deine aktuellen Szenen werden ersetzt.', 'Vorlage laden'))) return;
    this.reset(); this.setMode('text');
    VS.slots.A.voice = t.voice; VS.slots.A.sid = 0; VS.dialog = false; saveVS(); this.fillVoices(); App.emit('voicechange');
    Object.assign(this.style, STYLE_DEFAULT, t.style); store.set('studioStyle', this.style); this.syncStyle();
    this.scenes = t.scenes.map(([voiceover, headline, emoji]) => this.mkScene({ voiceover, headline, emoji }));
    this.meta = { title: t.name, caption: t.caption, hashtags: t.hashtags.slice() };
    $('#stScript').value = t.scenes.map(x => x[0]).join('\n\n'); store.set('studioScript', $('#stScript').value);
    this.renderScenes(); this.draw(0);
    this.msg(`Lade Bilder für „${t.name}“ …`);
    // Szenenbilder der Vorlage laden (wie selbst hochgeladene Bilder – austauschbar per Klick)
    const scenes = this.scenes; let ok = 0;
    await Promise.all(t.scenes.map(async (_, i) => {
      try {
        const r = await fetch(TPL_IMG(t.id, i)); if (!r.ok) return;
        const blob = await r.blob(); if (this.scenes !== scenes || !scenes[i]) return;
        this.setMedia(scenes[i], new File([blob], `${t.id}-${i}.jpg`, { type: blob.type || 'image/jpeg' }), true); ok++;
      } catch {}
    }));
    if (this.scenes !== scenes) return;
    this.renderScenes(); this.draw(0);
    this.msg(`✓ Vorlage „${t.name}“ geladen${ok ? ` mit ${ok} Bildern` : ''}. Danach kannst du Texte ändern, Bilder per Klick tauschen und neu vertonen.`);
    toast('Vorlage geladen – wird jetzt vertont');
    // Ein-Klick-Video: direkt vertonen, damit sofort eine Vorschau läuft
    $('.stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
    await this.render();
    if (this.comp && !this.dirty) this.play();
  },
  syncStyle() {
    const st = this.style;
    $$('#stCap button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cap === st.cap));
    $$('#stBg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.bg === st.bg));
    $('#stCapWords').value = st.capWords; $('#stCapPos').value = st.capPos; $('#stFont').value = st.font;
    $('#stTitle').value = st.title || ''; $('#stVary').checked = st.vary; $('#stHeads').checked = st.headlines;
    $('#stMusic').value = st.music; $('#stMusicVol').value = st.musicVol;
    $$('#stColors button').forEach(x => x.style.boxShadow = `0 0 0 ${+x.dataset.c === st.color ? 2 : 1}px ${+x.dataset.c === st.color ? 'var(--ink)' : 'var(--line2)'}`);
  },
  fillVoices() {
    if (LOCAL) { const cur = VS.slots.A.voice === NO_VOICE ? NO_VOICE : realVoice(VS.slots.A.voice); $('#stVoice').innerHTML = `<option value="${NO_VOICE}">Ohne Sprecher – nur Musik & Untertitel</option>` + Object.keys(LOCAL.voices).map(k => `<option value="${k}">${esc(LOCAL.voices[k].label)} – ${esc(LOCAL.voices[k].desc)}</option>`).join(''); $('#stVoice').value = cur; return; }
    const cur = VS.slots.A.voice; const groups = { de: 'Deutsch', en: 'English' };
    let html = Object.entries(groups).map(([l, n]) => `<optgroup label="${n}">${CURATED.filter(c => langOf(c[0]) === l).map(c => `<option value="${c[0]}">${esc(c[1])} – ${esc(c[2])}</option>`).join('')}</optgroup>`).join('');
    if (!CURATED.some(c => c[0] === cur) && cur !== NO_VOICE) html = `<option value="${cur}">${esc(voiceLabel(cur))}</option>` + html;
    html = `<option value="${NO_VOICE}">Ohne Sprecher – nur Musik & Untertitel</option>` + html;
    $('#stVoice').innerHTML = html; $('#stVoice').value = cur;
  },
  mkScene(s) { return { voiceover: s.voiceover || '', headline: s.headline || '', emoji: s.emoji || '', mood: s.mood || null, color: s.color ?? null, media: null }; },
  markDirty() { this.dirty = true; $('#stDirty').textContent = this.scenes.length || this.own ? 'Änderungen noch nicht vertont' : ''; $('#stExport').disabled = true; $('#stPost').disabled = !this.projectId; $('#stPlay').disabled = !this.comp; },
  msg(t) { $('#stMsg').textContent = t; },
  prog(f, m) { const p = $('#stProg'); p.hidden = !(f >= 0 && f < 1); p.firstElementChild.style.width = Math.round(f * 100) + '%'; if (m != null) $('#stProgText').textContent = m; },

  /* ---------- KI ---------- */
  async genAi() {
    const topic = $('#stTopic').value.trim(); if (!topic) { toast('Gib ein Thema ein.'); $('#stTopic').focus(); return; }
    if (!AI.ready) { toast('Für KI-Videos in den Einstellungen einen Claude-Schlüssel hinterlegen – oder „Eigener Text“ nutzen.', 4000); return App.go('optionen'); }
    const btn = $('#stGenAi'); btn.disabled = true; this.msg('✨ KI schreibt Skript und plant Szenen …');
    try {
      const lang = langOf(VS.slots.A.voice);
      const plan = await AI.videoPlan({ topic, lang, seconds: +$('#stLen').value, tone: $('#stTone').value, format: $('#stFormat').value, extra: $('#stExtra').value.trim() });
      this.reset(); this.setMode('ai');
      this.scenes = plan.scenes.map(s => this.mkScene(s));
      this.meta = { title: plan.title, caption: plan.caption, hashtags: plan.hashtags, hook: plan.hook, topic };
      $('#stScript').value = plan.scenes.map(s => s.voiceover).join('\n\n'); store.set('studioScript', $('#stScript').value);
      this.renderScenes(); this.msg(`✓ „${plan.title}“ – ${plan.scenes.length} Szenen. Jetzt prüfen, anpassen und vertonen.`);
    } catch (e) { this.msg('⚠ ' + e.message); }
    finally { btn.disabled = false; }
  },

  /* ---------- Szenen-Editor ---------- */
  renderScenes() {
    const box = $('#stScenes');
    if (this.own) {
      box.innerHTML = `<div class="note"><b>${esc(this.own.title)}</b><br>Eigenes ${this.own.isVideo ? 'Video' : 'Audio'} mit ${this.own.segments.length} Untertitel-Abschnitten. Texte bearbeitest du in der <a href="#transcribe">Transkription</a>; Stil und Schrift stellst du unten ein.</div>`;
      $('#stSceneInfo').textContent = ''; return;
    }
    if (!this.scenes.length) { box.innerHTML = '<div class="empty"><b>Noch keine Szenen</b>Lass die KI ein Skript schreiben oder füge eigenen Text ein.</div>'; $('#stSceneInfo').textContent = ''; return; }
    box.innerHTML = '';
    const est = estimateDuration(this.scenes.flatMap((s, i) => parseScript(s.voiceover, false, i)));
    $('#stSceneInfo').textContent = `· ${this.scenes.length} Szenen · ca. ${Math.round(est.dur)} s`;
    this.scenes.forEach((s, i) => {
      const ci = s.color != null ? s.color : (this.style.vary ? (this.style.color + i) % COLORS.length : this.style.color); const [c1, c2] = COLORS[ci];
      const el = document.createElement('div'); el.className = 'scene'; el.dataset.i = i;
      el.innerHTML = `<label class="sw" style="background:linear-gradient(135deg,${c1},${c2})" title="Bild oder Video für diese Szene">${s.media ? (s.media.type === 'video' ? `<video src="${s.media.url}" muted playsinline></video>` : `<img src="${s.media.url}" alt="">`) : esc(s.emoji || '＋')}<input type="file" accept="image/*,video/*" hidden></label>
        <div class="fields">
          <div class="hd">Szene ${i + 1}${s.start != null && this.comp ? ` · ${mmss(s.start)}–${mmss(s.end)}` : ''}<span class="spacer"></span>
            ${s.media ? '<button class="btn small ghost" data-a="nomedia" title="Bild entfernen">Bild ✕</button>' : ''}
            <button class="btn small ghost" data-a="up" aria-label="Nach oben" ${i ? '' : 'disabled'}>↑</button><button class="btn small ghost" data-a="down" aria-label="Nach unten" ${i < this.scenes.length - 1 ? '' : 'disabled'}>↓</button><button class="btn small ghost danger" data-a="del" aria-label="Szene löschen">${ic('trash')}</button></div>
          <textarea class="inp" rows="2" placeholder="Gesprochener Text dieser Szene …" aria-label="Gesprochener Text Szene ${i + 1}">${esc(s.voiceover)}</textarea>
          <div class="row"><input class="inp emojiin" value="${esc(s.emoji)}" maxlength="4" aria-label="Emoji"><input class="inp" value="${esc(s.headline)}" maxlength="40" placeholder="Überschrift auf dem Bild" aria-label="Überschrift"></div>
        </div>`;
      const [ta] = el.getElementsByTagName('textarea'); const [emo, head] = el.querySelectorAll('.row input');
      ta.oninput = () => { s.voiceover = ta.value; this.markDirty(); };
      emo.oninput = () => { s.emoji = emo.value.trim(); const sw = el.querySelector('.sw'); if (!s.media) sw.firstChild.textContent = s.emoji || '＋'; this.draw(this.time()); };
      head.oninput = () => { s.headline = head.value; this.draw(this.time()); };
      ta.onfocus = head.onfocus = () => { $$('#stScenes .scene').forEach(x => x.classList.toggle('on', x === el)); if (this.comp && s.start != null && !this.playing) this.seek(s.start + 0.4); };
      el.querySelector('input[type=file]').onchange = e => { const f = e.target.files[0]; if (f) this.setMedia(s, f); };
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
        const a = b.dataset.a;
        if (a === 'del') { this.scenes.splice(i, 1); this.markDirty(); }
        if (a === 'up') { [this.scenes[i - 1], this.scenes[i]] = [this.scenes[i], this.scenes[i - 1]]; this.markDirty(); }
        if (a === 'down') { [this.scenes[i + 1], this.scenes[i]] = [this.scenes[i], this.scenes[i + 1]]; this.markDirty(); }
        if (a === 'nomedia') { URL.revokeObjectURL(s.media.url); s.media = null; this.draw(this.time()); }
        this.renderScenes();
      });
      box.appendChild(el);
    });
  },
  setMedia(s, f, quiet) {
    if (!/^(image|video)\//.test(f.type)) return toast('Bitte Bild oder Video wählen.');
    const url = URL.createObjectURL(f); const isV = f.type.startsWith('video');
    const el = isV ? Object.assign(document.createElement('video'), { src: url, muted: true, loop: true, playsInline: true, preload: 'auto' }) : new Image();
    if (!isV) el.src = url;
    (isV ? el.addEventListener('loadeddata', () => this.draw(this.time())) : el.onload = () => this.draw(this.time()));
    if (s.media) URL.revokeObjectURL(s.media.url);
    s.media = { type: isV ? 'video' : 'img', el, url, blob: f };
    if (!quiet) this.renderScenes();
  },

  /* ---------- Eigenes Video ---------- */
  loadOwn(o) {
    const isVideo = o.file.type.startsWith('video') || /\.(mp4|mov|webm|mkv)$/i.test(o.file.name);
    const url = URL.createObjectURL(o.file);
    const el = document.createElement(isVideo ? 'video' : 'audio'); el.src = url; el.playsInline = true; el.preload = 'auto';
    this.own = { ...o, isVideo, el, url };
    this.meta = { title: o.title };
    this.style.headlines && ($('#stHeads').checked = this.style.headlines);
    this.setMode('own'); this.markDirty();
    this.msg(`Eigenes ${isVideo ? 'Video' : 'Audio'} geladen. Untertitel-Stil wählen, dann „Vertonen & Vorschau“.`);
  },

  /* ---------- Rendern ---------- */
  async render() {
    if (this.busy) return;
    this.stop();
    if (this.own) return this.renderOwn();
    if (!this.scenes.some(s => s.voiceover.trim())) return toast('Erst Szenen mit Text anlegen.');
    this.busy = true; $('#stRender').disabled = true; $('#stRenderLabel').textContent = 'Vertone …';
    try {
      VS.dialog = false;
      const segs = this.scenes.flatMap((s, i) => parseScript(s.voiceover, false, i));
      const parts = await synthSegments(segs, (f, m) => this.prog(f * 0.85, m));
      this.prog(0.88, 'Schneide Szenen & mische Ton …');
      const mix = await renderMix(parts, { gap: VS.gap, pitch: VS.pitch, fx: VS.fx, loud: VS.loud, sceneGap: 0.3 });
      // Szenen-Zeiten aus der Tonspur ableiten
      this.scenes.forEach((s, i) => { const f = mix.timeline.find(x => x.scene === i); s.start = f ? f.start : null; });
      const withStart = this.scenes.filter(s => s.start != null);
      withStart.forEach((s, j) => { s.start = j === 0 ? 0 : Math.max(0, s.start - 0.15); });
      withStart.forEach((s, j) => { s.end = withStart[j + 1] ? withStart[j + 1].start : mix.duration + 0.2; });
      this.prog(0.94, 'Erzeuge Musik …');
      const music = await renderMusic(this.style.music, mix.duration + 0.3);
      const final = music ? mixMusicUnder(mix.pcm, music, this.style.musicVol * 2.2) : mix.pcm;
      this.audio = final; this.sr = OUT_SR;
      const dur = final.length / OUT_SR;
      this.comp = { duration: dur, timeline: mix.timeline, words: wordTimes(mix.timeline), env: envelope(final, OUT_SR), scenes: withStart, style: this.style, base: null };
      this.setPlayerSrc(wavBlob(final, OUT_SR));
      this.dirty = false; this.afterRender();
      this.prog(1, `✓ ${fmt(dur, 1)} s Video bereit – Vorschau abspielen oder exportieren.`);
      App.emit('engine', { s: 'ok', msg: 'Stimmen bereit' });
    } catch (e) {
      console.error(e);
      // In der Claude-Ansicht sind die Stimmen-Downloads gesperrt: automatisch ohne Sprecher weitermachen
      if (HOST.inClaude && !LOCAL && VS.slots.A.voice !== NO_VOICE) {
        VS.slots.A.voice = NO_VOICE; saveVS(); this.fillVoices();
        this.busy = false; await this.render();
        $('#stProgText').textContent += ' Hinweis: KI-Stimmen laden nur über den direkten Link – hier läuft das Video mit Musik & Untertiteln.';
        return;
      }
      this.prog(1, '⚠ ' + e.message);
    }
    finally { this.busy = false; $('#stRender').disabled = false; $('#stRenderLabel').textContent = 'Vertonen & Vorschau'; }
  },
  async renderOwn() {
    const o = this.own; this.busy = true; $('#stRender').disabled = true;
    try {
      this.prog(0.2, 'Analysiere Tonspur …');
      const dec = await decodeFile(o.file, OUT_SR);
      const tl = o.segments.map(s => ({ start: s.start, end: Math.min(s.end, dec.duration), text: s.text }));
      this.audio = o.isVideo ? null : dec.pcm; this.sr = OUT_SR;
      this.comp = { duration: dec.duration, timeline: tl, words: wordTimes(tl), env: envelope(dec.pcm, OUT_SR), scenes: [], style: this.style, base: o.isVideo ? { el: o.el } : null };
      if (!o.isVideo) this.setPlayerSrc(o.file);
      await new Promise(r => o.el.readyState >= 2 ? r() : (o.el.addEventListener('loadeddata', r, { once: true }), o.el.load()));
      this.dirty = false; this.afterRender();
      this.prog(1, `✓ Untertitel liegen auf deinem ${o.isVideo ? 'Video' : 'Audio'} – abspielen oder exportieren.`);
    } catch (e) { this.prog(1, '⚠ ' + e.message); }
    finally { this.busy = false; $('#stRender').disabled = false; }
  },
  afterRender() {
    $('#stScrub').disabled = false; $('#stScrub').max = this.comp.duration; $('#stScrub').value = 0;
    $('#stPlay').disabled = false; $('#stExport').disabled = false; $('#stDirty').textContent = '';
    this.renderScenes(); this.draw(0);
  },
  setPlayerSrc(blob) { if (this.player.src) URL.revokeObjectURL(this.player.src); this.player.src = URL.createObjectURL(blob); },
  master() { return this.comp && this.comp.base ? this.comp.base.el : this.player; },
  time() { const m = this.master(); return this.comp ? (m.currentTime || 0) : 0; },
  seek(t) { const m = this.master(); m.currentTime = Math.max(0, Math.min(this.comp ? this.comp.duration : 0, t)); this.syncMedia(t); this.draw(t); },
  syncMedia(t) { if (!this.comp) return; this.comp.scenes.forEach(s => { if (s.media && s.media.type === 'video') { const local = Math.max(0, t - s.start); try { s.media.el.currentTime = local % (s.media.el.duration || 1); } catch {} } }); },
  togglePlay() { this.playing ? this.stop() : this.play(); },
  play() {
    if (!this.comp || exporting) return; const m = this.master();
    if (m.currentTime >= this.comp.duration - 0.05) m.currentTime = 0;
    m.play().catch(() => {}); this.playing = true;
    this.comp.scenes.forEach(s => s.media && s.media.type === 'video' && s.media.el.play().catch(() => {}));
    $('#stPlay').innerHTML = ic('pause') + '<span>Pause</span>';
    const tick = () => { if (!this.playing) return; const t = m.currentTime; this.draw(t); $('#stScrub').value = t; if (m.ended || m.paused) return this.stop(); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  },
  stop() {
    this.playing = false; const m = this.master(); m && m.pause && m.pause();
    this.comp && this.comp.scenes.forEach(s => s.media && s.media.type === 'video' && s.media.el.pause());
    $('#stPlay').innerHTML = ic('play') + '<span>Abspielen</span>';
  },
  draw(t) {
    const cv = $('#stCanvas'); const g = cv.getContext('2d');
    const comp = this.comp || this.draftComp();
    drawFrame(g, cv.width, cv.height, t || 0, comp);
    $('#stTime').textContent = `${mmss(t)} / ${mmss(this.comp ? this.comp.duration : 0)}`;
    if (this.comp) { const i = sceneAt(this.comp, t); $$('#stScenes .scene').forEach((el, j) => el.classList.toggle('on', this.comp.scenes[i] && this.scenes.indexOf(this.comp.scenes[i]) === j)); }
  },
  /** Vorschau vor dem Vertonen: erste Szene mit Beispiel-Untertitel */
  draftComp() {
    const s0 = this.scenes[0];
    const text = s0 && s0.voiceover ? cleanSpoken(s0.voiceover).split(/\s+/).slice(0, 6).join(' ') : 'Dein Video beginnt hier';
    const tl = [{ start: 0, end: 2.4, text }];
    return { duration: 0, timeline: tl, words: wordTimes(tl), env: null, scenes: s0 ? [Object.assign(s0, { start: s0.start ?? 0, end: s0.end ?? 3 })] : [], style: this.style, base: this.own && this.own.isVideo ? { el: this.own.el } : null };
  },
  idle() {
    const loop = () => {
      if (App.current === 'studio' && !this.playing && !exporting && document.visibilityState === 'visible' && !matchMedia('(prefers-reduced-motion: reduce)').matches) this.draw(this.time());
      setTimeout(() => requestAnimationFrame(loop), 80);
    };
    loop();
  },

  /* ---------- Export & Speichern ---------- */
  async export(thenPost) {
    if (!this.comp || this.dirty) return toast('Erst „Vertonen & Vorschau“.');
    this.stop(); $('#stExport').disabled = true; $('#stRender').disabled = true;
    try {
      const blob = await exportComp(this.comp, this.audio, this.sr, f => this.prog(f * 0.97, `Exportiere Video … ${Math.round(f * 100)} % (Tab bitte geöffnet lassen)`), t => this.draw(t));
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      this.prog(0.99, 'Speichere in der Bibliothek …');
      const title = this.meta.title || (this.own && this.own.title) || (this.scenes[0] && this.scenes[0].voiceover.slice(0, 50)) || 'Video';
      const files = { video: blob };
      const meta = {
        kind: 'video', title, duration: this.comp.duration, ext, status: 'fertig', thumb: thumbOf(this.comp, Math.min(1.2, this.comp.duration / 3)),
        voice: this.own ? 'Original-Ton' : voiceLabel(VS.slots.A.voice), caption: this.meta.caption || '', hashtags: this.meta.hashtags || defaultTags(),
        text: this.comp.timeline.map(s => s.text).join(' '), style: { ...this.style }, srt: toSRT(this.comp.timeline)
      };
      if (!this.own) {
        meta.scenes = this.scenes.map(s => ({ voiceover: s.voiceover, headline: s.headline, emoji: s.emoji, mood: s.mood, color: s.color, hasMedia: !!s.media, mediaType: s.media && s.media.type }));
        this.scenes.forEach((s, i) => { if (s.media && s.media.blob && s.media.blob.size < 150e6) files['media' + i] = s.media.blob; });
      }
      if (this.projectId) { const p = await DB.get(this.projectId); if (p) Object.assign(meta, { id: p.id, created: p.created, tiktok: p.tiktok }); }
      const p = await DB.save(meta, files); this.projectId = p.id;
      download(blob, `${slug(title)}.${ext}`);
      this.prog(1, `✓ Video exportiert (${ext.toUpperCase()}, ${mb(blob.size)}) und in der Bibliothek gespeichert.`);
      $('#stPost').disabled = false;
      if (thenPost) openPublish(p.id);
    } catch (e) { console.error(e); this.prog(1, '⚠ Export fehlgeschlagen: ' + e.message); }
    finally { $('#stExport').disabled = !this.comp || this.dirty; $('#stRender').disabled = false; }
  },
  async post() {
    if (this.projectId && !this.dirty) return openPublish(this.projectId);
    if (!this.comp || this.dirty) return toast('Erst vertonen, dann exportieren.');
    this.export(true);
  },
  async loadProject(id) {
    const p = await DB.get(id); if (!p || !p.scenes) return toast('Projekt kann nicht bearbeitet werden.');
    this.reset(); this.setMode('text');
    Object.assign(this.style, p.style || {}); store.set('studioStyle', this.style);
    this.scenes = p.scenes.map(s => this.mkScene(s));
    for (let i = 0; i < p.scenes.length; i++) if (p.scenes[i].hasMedia) { const b = await DB.getFile(p.id + ':media' + i); if (b) this.setMedia(this.scenes[i], new File([b], 'media' + i, { type: b.type })); }
    this.projectId = p.id; this.meta = { title: p.title, caption: p.caption, hashtags: p.hashtags };
    this.syncStyle();
    this.renderScenes(); this.markDirty(); $('#stPost').disabled = false;
    toast(`„${p.title}“ geöffnet – nach Änderungen neu vertonen und exportieren.`);
  }
});
function defaultTags() { return (store.get('defTags', '') || '').split(/[\s,#]+/).filter(Boolean); }
