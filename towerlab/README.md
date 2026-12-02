# Towerlab – Merge-Duell gegen Bots

Ein eigenes Merge-Tower-Defense-Spiel mit 12 Einheiten und wählbaren Talenten für den Browser. Du spielst gegen einen Bot und wertest deine Einheiten mit Diamanten und Staub auf. Ein eingebautes Cheat-Menü ist dabei.

**Starten:** `towerlab/index.html` im Browser öffnen. Keine Installation nötig, der Spielstand wird im Browser gespeichert.

## Menü

Unten gibt es eine Leiste mit vier Bereichen:

- **🛒 Shop:** Jeden Tag sechs neue Karten-Angebote, die du mit Staub kaufst. Die erste Karte einer neuen Einheit schaltet sie frei. Für 30 💎 gibt es sofort neue Angebote. Dazu kommt die Labor-Truhe (100 💎) mit Staub und 5 zufälligen Karten.
- **🃏 Karten:** Oben baust du bis zu **3 Decks** mit je 5 Karten. Das ausgewählte Deck wird im Kampf benutzt. Tippst du im Deck auf eine Karte, wird sie entfernt. „Automatisch füllen“ nimmt deine 5 stärksten Karten. Darunter stehen alle Karten: Antippen öffnet die Details mit Werten, „Ins Deck“, Aufwerten und Talenten. Zum Aufwerten brauchst du Karten 🃏 und Staub ✨.
- **⚔️ Kampf:** Deine Arena, die Trophäen, die Schwierigkeit und der Start-Knopf.
- **🏅 Pass:** der Battle Pass mit Aufgaben und Belohnungen. Ein roter Punkt zeigt, dass etwas abzuholen ist.

Oben links siehst du immer dein Pass-Level. Im Hintergrund liegt eine Fantasy-Landschaft bei Nacht, getönt in der Farbe deiner Arena.

## Battle Pass und Aufgaben

- Du hast immer **3 Aufgaben**, zum Beispiel „Besiege 👻 Spukgraf“, „Besiege 3 Bosse“, „Erreiche Welle 20“ oder „Führe 50-mal Einheiten zusammen“.
- Erledigte Aufgaben holst du ab und bekommst dafür **Tokens 🏅**. Danach kommt eine neue Aufgabe.
- Je **100 Tokens steigt dein Pass-Level**. Jedes Level hat eine Belohnung: Staub, Diamanten oder Karten. Alle 5 Level gibt es 10 Karten einer der neuen Einheiten. Nach Level 30 gibt es pro Level 400 Staub.

## Arenen

Für jeden besiegten Bot bekommst du **+30 🏆**. Eine Runde ohne Sieg kostet 15 🏆, du fällst aber nie aus deiner Arena heraus.

| Arena | ab 🏆 | bringt in den Shop |
|---|---|---|
| 🔩 Kupferkeller | 0 | – |
| 🍄 Pilzgrotte | 150 | Sporenschamane |
| 🏔️ Frostgipfel | 400 | Magnetritter |
| ⚙️ Uhrwerkturm | 800 | Chronoeule |
| 🪞 Spiegelsaal | 1.300 | Spiegelmaske |
| 🎰 Glückskasino | 1.900 | Würfelgauner |
| 🌲 Geisterwald | 2.600 | Irrlicht |

Jede Arena hat ein eigenes Farbschema. Die Bots sind dort pro Arena 8 % stärker, dafür gibt es 20 % mehr Belohnung.

## Spielen

- Oben siehst du das Feld des Bots als kleine Vorschau mit seinen Leben und seiner Energie, darunter groß dein eigenes Feld. Beide bekommen dieselben Monsterwellen: 👹 Schleimlinge, 🦇 Flatterbiester (schnell), 🪨 Felsklötze (zäh) und als Boss den 👑 Schattenfürsten. Deine Figuren drehen sich zum Ziel und schießen die Monster mit eigenen Geschossen ab. Jedes Monster hat eine Lebensanzeige mit Zahl darin (grün, gelb, rot je nach Leben). Läuft ein Boss, zeigt ein großer Balken oben auf deinem Feld seine Leben. Bei jedem Treffer fliegt die Schadenszahl hoch.
- **Du hast 3 Leben.** Ein normales Monster im Ziel kostet 1 Leben, ein Boss 2.
- **Riesige Zahlen:** Mit jeder Welle werden Monster und deine Einheiten 3,6-mal stärker. Nach etwa 5 Minuten haben Bosse rund eine Billion Leben, später Billiarden und mehr. Die Anzeige kürzt das ab (k, M, Mrd, Bio, Brd, Trio).
- **Upgrades:** Jede Kartenstufe gibt +25 % Schaden und 2 % mehr Tempo (Stufe 15: etwa 23-mal so viel Schaden und ein Viertel schneller). Jeder Rang beim Zusammenführen gibt das 2,5-Fache an Schaden und 6 % mehr Tempo. Jede Verstärkung im Kampf gibt das 1,5-Fache.
- **Etwa alle 2 Minuten kommt ein Boss**, auf beiden Feldern gleichzeitig. Oben zeigt ein Countdown (👑), wann er kommt.
- **Beschwören** (oder die Leertaste) setzt eine zufällige Einheit aus deinem Deck. Jede Beschwörung wird teurer.
- **Zusammenführen:** Ziehe zwei gleiche Einheiten mit gleich vielen Punkten aufeinander. Daraus entsteht eine zufällige Einheit mit einem Punkt mehr (höchstens 7).
- **Verstärken:** Die Knöpfe unter dem Feld machen eine Einheitenart für die laufende Runde stärker (bis zu 5-mal).
- **Unendliche Runden:** Besiegst du einen Bot, kommt sofort der nächste, und jeder ist etwas stärker. Die Runde endet erst, wenn du alle Leben verlierst. Für jeden besiegten Bot gibt es Diamanten und Staub.
- Gegner lassen sich nur ein Stück zurückschieben (Magnet, Zeitriss, Druckwelle), nicht endlos.

