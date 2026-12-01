#!/usr/bin/env python3
"""Baut Clipsmith als eine einzige Datei für die Veröffentlichung als Claude-Artifact.

Das Artifact bekommt beim Veröffentlichen ein eigenes HTML-Gerüst, darum enthält
die Ausgabe kein <html>/<head>/<body>. CSS und alle Skripte werden eingebettet.

  python3 clipsmith/build-artifact.py <ausgabe.html> [stimmen-paket.json]

Das optionale Stimmen-Paket (JSON) beschreibt mitgelieferte Engine- und Stimmen-
dateien, die neben der Seite veröffentlicht werden (siehe README, Abschnitt
„Stimmen in der Claude-Ansicht“). Es wird als window.__AUTOLAB_LOCAL eingebettet.
"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent
src = (root / 'index.html').read_text(encoding='utf-8')
head = re.search(r'<head>(.*?)</head>', src, re.S).group(1)
body = re.search(r'<body>(.*?)</body>', src, re.S).group(1)
keep = [l.strip() for l in head.splitlines() if re.match(r'\s*<(title|meta name="description"|link rel="(preconnect|icon|artifact-thumbnail)"|link href="https://fonts)', l)]
css = (root / 'css/app.css').read_text(encoding='utf-8')
def inline(m):
    js = (root / m.group(1)).read_text(encoding='utf-8').replace('</script', '<\\/script')
    return f'<script>\n/* {m.group(1)} */\n{js}\n</script>'
body = re.sub(r'<script src="([^"]+)"></script>', inline, body)
if len(sys.argv) > 2:
    import json
    pack = json.loads(pathlib.Path(sys.argv[2]).read_text(encoding='utf-8'))
    body = body.replace('<script>\n/* js/core.js */', '<script>window.__AUTOLAB_LOCAL = ' + json.dumps(pack, ensure_ascii=False) + ';</script>\n<script>\n/* js/core.js */', 1)
out = '\n'.join(keep) + f'\n<style>\n{css}\n</style>\n' + body.strip() + '\n'
pathlib.Path(sys.argv[1]).write_text(out, encoding='utf-8')
print(f'{sys.argv[1]}: {len(out) // 1024} KB')
