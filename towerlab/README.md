# Towerlab – Merge-Duell gegen Bots

Ein eigenes Merge-Tower-Defense-Spiel mit 12 Einheiten und wählbaren Talenten für den Browser. Du spielst gegen einen Bot und wertest deine Einheiten mit Diamanten und Staub auf. Ein eingebautes Cheat-Menü ist dabei.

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

Es gibt 12 Einheiten. Ab Stufe 5 und ab Stufe 10 wählst du auf der Karte jeweils **eins von zwei Talenten**. Du kannst jederzeit kostenlos umentscheiden. Der Bot wählt seine Talente zufällig.

| Einheit | Fähigkeit | Talent 1 (St. 5): A oder B | Talent 2 (St. 10): A oder B |
|---|---|---|---|
| ⭐ Funke | schnelle Einzelschüsse | Kettenblitz · Schnellfeuer | Überladung · Bossjäger |
| 🔷 Frost | verlangsamt | Sprödes Eis · Eiszeit | Schockfrost · Frostnova |
| 💧 Gift | Schaden über Zeit | Ätzend · Starkes Gift | Seuche · Zersetzung |
| 🟧 Kanone | Flächenschaden | Großkaliber · Schwere Ladung | Brandsatz · Druckwelle |
| ⬢ Prisma | wird am selben Ziel stärker | Fokuslinse · Schnellladung | Durchschlag · Nachglühen |
| ⚪ Akku | erzeugt Energie | Hochvolt · Schnelllader | Sparschaltung · Startkapital |
| 🧲 Magnet | zieht Gegner auf dem Weg zurück | Starkfeld · Magnetschock | Polsprung · Haftfeld |
| 🪞 Spiegel | kopiert den Angriff eines Nachbarn | Klarglas · Schnellspiegel | Doppelbild · Rundumblick |
| ⏳ Sanduhr | Nachbarn feuern schneller, hält regelmäßig die Zeit an | Eile · Weite Aura | Zeitriss · Lange Pause |
| 🍄 Pilz | legt Sporenminen auf den Weg | Riesensporen · Sporenregen | Myzel · Kettenreaktion |
| 🎲 Würfel | würfelt seinen Schaden (eine 6 macht ×5) | Gezinkt · Jackpot | Glückssträhne · Pasch |
| 👻 Geist | sammelt Seelen und wird mit jeder stärker | Seelenhunger · Seelenpfand | Spuk · Geisterstunde |

Die genaue Wirkung jedes Talents steht im Spiel auf der Karte der Einheit.

**Tipps zum Kombinieren:** Spiegel und Sanduhr wirken über ihre Nachbarfelder, deshalb lohnt es sich, sie neben starke Einheiten zu ziehen. Ziehst du eine Einheit auf ein leeres Feld, wird sie dorthin verschoben. Magnet und Pilz arbeiten gut zusammen, weil zurückgezogene Gegner noch einmal über die Minen laufen.

## Cheat-Menü (🛠 oben rechts)

- Diamanten und Staub auf jeden Wert setzen, jeweils +10.000 oder **unbegrenzt**
- Alle Einheiten auf die Höchststufe (15) setzen
- Im laufenden Spiel: +1.000 Energie, Leben auffüllen, Welle überspringen, dem Bot ein Leben abziehen
- Spielstand löschen
