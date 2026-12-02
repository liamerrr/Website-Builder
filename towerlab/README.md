# Towerlab – Merge-Duell gegen Bots

Ein eigenes Merge-Tower-Defense-Spiel mit 12 Einheiten und wählbaren Talenten für den Browser. Du spielst gegen einen Bot und wertest deine Einheiten mit Diamanten und Staub auf. Ein eingebautes Cheat-Menü ist dabei.

**Starten:** `towerlab/index.html` im Browser öffnen. Keine Installation nötig, der Spielstand wird im Browser gespeichert.

## Spielen

- Oben liegt das Feld des Bots, unten deins. Beide bekommen dieselben Gegnerwellen.
- **Etwa alle 2 Minuten kommt ein Boss**, auf beiden Feldern gleichzeitig.
- **Beschwören** (oder die Leertaste) setzt eine zufällige Einheit aus deinem Deck. Jede Beschwörung wird teurer.
- **Zusammenführen:** Ziehe zwei gleiche Einheiten mit gleich vielen Punkten aufeinander. Daraus entsteht eine zufällige Einheit mit einem Punkt mehr (höchstens 7).
- **Verstärken:** Die Knöpfe unter dem Feld machen eine Einheitenart für die laufende Runde stärker (bis zu 5-mal).
- **Unendliche Runden:** Besiegst du einen Bot, kommt sofort der nächste, und jeder ist etwas stärker. Die Runde endet erst, wenn du alle Leben verlierst. Für jeden besiegten Bot gibt es Diamanten und Staub.
- Gegner lassen sich nur ein Stück zurückschieben (Magnet, Zeitriss, Druckwelle), nicht endlos.

## Die Bots

Dein Gegner wird zufällig ausgelost. Derselbe Bot kommt nie zweimal hintereinander. Alle Bots spielen mit **Stufe 15 und allen 4 Talenten**.

| Bot | Deck |
|---|---|
| ⚡ Professor Volt | Akku, Funke, Prisma, Spiegel, Sanduhr |
| ❄️ Frostbeule | Akku, Frost, Kanone, Magnet, Pilz |
| 🧪 Giftmischerin | Akku, Gift, Pilz, Geist, Sanduhr |
| 🎲 Glücksritter | Akku, Würfel, Funke, Kanone, Spiegel |
| 👻 Spukgraf | Akku, Geist, Magnet, Frost, Prisma |
| 💥 Feuerwerker | Akku, Kanone, Funke, Gift, Sanduhr |

Die Bots spielen auf jeder Stufe mit derselben Taktik: Sie führen sofort zusammen, behalten nur ein paar Akkus, reagieren auf Gegner kurz vor dem Ziel und verstärken ihre stärkste Einheit.

| Stufe | Deine Leben | Was den Bot bremst |
|---|---|---|
| 😊 Leicht | 5 | reagiert langsam, weniger Schaden, seine Gegner bekommen pro Welle deutlich mehr Leben |
| 😐 Normal | 3 | etwas langsamer, seine Gegner bekommen pro Welle etwas mehr Leben |
| 😈 Schwer | 3 | reagiert sehr schnell, kaum Nachteile |

## Einheiten und Talente

Es gibt 12 Einheiten, jede mit eigener gezeichneter Figur und je **4 Talentstufen: ab Stufe 9, 11, 13 und 15**. Auf jeder Stufe wählst du über den Knopf „🎯 Talente“ eins von zwei Talenten. Du kannst jederzeit kostenlos umentscheiden. Talent 3 ist immer die Wahl zwischen „+30 % Schaden“ und „20 % schneller“, Talent 4 ist eine große Spezialfähigkeit.

| Einheit | Fähigkeit | Talent 1 (St. 9) | Talent 2 (St. 11) | Talent 4 (St. 15) |
|---|---|---|---|---|
| ⭐ Blitzling | schnelle Einzelschüsse | Kettenblitz · Schnellfeuer | Überladung · Bossjäger | Blitzsturm · Rudelstrom |
| ❄️ Eiswicht | verlangsamt | Sprödes Eis · Eiszeit | Schockfrost · Frostnova | Gletscher · Kältetod |
| 🐸 Giftkröte | Schaden über Zeit | Ätzend · Starkes Gift | Seuche · Zersetzung | Pestwolke · Giftblase |
| 💣 Bombenzwerg | Flächenschaden | Großkaliber · Schwere Ladung | Brandsatz · Druckwelle | Doppelschuss · Megabombe |
| 🔮 Kristallmagier | wird am selben Ziel stärker | Fokuslinse · Schnellladung | Durchschlag · Nachglühen | Überfokus · Regenbogen |
| 🤖 Dynamo | erzeugt Energie | Hochvolt · Schnelllader | Sparschaltung · Startkapital | Überschuss · Notstrom |
| 🧲 Magnetritter | zieht Gegner auf dem Weg zurück | Starkfeld · Magnetschock | Polsprung · Haftfeld | Schwarzes Loch · Entmagnetisiert |
| 🪞 Spiegelmaske | kopiert den Angriff eines Nachbarn | Klarglas · Schnellspiegel | Doppelbild · Rundumblick | Perfekte Kopie · Echo |
| 🦉 Chronoeule | Nachbarn feuern schneller, hält regelmäßig die Zeit an | Eile · Weite Aura | Zeitriss · Lange Pause | Zeitlupe · Zeitschleife |
| 🍄 Sporenschamane | legt Sporenminen auf den Weg | Riesensporen · Sporenregen | Myzel · Kettenreaktion | Sporenwolke · Doppelmine |
| 🎲 Würfelgauner | würfelt seinen Schaden (eine 6 macht ×5) | Gezinkt · Jackpot | Glückssträhne · Pasch | Glückspilz · Alles oder nichts |
| 🕯️ Irrlicht | sammelt Seelen und wird mit jeder stärker | Seelenhunger · Seelenpfand | Spuk · Geisterstunde | Seelenlicht · Ewige Seelen |

Die genaue Wirkung jedes Talents steht im Spiel auf der Karte der Einheit.

**Tipps zum Kombinieren:** Spiegelmaske und Chronoeule wirken über ihre Nachbarfelder, deshalb lohnt es sich, sie neben starke Einheiten zu ziehen. Ziehst du eine Einheit auf ein leeres Feld, wird sie dorthin verschoben. Magnetritter und Sporenschamane arbeiten gut zusammen, weil zurückgezogene Gegner noch einmal über die Minen laufen.

## Cheat-Menü (🛠 oben rechts)

- Diamanten und Staub auf jeden Wert setzen, jeweils +10.000 oder **unbegrenzt**
- Alle Einheiten auf die Höchststufe (15) setzen
- Im laufenden Spiel: +1.000 Energie, Leben auffüllen, Welle überspringen, dem Bot ein Leben abziehen
- Spielstand löschen