## Die Bots

Dein Gegner wird zufällig ausgelost. Derselbe Bot kommt nie zweimal hintereinander. Auf Leicht, Normal und Schwer spielen alle Bots mit **Stufe 15 und allen 4 Talenten**, auf Profi mit deiner Stufe.

| Bot | Deck |
|---|---|
| ⚡ Professor Volt | Akku, Funke, Prisma, Spiegel, Sanduhr |
| ❄️ Frostbeule | Akku, Frost, Kanone, Magnet, Pilz |
| 🧪 Giftmischerin | Akku, Gift, Pilz, Geist, Sanduhr |
| 🎲 Glücksritter | Akku, Würfel, Funke, Kanone, Spiegel |
| 👻 Spukgraf | Akku, Geist, Magnet, Frost, Prisma |
| 💥 Feuerwerker | Akku, Kanone, Funke, Gift, Sanduhr |

Die Bots spielen auf jeder Stufe wie ein Spieler: Sie erkennen Gefahr, sparen vor dem Boss Energie und verstärken rechtzeitig ihre stärkste Einheit, führen sinnvoll zusammen, behalten nur ein paar Dynamos und stellen Chronoeule und Spiegelmaske neben ihre stärksten Einheiten.

| Stufe | Deine Leben | Bot |
|---|---|---|
| 😊 Leicht | 3 | Stufe 15, reagiert langsam, seine Monster bekommen pro Welle 25 % mehr Leben (aufgezinst) |
| 😐 Normal | 3 | Stufe 15, seine Monster bekommen pro Welle 12 % mehr Leben |
| 😈 Schwer | 3 | Stufe 15, reagiert schnell, kaum Nachteile |
| 🧠 Profi | 3 | **faires Duell:** dieselbe Kartenstufe wie dein Deck, keine Nachteile, reagiert wie ein guter Spieler, höchste Belohnung |

## Einheiten, Seltenheit und Talente

Es gibt 24 Einheiten, jede mit eigener gezeichneter Figur. Tippst du eine Karte an, öffnet sich ihre Detailansicht mit Bild, Schaden, Angriffen pro Sekunde, Karten, Deck-Knopf, Aufwerten und Talenten.

| Seltenheit | Talente | Einheiten |
|---|---|---|
| ⚪ Gewöhnlich | keine | Kieselkobold, Dornling, Pfeilmaus, Schneeball-Pinguin, Stachelbiene |
| 🔵 Selten | keine | Feuerkäfer, Blubberschnecke, Münzhamster, Wurzelwächter, Donnerkrabbe |
| 🟣 Episch | 4 Talentstufen | Blitzling, Eiswicht, Giftkröte, Bombenzwerg, Dynamo, Magnetritter, Sporenschamane, Drachenküken |
| 🟠 Legendär | 4 Talentstufen | Kristallmagier, Spiegelmaske, Chronoeule, Würfelgauner, Irrlicht, Sternenhexe |

Gewöhnliche und seltene Karten sind deine Startkarten. Seltenere Karten kosten im Shop mehr und kommen in kleineren Mengen, brauchen zum Aufwerten aber weniger Karten.

Die epischen und legendären Karten haben **4 Talentstufen: ab Stufe 9, 11, 13 und 15**. Auf jeder Stufe wählst du in der Detailansicht eins von zwei Talenten. Du kannst jederzeit kostenlos umentscheiden. Talent 3 ist immer die Wahl zwischen „+30 % Schaden“ und „20 % schneller“, Talent 4 ist eine große Spezialfähigkeit.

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

Jeder fängt bei 0 an: 0 💎, 0 ✨, die 6 gewöhnlichen und seltenen Start-Einheiten auf Stufe 1, Arena 1 und Pass-Level 1.

- **🔓 Alles freischalten** (ganz oben): alle 12 Einheiten auf Stufe 15 mit allen Talenten, unbegrenzt Diamanten und Staub, höchste Arena, Pass-Level 30

- Diamanten und Staub auf jeden Wert setzen, jeweils +10.000 oder **unbegrenzt**
- Alle Einheiten auf die Höchststufe (15) setzen
- Im laufenden Spiel: +1.000 Energie, Leben auffüllen, Welle überspringen, dem Bot ein Leben abziehen
- +999 Karten für alle Einheiten, +500 Pass-Tokens, +500 Trophäen
- Spielstand löschen
