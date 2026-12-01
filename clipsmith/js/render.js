"use strict";
/* =========================================================================
   AUTOLAB – Video-Renderer (9:16) & Export
   Eine „Komposition“ beschreibt alles, was gezeichnet wird:
   { duration, timeline, words, env, scenes:[{start,end,headline,emoji,color,media}],
     style:{bg,color,vary,cap,capWords,capPos,title,headlines,font}, base:{el}|null }
   ========================================================================= */
const COLORS = [['#7c4dff', '#ff3d8b'], ['#00b4ff', '#6f3cff'], ['#ff8a00', '#ff2d55'], ['#00c98a', '#0080ff'], ['#ffc400', '#ff5a00'], ['#20203a', '#4b4b80'], ['#ff4fa3', '#ffb86b'], ['#0f766e', '#22d3ee']];
const MOOD_COLOR = { energetic: 2, calm: 3, dramatic: 5, funny: 4, serious: 1, happy: 6 };
const CAP_FONTS = { montserrat: ['Montserrat', 'Montserrat, "Arial Black", sans-serif'], anton: ['Anton', 'Anton, Impact, sans-serif'], inter: ['Inter', 'Inter, Arial, sans-serif'] };

function roundRect(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function wrapWords(g, items, maxW) {
  const lines = [[]]; let w = 0; const sp = g.measureText(' ').width;
  for (const it of items) {
    const ww = g.measureText(it.text).width;
    if (lines[lines.length - 1].length && w + sp + ww > maxW) { lines.push([]); w = 0; }
    const L = lines[lines.length - 1]; if (L.length) w += sp; L.push({ ...it, ww }); w += ww;
  }
  return lines;
}
function fitFont(g, weight, size, family, texts, maxW, minSize) {
  let s = size; g.font = `${weight} ${s}px ${family}`;
  while (s > minSize && Math.max(...texts.map(t => g.measureText(t).width)) > maxW) { s -= 4; g.font = `${weight} ${s}px ${family}`; }
  return s;
}
function chunksFor(words, n) {
  const out = []; let cur = [];
  for (let i = 0; i < words.length; i++) {
    cur.push(words[i]); const nx = words[i + 1];
    if (!nx || cur.length >= n || nx.si !== words[i].si || (n > 1 && /[,.!?…:;]$/.test(words[i].w))) { out.push(cur); cur = []; }
  }
  return out;
}
const ease = x => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
function sceneAt(comp, t) {
  const sc = comp.scenes; if (!sc || !sc.length) return -1;
  for (let i = sc.length - 1; i >= 0; i--) if (t >= sc[i].start - 0.001) return i;
  return 0;
}
function drawMedia(g, el, W, H, zoom = 1) {
  const iw = el.videoWidth || el.naturalWidth || el.width, ih = el.videoHeight || el.naturalHeight || el.height;
  if (!iw || !ih) return false;
  const s = Math.max(W / iw, H / ih) * zoom; g.drawImage(el, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s); return true;
}
function drawBackground(g, W, H, t, comp, scene, idx, k) {
  const st = comp.style; const lvl = envAt(comp.env, t);
  const ci = scene && scene.color != null ? scene.color : (st.vary ? (st.color + Math.max(0, idx)) % COLORS.length : st.color);
  const [c1, c2] = COLORS[ci] || COLORS[0];
  if (comp.base && comp.base.el) {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H); drawMedia(g, comp.base.el, W, H);
    return [c1, c2];
  }
  if (scene && scene.media && scene.media.el) {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const local = t - scene.start, len = Math.max(0.5, scene.end - scene.start);
    drawMedia(g, scene.media.el, W, H, 1.0 + 0.08 * (local / len)); // sanfter Ken-Burns-Zoom
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(0.45, 'rgba(0,0,0,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.45)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H); return [c1, c2];
  }
  if (st.bg === 'black') { g.fillStyle = '#060608'; g.fillRect(0, 0, W, H); }
  else {
    const a = t * 0.22;
    const gr = g.createLinearGradient(W * (0.5 + 0.5 * Math.cos(a)), 0, W * (0.5 - 0.5 * Math.cos(a)), H);
    gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 3; i++) {
      const x = W * (0.5 + 0.38 * Math.sin(t * (0.3 + i * 0.13) + i * 2)), y = H * (0.5 + 0.35 * Math.cos(t * (0.21 + i * 0.1) + i));
      const rg = g.createRadialGradient(x, y, 0, x, y, W * 0.55);
      rg.addColorStop(0, `rgba(255,255,255,${0.1 + lvl * 0.05})`); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
    }
  }
  if (st.bg === 'bars') {
    const n = 28, bw = W / n, base = H * 0.9;
    for (let i = 0; i < n; i++) {
      const e = envAt(comp.env, t - Math.abs(i - n / 2) * 0.012); const h = (30 + e * 460 * (0.55 + 0.45 * Math.sin(i * 1.7 + t * 3))) * k;
      g.fillStyle = `rgba(255,255,255,${0.2 + e * 0.5})`; roundRect(g, i * bw + bw * 0.18, base - h, bw * 0.64, h, bw * 0.3); g.fill();
    }
  }
  if (st.bg === 'orb' || st.bg === 'black') {
    const cx = W / 2, cy = H * 0.3, R = (140 + lvl * 80) * k;
    const og = g.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 2.2); og.addColorStop(0, c2); og.addColorStop(0.45, c1 + 'aa'); og.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = og; g.beginPath(); g.arc(cx, cy, R * 2.2, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5 * k; g.beginPath();
    for (let i = 0; i <= 120; i++) { const ang = i / 120 * Math.PI * 2; const e = envAt(comp.env, t - (i % 30) * 0.004); const rr = R + Math.sin(ang * 6 + t * 4) * 10 * k + e * 55 * k * Math.sin(ang * 3 - t * 2); const x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
  }
  return [c1, c2];
}
function drawSceneArt(g, W, H, t, comp, scene, k, alpha) {
  if (!scene || comp.base) return;
  const st = comp.style; const local = t - scene.start; const fam = (CAP_FONTS[st.font] || CAP_FONTS.montserrat)[1];
  g.save(); g.globalAlpha *= alpha;
  const hasMedia = scene.media && scene.media.el;
  // Emoji groß, federnd (nicht bei Szenen mit eigenem Bild)
  if (scene.emoji && !hasMedia && st.bg !== 'orb' && st.bg !== 'black') {
    const pop = ease(local / 0.35); const bob = Math.sin(t * 2.2) * 10 * k; const s = 260 * k * (0.6 + 0.4 * pop);
    g.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 30 * k; g.fillText(scene.emoji, W / 2, H * 0.3 + bob); g.shadowBlur = 0;
  }
  // Überschrift der Szene
  if (st.headlines && scene.headline) {
    const txt = scene.headline.toUpperCase(); const y = H * (hasMedia ? 0.16 : 0.12) + (1 - ease(local / 0.3)) * -40 * k;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const fs = fitFont(g, 900, 76 * k, fam, [txt], W * 0.84, 40 * k);
    const lines = wrapWords(g, txt.split(/\s+/).map(text => ({ text })), W * 0.84); const lh = fs * 1.15; const sp = g.measureText(' ').width;
    const wMax = Math.max(...lines.map(L => L.reduce((a, x) => a + x.ww, 0) + (L.length - 1) * sp));
    g.fillStyle = 'rgba(255,255,255,.95)'; roundRect(g, (W - wMax) / 2 - 26 * k, y - lh / 2 - 12 * k, wMax + 52 * k, lines.length * lh + 24 * k, 18 * k); g.fill();
    g.fillStyle = '#111'; lines.forEach((L, i) => g.fillText(L.map(w => w.text).join(' '), W / 2, y + i * lh));
  }
  g.restore();
}
function drawCaptions(g, W, H, t, comp, k, hi) {
  const st = comp.style; const words = comp.words; if (!words || !words.length || st.cap === 'off') return;
  const fam = (CAP_FONTS[st.font] || CAP_FONTS.montserrat)[1];
  const yC = H * st.capPos; g.textAlign = 'left'; g.textBaseline = 'middle';
  if (st.cap === 'line') {
    const si = comp.timeline.findIndex(s => t >= s.start - 0.05 && t <= s.end + 0.25); if (si < 0) return;
    const ws = words.filter(w => w.si === si); const fs = 60 * k; g.font = `800 ${fs}px ${fam}`;
    const lines = wrapWords(g, ws.map(w => ({ text: w.w, w })), W * 0.84); const lh = fs * 1.25; const sp = g.measureText(' ').width;
    const top = yC - (lines.length - 1) * lh / 2; const wMax = Math.max(...lines.map(L => L.reduce((a, x) => a + x.ww, 0) + (L.length - 1) * sp));
    g.fillStyle = 'rgba(0,0,0,.6)'; roundRect(g, (W - wMax) / 2 - 32 * k, top - lh / 2 - 14 * k, wMax + 64 * k, lines.length * lh + 28 * k, 24 * k); g.fill();
    lines.forEach((L, li) => { const lw = L.reduce((a, x) => a + x.ww, 0) + (L.length - 1) * sp; let x = (W - lw) / 2; for (const it of L) { const on = t >= it.w.start && t < it.w.end + 0.02; g.fillStyle = on ? hi : (t >= it.w.end ? '#fff' : 'rgba(255,255,255,.6)'); g.fillText(it.text, x, top + li * lh); x += it.ww + sp; } });
    return;
  }
  if (!comp._chunks || comp._chunksN !== st.capWords) { comp._chunks = chunksFor(words, st.capWords); comp._chunksN = st.capWords; }
  const chunks = comp._chunks; let ci = -1;
  for (let i = 0; i < chunks.length; i++) { const c = chunks[i]; const end = chunks[i + 1] ? Math.min(chunks[i + 1][0].start, c[c.length - 1].end + 0.45) : c[c.length - 1].end + 0.6; if (t >= c[0].start - 0.03 && t < end) { ci = i; break; } }
  if (ci < 0) return;
  const c = chunks[ci]; const age = t - c[0].start; const pop = st.cap === 'pop' ? 1 + 0.16 * Math.max(0, 1 - age / 0.12) : 1;
  const base = (st.capWords <= 2 ? 100 : st.capWords === 3 ? 88 : 74) * k;
  const texts = c.map(w => ({ text: st.cap === 'pop' ? w.w.toUpperCase() : w.w, w }));
  g.font = `900 ${base}px ${fam}`;
  const lines = wrapWords(g, texts, W * 0.86); const lh = base * 1.18; const sp = g.measureText(' ').width;
  g.save(); g.translate(W / 2, yC); g.scale(pop, pop); g.translate(-W / 2, -yC);
  const top = yC - (lines.length - 1) * lh / 2;
  lines.forEach((L, li) => {
    const lw = L.reduce((a, x) => a + x.ww, 0) + (L.length - 1) * sp; let x = (W - lw) / 2; const y = top + li * lh;
    for (const it of L) {
      const on = t >= it.w.start && t < it.w.end + 0.02;
      if (st.cap === 'box') {
        if (on) { g.fillStyle = hi; roundRect(g, x - 16 * k, y - base * 0.62, it.ww + 32 * k, base * 1.22, 18 * k); g.fill(); }
        else { g.lineWidth = 14 * k; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(it.text, x, y); }
        g.fillStyle = on ? '#111' : '#fff'; g.fillText(it.text, x, y);
      } else {
        g.lineWidth = 16 * k; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.strokeText(it.text, x, y);
        g.fillStyle = on ? hi : '#fff'; g.fillText(it.text, x, y);
      }
      x += it.ww + sp;
    }
  });
  g.restore();
}
function drawFrame(g, W, H, t, comp) {
  const k = W / 1080; g.save();
  if (!comp) { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, COLORS[0][0]); gr.addColorStop(1, COLORS[0][1]); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); return; }
  const st = comp.style; const idx = sceneAt(comp, t); const scene = idx >= 0 ? comp.scenes[idx] : null;
  const [, c2] = drawBackground(g, W, H, t, comp, scene, idx, k);
  // Übergang: vorherige Szene blendet aus (0,35 s)
  const tr = 0.35;
  if (scene && idx > 0 && t - scene.start < tr && !comp.base) {
    const a = 1 - (t - scene.start) / tr; const prev = comp.scenes[idx - 1];
    g.save(); g.globalAlpha = a; drawBackground(g, W, H, t, comp, prev, idx - 1, k); drawSceneArt(g, W, H, t, comp, prev, k, 1); g.restore();
    drawSceneArt(g, W, H, t, comp, scene, k, 1 - a);
  } else drawSceneArt(g, W, H, t, comp, scene, k, 1);
  const hi = st.hi || '#ffe14d';
  if (st.title) {
    const fam = (CAP_FONTS[st.font] || CAP_FONTS.montserrat)[1];
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const fs = fitFont(g, 800, 54 * k, fam, [st.title], W * 1.6, 34 * k);
    const lines = wrapWords(g, st.title.split(/\s+/).map(text => ({ text })), W * 0.82); const lh = fs * 1.25; const y0 = H * 0.055 + lh / 2;
    const sp = g.measureText(' ').width; const wMax = Math.max(...lines.map(L => L.reduce((a, w) => a + w.ww, 0) + (L.length - 1) * sp));
    g.fillStyle = 'rgba(0,0,0,.55)'; roundRect(g, (W - wMax) / 2 - 26 * k, y0 - lh / 2 - 12 * k, wMax + 52 * k, lines.length * lh + 24 * k, 18 * k); g.fill();
    g.fillStyle = '#fff'; lines.forEach((L, i) => g.fillText(L.map(w => w.text).join(' '), W / 2, y0 + i * lh));
  }
  drawCaptions(g, W, H, t, comp, k, hi);
  if (comp.duration) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, H - 7 * k, W, 7 * k); g.fillStyle = c2 === '#4b4b80' ? '#fff' : '#fff'; g.fillRect(0, H - 7 * k, W * Math.min(1, t / comp.duration), 7 * k); }
  g.restore();
}
function thumbOf(comp, t) {
  const c = document.createElement('canvas'); c.width = 270; c.height = 480;
  drawFrame(c.getContext('2d'), 270, 480, t, comp); return c.toDataURL('image/jpeg', 0.78);
}

