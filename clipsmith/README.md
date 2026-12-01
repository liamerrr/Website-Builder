# Clipsmith – Creator-Studio für Kurzvideos

KI-Stimmen, Transkription, Video → Text, Text → Video mit KI und Veröffentlichen auf TikTok.
Läuft komplett im Browser – kein Build, kein Konto. `clipsmith/index.html` über einen kleinen
Webserver öffnen (z. B. `python3 -m http.server` im Ordner `clipsmith`, dann http://localhost:8000).

## Online öffnen

- **Claude-Artifact (privat):** https://claude.ai/artifact/U78fjngCGLE81yoB77a1y8 – KI läuft dort über das Claude-Konto, Speichern über Claude. Weil Hugging Face dort gesperrt ist, bringt die Artifact-Version Sprach-Engine und zwei deutsche Stimmen (Thorsten, Eva) als eigene Dateien mit. Für die Transkription nutzt sie Vosk (Kaldi, Apache-2.0) mit kleinen Modellen für Deutsch und Englisch; die direkte Version nutzt Whisper.
- **Vollständig:** über GitHub Pages (Settings → Pages → Branch wählen) oder einen eigenen Webserver.
- Neu bauen fürs Artifact: `python3 clipsmith/build-artifact.py <ausgabe.html> clipsmith/stimmen-paket.json`

### Stimmen in der Claude-Ansicht

`stimmen-paket.json` beschreibt die mitgelieferten Dateien (nicht im Repo, zu groß). Herkunft:
`ort-wasm-simd.wasm` aus npm `onnxruntime-web@1.18.0`, `phonemize.wasm`/`.data` aus npm
`@diffusionstudio/piper-wasm@1.0.0`, Stimmen aus github.com/rhasspy/piper/releases/v0.0.2
(`voice-de-thorsten-low`, CC0; `voice-de-eva_k-x-low`, M-AILABS). Vosk-Modelle `vosk-model-small-de-0.15` / `-en-us-0.15` (Alpha Cephei, Apache-2.0) aus dem gh-pages-Zweig von ccoreilly/vosk-browser, Skript `vosk-browser@0.0.8` vom CDN.
Große Dateien werden mit
`split` in Teile unter 15 MB zerlegt und mit der Endung `.wasm` veröffentlicht (erlaubter Binärtyp).

## Bereiche

| Bereich | Was er kann |
|---|---|
| **Dashboard** | Kennzahlen (Videos, diese Woche, Gesamtlänge, veröffentlicht), Aktivität der letzten 14 Tage, „Meine Videos“, zuletzt bearbeitet, Speicherplatz |
| **Text → Video** | 10 Vorlagen (7 deutsch, 3 englisch) · KI-Idee: Thema → Claude schreibt Skript, Szenen, Caption, Hashtags · eigener Text → automatische Szenen · Szenen-Editor mit Emoji, Überschrift, eigenem Bild/Video je Szene · animierte Untertitel (Pop, Box, Zeile), 3 Schriften, Hintergründe (Verlauf, Equalizer, Orb, Dunkel), 8 Farbwelten · generierte lizenzfreie Musik mit automatischem Absenken unter der Stimme · Export als MP4 (oder WebM) in 1080 × 1920 |
| **KI-Stimmen** | ~20 ausgewählte Piper-Stimmen (Deutsch & Englisch) + alle weiteren Sprachen · Dialog-Modus mit zwei Stimmen · 8 Gefühle mitten im Text (`[wütend]`, `[flüstern]` …) · Tempo, Tonhöhe, Ausdruck, Pausen, 6 Effekte · „KI verbessern“ · WAV, SRT, VTT |
| **Transkription** | Audio/Video hochladen oder mit Mikrofon aufnehmen · Whisper (Tiny/Base/Small) lokal im Browser, WebGPU wenn vorhanden · 14 Sprachen + automatisch · Übersetzen ins Englische · Text mit Zeiten bearbeiten · TXT/SRT/VTT/JSON · KI-Zusammenfassung · **Untertitel ins eigene Video brennen** |
| **Bibliothek** | Alle Projekte, Suche, Filter, Sortierung, CSV-Export |
| **Veröffentlichen** | Handy: Teilen → TikTok-App · Computer: Download + Caption kopieren + TikTok Studio · Direkt posten / als Entwurf über die TikTok Content Posting API (eigener Server) |
| **Einstellungen** | Claude-Schlüssel & Modell, TikTok-Server, Standard-Hashtags, Design, Speicher |

## Technik

- **Stimmen:** Piper (VITS) mit ONNX Runtime Web + espeak-ng (WASM); Modelle von Hugging Face, im Browser-Cache gespeichert.
- **Transkription:** Whisper über transformers.js in einem Web-Worker.
- **KI-Texte:** Claude Messages API, direkt aus dem Browser mit eigenem Schlüssel (strukturierte JSON-Antworten). Standardmodell Claude Opus 5.5.
- **Video:** Canvas-Renderer + MediaRecorder (Echtzeit-Aufnahme, Tab offen lassen).
- **Daten:** Projekte in IndexedDB, Einstellungen in localStorage – alles nur auf dem eigenen Gerät.

```
clipsmith/
├── index.html            App-Gerüst mit allen Ansichten
├── css/app.css           Design-System (hell/dunkel, responsiv)
├── js/core.js            Hilfen, Projekt-Datenbank, Navigation, Dialoge
├── js/audio.js           Stimmen-Engine, Skript-Zerlegung, Mischpult, Effekte, Musik, Untertitel-Formate
├── js/ai.js              Claude-Anbindung, Szenen ohne KI, Whisper-Worker
├── js/render.js          9:16-Renderer (Szenen, Untertitel, Hintergründe) und Export
├── js/templates.js       Video-Vorlagen
├── js/views/*.js         Dashboard/Bibliothek, Stimmen, Transkription, Studio, Veröffentlichen, Einstellungen
└── server/tiktok-server.mjs   optionaler Server für direktes Posten (Node 18+, ohne Abhängigkeiten)
```

## Direkt auf TikTok posten

TikTok erlaubt direktes Posten nur über eine registrierte Entwickler-App und einen Server, der das
Client-Secret hält. Einrichtung: siehe Einstellungen → TikTok in der App oder den Kopf von
`server/tiktok-server.mjs`. Bis TikTok die App geprüft hat, sind direkte Posts nur als „Nur ich“
möglich; Entwürfe (Inbox) funktionieren immer. Ohne Server gehen Teilen-Menü und TikTok Studio jederzeit.

## Getestet

Playwright (Chromium) mit Ersatz-Stimme/-Erkennung (Hugging Face und CDNs waren in der
Testumgebung gesperrt): Vorlage laden → vertonen → MP4-Export → Bibliothek; KI-Idee (Claude-Antwort
simuliert); Voiceover; Transkription + Zusammenfassung; Untertitel in eigenes MP4 brennen und
exportieren; Veröffentlichen-Dialog; alle Ansichten auf 390 px Breite ohne seitliches Scrollen;
keine JavaScript-Fehler. **Nicht getestet:** echte Piper-Stimmen, echtes Whisper, echte Claude-
und TikTok-API-Aufrufe.
