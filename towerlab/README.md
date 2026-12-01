# Towerlab – Merge-Duell gegen Bots

Ein eigenes Merge-Tower-Defense-Spiel für den Browser. Du spielst gegen einen Bot und wertest deine Einheiten mit Diamanten und Staub auf. Ein eingebautes Cheat-Menü ist dabei.

**Starten:** `towerlab/index.html` im Browser öffnen. Keine Installation nötig, der Spielstand wird im Browser gespeichert.

## Spielen

- Oben liegt das Feld des Bots, unten deins. Beide bekommen dieselben Gegnerwellen, alle 10 Wellen kommt ein Boss.
- **Beschwören** (oder die Leertaste) setzt eine zufällige Einheit aus deinem Deck. Jede Beschwörung wird teurer.
- **Zusammenführen:** Ziehe zwei gleiche Einheiten mit gleich vielen Punkten aufeinander. Daraus entsteht eine zufällige Einheit mit einem Punkt mehr (höchstens 7).
- **Verstärken:** Die Knöpfe unter dem Feld machen eine Einheitenart für die laufende Runde stärker (bis zu 5-mal).
- Wer zuerst alle Leben verliert, verliert die Runde. Ein Sieg bringt Diamanten und Staub.

## Schwierigkeit

| Stufe | Deine Leben | Bot |
|---|---|---|
| 😊 Leicht | 5 | 2 Leben, Stufe 1, reagiert langsam, macht wenig Schaden |
| 😐 Normal | 3 | so stark wie deine Einheiten |
| 😈 Schwer | 3 | 2 Stufen über dir, reagiert schnell |

Auf jeder Stufe spielt der Bot mit derselben Taktik: Er führt zuerst die schwächsten Einheiten zusammen, behält seine Akkus, reagiert auf Gegner kurz vor dem Ziel und verstärkt seine stärkste Einheit. Die Stufen unterscheiden sich darin, wie schnell er reagiert, wie viel Schaden er macht und wie viel Energie er bekommt.

## Einheiten und Talente

Auf Stufe 5 und Stufe 10 schaltet jede Einheit ein Talent frei.

| Einheit | Fähigkeit | Talent (St. 5) | Talent (St. 10) |
|---|---|---|---|
| ⭐ Funke | schnelle Einzelschüsse | Kettenblitz | Überladung (jeder 4. Schuss ×3) |
| 🔷 Frost | verlangsamt | Sprödes Eis (+20 % Schaden) | Schockfrost (einfrieren) |
| 💧 Gift | Schaden über Zeit | Ätzend (+15 % Schaden) | Seuche (Gift springt über) |
| 🟧 Kanone | Flächenschaden | Großkaliber (+40 % Radius) | Brandsatz (brennen) |
| ⬢ Prisma | wird am selben Ziel stärker | Fokuslinse (25 Ladungen) | Durchschlag |
| ⚪ Akku | erzeugt Energie | Hochvolt (+50 %) | Sparschaltung (billiger beschwören) |

## Cheat-Menü (🛠 oben rechts)

- Diamanten und Staub auf jeden Wert setzen, jeweils +10.000 oder **unbegrenzt**
- Alle Einheiten auf die Höchststufe (15) setzen
- Im laufenden Spiel: +1.000 Energie, Leben auffüllen, Welle überspringen, dem Bot ein Leben abziehen
- Spielstand löschen
