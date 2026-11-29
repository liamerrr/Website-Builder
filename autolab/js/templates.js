"use strict";
/* =========================================================================
   Video-Vorlagen für „Text → Video“
   Jede Vorlage: Titel, Beschreibung, Sprache, Stimme, Stil und fertige Szenen.
   ========================================================================= */
const VIDEO_TEMPLATES = [
  {
    id: 'fakten', lang: 'de', name: '3 krasse Fakten', desc: 'Fakten-Liste · 30 s', voice: 'de_DE-thorsten-high',
    style: { bg: 'gradient', color: 1, vary: true, cap: 'pop', capWords: 2, font: 'montserrat', headlines: true, music: 'pulse', title: '' },
    caption: '3 Fakten, die du garantiert noch nicht kanntest 🤯', hashtags: ['fakten', 'wissen', 'lernenmittiktok', 'krass', 'fyp'],
    scenes: [
      ['Drei Fakten, die dein Gehirn heute neu sortieren. Nummer drei ist verrückt.', 'Drei krasse Fakten', '🧠'],
      ['Erstens: Oktopusse haben drei Herzen und blaues Blut.', 'Drei Herzen', '🐙'],
      ['Zweitens: Honig verdirbt nie. Archäologen haben dreitausend Jahre alten Honig gefunden – und er war noch essbar.', 'Honig hält ewig', '🍯'],
      ['Drittens: Ein Tag auf der Venus dauert länger als ein ganzes Venus-Jahr.', 'Tag länger als Jahr', '🪐'],
      ['Welchen Fakt kanntest du schon? Schreib es in die Kommentare und folg für mehr.', 'Folg für mehr', '👉']
    ]
  },
  {
    id: 'motivation', lang: 'de', name: 'Motivation am Morgen', desc: 'Motivation · 25 s', voice: 'de_DE-karlsson-low',
    style: { bg: 'orb', color: 5, vary: false, cap: 'line', capWords: 3, font: 'anton', headlines: false, music: 'ambient', title: '' },
    caption: 'Für alle, die heute nicht aufgeben 💪', hashtags: ['motivation', 'mindset', 'disziplin', 'erfolg', 'morgenroutine'],
    scenes: [
      ['Niemand kommt, um dich zu retten. [pause] Und genau das ist die gute Nachricht.', '', '🌅'],
      ['Denn es heißt: Du hast die Kontrolle. Jeden einzelnen Tag.', '', '🔥'],
      ['Du musst nicht motiviert sein. Du musst nur anfangen. Fünf Minuten. Jetzt.', '', '⏱️'],
      ['Speicher dir das für die Tage, an denen es schwer ist.', '', '💾']
    ]
  },
  {
    id: 'rezept', lang: 'de', name: 'Rezept in 30 Sekunden', desc: 'Tutorial · 30 s', voice: 'de_DE-kerstin-low',
    style: { bg: 'gradient', color: 4, vary: true, cap: 'box', capWords: 2, font: 'montserrat', headlines: true, music: 'lofi', title: 'Pasta in 10 Minuten' },
    caption: 'Das schnellste Feierabend-Essen ever 🍝', hashtags: ['rezept', 'kochen', 'schnellerezepte', 'pasta', 'foodtok'],
    scenes: [
      ['Die schnellste Pasta der Welt. Zehn Minuten, fünf Zutaten.', 'Pasta in 10 Min', '🍝'],
      ['Nudeln kochen. In der Zeit Knoblauch in Olivenöl goldbraun anbraten.', 'Knoblauch & Öl', '🧄'],
      ['Eine Dose Tomaten dazu, salzen, kurz köcheln lassen.', 'Tomaten rein', '🍅'],
      ['Nudeln direkt aus dem Topf in die Soße, mit etwas Nudelwasser schwenken.', 'Schwenken', '🥄'],
      ['Parmesan drüber, fertig. Speicher dir das Rezept!', 'Parmesan & fertig', '🧀']
    ]
  },
  {
    id: 'review', lang: 'de', name: 'Produkt-Review', desc: 'Review · 30 s', voice: 'de_DE-thorsten-medium',
    style: { bg: 'bars', color: 0, vary: false, cap: 'pop', capWords: 2, font: 'montserrat', headlines: true, music: 'hype', title: '' },
    caption: 'Ehrliche Meinung nach 30 Tagen 👇', hashtags: ['review', 'tech', 'gadget', 'ehrlich', 'testbericht'],
    scenes: [
      ['Ich habe dieses Gadget dreißig Tage benutzt. Hier ist meine ehrliche Meinung.', '30 Tage Test', '📦'],
      ['Was mir gefällt: Der Akku hält locker eine Woche, und die Verarbeitung ist richtig gut.', 'Plus', '✅'],
      ['Was mich nervt: Die App ist umständlich, und das Ladekabel ist viel zu kurz.', 'Minus', '❌'],
      ['Mein Fazit: Für den Preis eine klare Empfehlung. Aber nur, wenn dich die App nicht stört.', 'Fazit: 8 von 10', '⭐'],
      ['Welches Produkt soll ich als Nächstes testen?', 'Was als Nächstes?', '🤔']
    ]
  },
  {
    id: 'mythos', lang: 'de', name: 'Mythos vs. Wahrheit', desc: 'Aufklärung · 35 s', voice: 'de_DE-ramona-low',
    style: { bg: 'gradient', color: 2, vary: true, cap: 'pop', capWords: 1, font: 'anton', headlines: true, music: 'pulse', title: 'Mythos oder Wahrheit?' },
    caption: 'Hättest du es gewusst? 😳', hashtags: ['mythos', 'fakten', 'wissenschaft', 'aufklärung', 'lernen'],
    scenes: [
      ['Mythos: Wir nutzen nur zehn Prozent unseres Gehirns.', 'Mythos', '🧠'],
      ['Wahrheit: Wir nutzen praktisch das ganze Gehirn – nur nicht alles gleichzeitig.', 'Wahrheit', '✅'],
      ['Mythos: Kaugummi bleibt sieben Jahre im Magen.', 'Mythos', '🍬'],
      ['Wahrheit: Er wird ganz normal nach ein paar Tagen ausgeschieden.', 'Wahrheit', '✅'],
      ['Welchen Mythos hast du bis heute geglaubt?', 'Und du?', '👇']
    ]
  },
  {
    id: 'story', lang: 'de', name: 'Story-Zeit', desc: 'Storytelling · 40 s', voice: 'de_DE-thorsten_emotional-medium',
    style: { bg: 'black', color: 6, vary: false, cap: 'line', capWords: 3, font: 'inter', headlines: false, music: 'ambient', title: 'Story-Zeit 🍿' },
    caption: 'Teil 2? 👀', hashtags: ['storytime', 'story', 'erlebnis', 'lustig', 'fyp'],
    scenes: [
      ['[neutral] Das ist die Geschichte, wie ich aus Versehen auf einer fremden Hochzeit gelandet bin.', '', '💒'],
      ['Es war Samstag, ich hatte einen Anzug an, und das Navi hat mich zur falschen Kirche geschickt.', '', '🧭'],
      ['[überrascht] Und niemand hat etwas gemerkt! Ich saß sogar in der zweiten Reihe.', '', '😲'],
      ['[flüstern] Und dann hat mir jemand das Mikrofon gegeben.', '', '🎤'],
      ['[amüsiert] Teil zwei kommt morgen. Folg mir, damit du ihn nicht verpasst.', '', '🍿']
    ]
  },
  {
    id: 'tipp', lang: 'de', name: 'Tipp des Tages', desc: 'Life-Hack · 20 s', voice: 'de_DE-eva_k-x_low',
    style: { bg: 'gradient', color: 3, vary: false, cap: 'box', capWords: 2, font: 'montserrat', headlines: true, music: 'lofi', title: 'Tipp des Tages' },
    caption: 'Dieser Trick spart dir jeden Tag Zeit ⏰', hashtags: ['lifehack', 'tipp', 'produktivität', 'alltag', 'hack'],
    scenes: [
      ['Dieser Trick spart dir jeden Tag zwanzig Minuten.', 'Spart 20 Minuten', '⏰'],
      ['Leg dir abends drei Aufgaben für morgen fest. Nicht mehr.', 'Nur 3 Aufgaben', '📝'],
      ['Morgens fängst du sofort mit der schwersten an – bevor du aufs Handy schaust.', 'Schwerstes zuerst', '💡'],
      ['Probier es eine Woche und sag mir, ob es funktioniert hat.', 'Teste es!', '👉']
    ]
  },
  {
    id: 'en-hack', lang: 'en', name: 'Life hack (EN)', desc: 'Tip · 20 s', voice: 'en_US-ryan-high',
    style: { bg: 'gradient', color: 1, vary: true, cap: 'pop', capWords: 2, font: 'montserrat', headlines: true, music: 'pulse', title: '' },
    caption: 'This saved me hours every week ⏰', hashtags: ['lifehack', 'productivity', 'tips', 'habits', 'fyp'],
    scenes: [
      ['Stop scrolling. This one habit saved me three hours every week.', 'Save 3 hours', '⏰'],
      ['Every night, write down the three most important tasks for tomorrow.', 'Pick 3 tasks', '📝'],
      ['In the morning, start with the hardest one. No phone until it is done.', 'Hardest first', '💪'],
      ['Try it for one week. Follow for more simple habits that actually work.', 'Follow for more', '👉']
    ]
  },
  {
    id: 'en-facts', lang: 'en', name: 'Space facts (EN)', desc: 'Facts · 30 s', voice: 'en_GB-alan-medium',
    style: { bg: 'orb', color: 5, vary: false, cap: 'line', capWords: 3, font: 'inter', headlines: true, music: 'ambient', title: 'Space is weird' },
    caption: 'Space is stranger than fiction 🪐', hashtags: ['space', 'science', 'facts', 'astronomy', 'learnontiktok'],
    scenes: [
      ['Space is far stranger than you think. Here are three facts to prove it.', 'Space is weird', '🌌'],
      ['One. A day on Venus is longer than a year on Venus.', 'Venus', '🪐'],
      ['Two. Neutron stars are so dense that a teaspoon would weigh a billion tons.', 'Neutron stars', '⭐'],
      ['Three. There is a giant cloud of alcohol floating near the centre of our galaxy.', 'Space alcohol', '🍸'],
      ['Which one surprised you most? Let me know below.', 'Which one?', '👇']
    ]
  },
  {
    id: 'en-pov', lang: 'en', name: 'POV sketch (EN)', desc: 'Dialog · 20 s', voice: 'en_US-joe-medium',
    style: { bg: 'gradient', color: 6, vary: true, cap: 'pop', capWords: 2, font: 'anton', headlines: true, music: 'lofi', title: 'POV: Monday meeting' },
    caption: 'Every. Single. Week. 😩', hashtags: ['pov', 'office', 'relatable', 'comedy', 'work'],
    scenes: [
      ['POV: It is Monday morning and the meeting could have been an email.', 'Monday 9 AM', '☕'],
      ['Forty minutes later, someone says: let us take this offline.', '40 minutes later', '⌛'],
      ['And then they schedule another meeting. To talk about the meeting.', 'Another meeting', '📅'],
      ['Tag a coworker who needs to see this.', 'Tag them', '👇']
    ]
  }
];

/** Kleines Vorschaubild einer Vorlage zeichnen */
function drawTemplateThumb(cv, tpl) {
  const g = cv.getContext('2d');
  const s0 = tpl.scenes[0];
  const sc = { voiceover: s0[0], headline: s0[1], emoji: s0[2], start: 0, end: 3, color: null, media: null };
  const words = cleanSpoken(s0[0].replace(/\[[^\]]+\]/g, '')).split(/\s+/).slice(0, 4).join(' ');
  const tl = [{ start: 0, end: 1, text: words }];
  const style = Object.assign({}, STYLE_DEFAULT, tpl.style, { capPos: tpl.style.capPos || 0.62 });
  const comp = { duration: 0, timeline: tl, words: wordTimes(tl), env: null, scenes: [sc], style, base: null };
  drawFrame(g, cv.width, cv.height, 0.6, comp);
}
