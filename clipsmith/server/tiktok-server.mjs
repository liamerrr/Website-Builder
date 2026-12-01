#!/usr/bin/env node
/* =========================================================================
   Clipsmith – TikTok-Server (Login + Content Posting API)
   -------------------------------------------------------------------------
   Kleiner Node-Server (Node 18+, keine Abhängigkeiten). Er erledigt, was ein
   Browser allein nicht darf: die TikTok-Anmeldung mit Client-Secret und den
   Upload an die Content Posting API.

   Start:
     TIKTOK_CLIENT_KEY=xxx TIKTOK_CLIENT_SECRET=yyy node clipsmith/server/tiktok-server.mjs

   Umgebungsvariablen:
     TIKTOK_CLIENT_KEY      (Pflicht) aus developers.tiktok.com
     TIKTOK_CLIENT_SECRET   (Pflicht)
     PORT                   Standard 8787
     PUBLIC_URL             Adresse dieses Servers, Standard http://localhost:PORT
                            (Redirect-URI in der TikTok-App: PUBLIC_URL/auth/callback)
     ALLOWED_ORIGINS        Kommagetrennt, woher die Clipsmith-Seite geladen wird.
                            Standard: * (für lokale Nutzung). Bei öffentlichem Server setzen!
     AUTOLAB_SECRET         Optionales Passwort; die App schickt es als x-autolab-key.
                            Unbedingt setzen, wenn der Server öffentlich erreichbar ist.
     TOKEN_FILE             Wo das TikTok-Token gespeichert wird (Standard: .tiktok-token.json
                            neben diesem Skript – nicht ins Repo einchecken!)

   Ein Konto pro Server (persönliche Nutzung).
   ========================================================================= */
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PORT = +(process.env.PORT || 8787);
const PUBLIC_URL = (process.env.PUBLIC_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const CLIENT_KEY = process.env.TIKTOK_CLIENT_KEY;
const CLIENT_SECRET = process.env.TIKTOK_CLIENT_SECRET;
const ALLOWED = (process.env.ALLOWED_ORIGINS || '*').split(',').map(s => s.trim()).filter(Boolean);
const SECRET = process.env.AUTOLAB_SECRET || '';
const TOKEN_FILE = process.env.TOKEN_FILE || path.join(DIR, '.tiktok-token.json');
const REDIRECT = PUBLIC_URL + '/auth/callback';
const API = 'https://open.tiktokapis.com/v2';
const MAX_UPLOAD = 512 * 1024 * 1024;

if (!CLIENT_KEY || !CLIENT_SECRET) {
  console.error('Bitte TIKTOK_CLIENT_KEY und TIKTOK_CLIENT_SECRET setzen (siehe Kopf dieser Datei).');
  process.exit(1);
}

/* ---------- Token-Speicher ---------- */
let token = null;
try { token = JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8')); } catch {}
const saveToken = t => { token = t; try { fs.writeFileSync(TOKEN_FILE, JSON.stringify(t), { mode: 0o600 }); } catch (e) { console.warn('Token konnte nicht gespeichert werden:', e.message); } };
const pendingStates = new Map(); // state -> {returnTo, created}

async function tokenRequest(params) {
  const r = await fetch(API + '/oauth/token/', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Cache-Control': 'no-cache' },
    body: new URLSearchParams({ client_key: CLIENT_KEY, client_secret: CLIENT_SECRET, ...params })
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error_description || j.error || 'Token-Anfrage fehlgeschlagen');
  return { ...j, obtained: Date.now() };
}
async function accessToken() {
  if (!token) throw Object.assign(new Error('Nicht mit TikTok verbunden'), { status: 401 });
  if (Date.now() > token.obtained + (token.expires_in - 120) * 1000) {
    if (Date.now() > token.obtained + (token.refresh_expires_in - 60) * 1000) { saveToken(null); throw Object.assign(new Error('Anmeldung abgelaufen – bitte neu verbinden'), { status: 401 }); }
    saveToken(await tokenRequest({ grant_type: 'refresh_token', refresh_token: token.refresh_token }));
  }
  return token.access_token;
}
async function tiktok(pathname, body, method = 'POST') {
  const r = await fetch(API + pathname, { method, headers: { Authorization: 'Bearer ' + await accessToken(), 'Content-Type': 'application/json; charset=UTF-8' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || (j.error && j.error.code && j.error.code !== 'ok')) throw Object.assign(new Error((j.error && (j.error.message || j.error.code)) || `TikTok-Fehler ${r.status}`), { status: r.status === 401 ? 401 : 502 });
  return j.data || {};
}

/* ---------- HTTP-Hilfen ---------- */
function cors(req, res) {
  const origin = req.headers.origin;
  if (ALLOWED.includes('*')) res.setHeader('Access-Control-Allow-Origin', '*');
  else if (origin && ALLOWED.includes(origin)) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); }
  res.setHeader('Access-Control-Allow-Headers', 'content-type, x-autolab-key');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
}
const send = (res, status, obj) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
const sha = v => crypto.createHash('sha256').update(String(v || '')).digest();
const authorized = req => !SECRET || crypto.timingSafeEqual(sha(req.headers['x-autolab-key']), sha(SECRET));
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const parts = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > limit) { reject(Object.assign(new Error('Video zu groß'), { status: 413 })); req.destroy(); } else parts.push(c); });
    req.on('end', () => resolve(Buffer.concat(parts))); req.on('error', reject);
  });
}
const html = (res, title, text, back) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font:16px system-ui;display:grid;place-items:center;min-height:90vh;background:#0b0b10;color:#eee;text-align:center"><div><h1 style="font-size:22px">${title}</h1><p>${text}</p>${back ? `<p><a style="color:#a78bfa" href="${back}">Zurück zu Clipsmith</a></p>` : ''}<p style="color:#888;font-size:13px">Dieses Fenster kann geschlossen werden.</p></div></body>`);
};
const escHtml = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Routen ---------- */
const server = http.createServer(async (req, res) => {
  cors(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, PUBLIC_URL);
  try {
    // --- Anmeldung (im Browser-Tab geöffnet, daher ohne Passwort-Header) ---
    if (url.pathname === '/auth/start') {
      const state = crypto.randomBytes(16).toString('hex');
      const ret = url.searchParams.get('return') || '';
      pendingStates.set(state, { returnTo: /^(https?:|file:)/.test(ret) ? ret : '', created: Date.now() });
      for (const [k, v] of pendingStates) if (Date.now() - v.created > 15 * 60e3) pendingStates.delete(k);
      const q = new URLSearchParams({ client_key: CLIENT_KEY, scope: 'user.info.basic,video.upload,video.publish', response_type: 'code', redirect_uri: REDIRECT, state });
      res.writeHead(302, { Location: 'https://www.tiktok.com/v2/auth/authorize/?' + q }); return res.end();
    }
    if (url.pathname === '/auth/callback') {
      const st = pendingStates.get(url.searchParams.get('state') || '');
      if (!st) return html(res, 'Anmeldung ungültig', 'Der Anmeldevorgang ist abgelaufen oder stammt nicht von diesem Server. Bitte in Clipsmith erneut „Mit TikTok verbinden“.');
      pendingStates.delete(url.searchParams.get('state'));
      if (url.searchParams.get('error')) return html(res, 'Anmeldung abgebrochen', escHtml(url.searchParams.get('error_description') || url.searchParams.get('error')), st.returnTo);
      saveToken(await tokenRequest({ code: url.searchParams.get('code'), grant_type: 'authorization_code', redirect_uri: REDIRECT }));
      return html(res, '✓ Mit TikTok verbunden', 'Clipsmith kann jetzt Videos an dein Konto senden.', st.returnTo);
    }
    // --- API für die App ---
    if (!url.pathname.startsWith('/api/')) return send(res, 404, { error: 'Nicht gefunden' });
    if (!authorized(req)) return send(res, 401, { error: 'Falsches oder fehlendes Server-Passwort' });

    if (url.pathname === '/api/status') {
      if (!token) return send(res, 200, { connected: false });
      try { const d = await tiktok('/user/info/?fields=open_id,display_name,avatar_url', null, 'GET'); return send(res, 200, { connected: true, user: d.user || {} }); }
      catch (e) { return send(res, 200, { connected: false, error_detail: e.message }); }
    }
    if (url.pathname === '/api/logout' && req.method === 'POST') {
      if (token) { try { await fetch(API + '/oauth/revoke/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_key: CLIENT_KEY, client_secret: CLIENT_SECRET, token: token.access_token }) }); } catch {} }
      saveToken(null); try { fs.unlinkSync(TOKEN_FILE); } catch {}
      return send(res, 200, { ok: true });
    }
    if (url.pathname === '/api/creator-info' && req.method === 'POST') return send(res, 200, await tiktok('/post/publish/creator_info/query/', {}));

    if (url.pathname === '/api/publish' && req.method === 'POST') {
      const video = await readBody(req, MAX_UPLOAD);
      if (video.length < 1000) return send(res, 400, { error: 'Leeres Video' });
      const mode = url.searchParams.get('mode') === 'draft' ? 'draft' : 'direct';
      const size = video.length;
      // Bis 64 MB in einem Stück, darüber in 10-MB-Teilen (TikTok: 5–64 MB je Teil, letzter Teil darf größer sein)
      const chunk = size <= 64e6 ? size : 10 * 1024 * 1024;
      const count = size <= 64e6 ? 1 : Math.floor(size / chunk);
      const source_info = { source: 'FILE_UPLOAD', video_size: size, chunk_size: chunk, total_chunk_count: count };
      let init;
      if (mode === 'draft') init = await tiktok('/post/publish/inbox/video/init/', { source_info });
      else init = await tiktok('/post/publish/video/init/', {
        post_info: {
          title: (url.searchParams.get('title') || '').slice(0, 2200),
          privacy_level: url.searchParams.get('privacy') || 'SELF_ONLY',
          disable_comment: url.searchParams.get('comments') !== '1',
          disable_duet: url.searchParams.get('duet') !== '1',
          disable_stitch: url.searchParams.get('stitch') !== '1',
          is_aigc: true // Inhalt mit KI erzeugt – TikTok verlangt die Kennzeichnung
        }, source_info
      });
      const type = /webm/.test(url.searchParams.get('type') || '') ? 'video/webm' : /quicktime/.test(url.searchParams.get('type') || '') ? 'video/quicktime' : 'video/mp4';
      for (let i = 0; i < count; i++) {
        const start = i * chunk, end = i === count - 1 ? size : start + chunk;
        const r = await fetch(init.upload_url, { method: 'PUT', headers: { 'Content-Type': type, 'Content-Length': String(end - start), 'Content-Range': `bytes ${start}-${end - 1}/${size}` }, body: video.subarray(start, end) });
        if (!r.ok) throw Object.assign(new Error(`Upload an TikTok fehlgeschlagen (${r.status})`), { status: 502 });
      }
      return send(res, 200, { publish_id: init.publish_id });
    }
    if (url.pathname === '/api/publish-status') {
      const d = await tiktok('/post/publish/status/fetch/', { publish_id: url.searchParams.get('id') });
      return send(res, 200, d);
    }
    return send(res, 404, { error: 'Nicht gefunden' });
  } catch (e) {
    console.error(e);
    return send(res, e.status || 500, { error: e.message || 'Serverfehler' });
  }
});
server.listen(PORT, () => {
  console.log(`Clipsmith TikTok-Server läuft auf ${PUBLIC_URL}`);
  console.log(`Redirect-URI für die TikTok-App: ${REDIRECT}`);
  if (!SECRET && !/localhost|127\.0\.0\.1/.test(PUBLIC_URL)) console.warn('⚠ Öffentlicher Server ohne AUTOLAB_SECRET – jeder könnte über dein Konto posten!');
});