/* ---------- Export ---------- */
let exporting = false;
/** Ton eines eigenen Videos einmalig in ein AudioContext-Netz hängen (Lautsprecher + Aufnahme) */
let _baseAC = null;
function baseAudio(el) {
  if (el._au) return el._au;
  _baseAC = _baseAC || new AudioContext();
  const node = _baseAC.createMediaElementSource(el), dest = _baseAC.createMediaStreamDestination(), monitor = _baseAC.createGain();
  node.connect(dest); node.connect(monitor); monitor.connect(_baseAC.destination);
  return (el._au = { ac: _baseAC, dest, monitor });
}
function pickMime() {
  const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return types.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
}
/** Komposition in Echtzeit aufnehmen. audio: Float32Array (bei eigenem Video: null → Ton aus dem Video) */
async function exportComp(comp, audio, sr, onProg, preview) {
  if (exporting) throw new Error('Es läuft bereits ein Export.');
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) throw new Error('Dieser Browser kann keine Videos aufnehmen – bitte Chrome, Edge oder Firefox nutzen.');
  exporting = true;
  const cv = $('#exportCanvas'), g = cv.getContext('2d');
  const baseEl = comp.base && comp.base.el;
  const ac = baseEl ? baseAudio(baseEl).ac : new AudioContext();
  const dest = baseEl ? baseAudio(baseEl).dest : ac.createMediaStreamDestination();
  let src = null;
  try {
    await Promise.all(Object.values(CAP_FONTS).map(f => document.fonts.load(`900 80px ${f[0]}`).catch(() => {})));
    const mime = pickMime();
    if (baseEl) {
      if (ac.state === 'suspended') await ac.resume();
      baseEl.pause(); baseEl.currentTime = 0; baseEl.loop = false; baseEl.muted = false; baseAudio(baseEl).monitor.gain.value = 0;
      await new Promise(r => baseEl.readyState >= 2 ? r() : baseEl.addEventListener('canplay', r, { once: true }));
    } else {
      const buf = ac.createBuffer(1, audio.length, sr); buf.copyToChannel(audio, 0);
      src = ac.createBufferSource(); src.buffer = buf; src.connect(dest);
    }
    const vs = cv.captureStream(30);
    const stream = new MediaStream([...vs.getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: 8e6, audioBitsPerSecond: 192e3 });
    const chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const stopped = new Promise(res => rec.onstop = res);
    const mediaEls = comp.scenes.map(s => s.media && s.media.type === 'video' ? s.media.el : null).filter(Boolean);
    mediaEls.forEach(v => { v.currentTime = 0; v.play().catch(() => {}); });
    drawFrame(g, 1080, 1920, 0, comp); rec.start(250);
    const total = comp.duration + 0.3;
    let t0;
    if (baseEl) { await baseEl.play(); } else { t0 = ac.currentTime + 0.12; src.start(t0); }
    await new Promise(res => {
      const tick = () => {
        const t = baseEl ? baseEl.currentTime : ac.currentTime - t0;
        drawFrame(g, 1080, 1920, Math.max(0, t), comp); preview && preview(Math.max(0, t));
        onProg(Math.min(1, t / total));
        if (t >= total || (baseEl && baseEl.ended)) return res();
        setTimeout(tick, 1000 / 30);
      };
      tick();
    });
    rec.stop(); await stopped;
    mediaEls.forEach(v => v.pause());
    const type = (mime || 'video/webm').split(';')[0];
    return new Blob(chunks, { type });
  } finally {
    exporting = false;
    if (baseEl) { baseEl.pause(); baseAudio(baseEl).monitor.gain.value = 1; } else { try { ac.close(); } catch {} }
  }
}
