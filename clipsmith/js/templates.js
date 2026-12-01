"use strict";
/* =========================================================================
   Video-Vorlagen für „Text → Video“
   Jede Szene: [gesprochener Text, Überschrift, Emoji, Bildbeschreibung].
   Die Bilder wurden mit einer Bild-KI aus der Bildbeschreibung erzeugt und liegen
   unter img/vorlagen/<id>-<nr>.jpg. Fehlt ein Bild, zeigt die Szene Farbe + Emoji.
   ========================================================================= */
const TPL_IMG = (id, i) => `img/vorlagen/${id}-${i}.jpg`;
const VIDEO_TEMPLATES = [
  /* ---------------- Lustig ---------------- */
  {
    id: 'katze-chef', lang: 'de', fun: true, name: 'Meine Katze ist mein Chef', desc: 'POV-Comedy · 25 s', voice: 'de_DE-thorsten_emotional-medium',
    style: { bg: 'gradient', color: 6, vary: true, cap: 'pop', capWords: 2, font: 'anton', headlines: true, music: 'lofi', title: 'POV: Deine Katze ist dein Chef' },
    caption: 'Wer arbeitet hier eigentlich für wen? 🐱💼', hashtags: ['katze', 'katzenvideos', 'homeoffice', 'pov', 'lustig'],
    scenes: [
      ['[neutral] Guten Morgen. Ich bin dein neuer Chef. Und ja, ich sitze auf deiner Tastatur.', 'Der neue Chef', '🐱', 'a fluffy orange cat wearing a tiny business tie sitting on a laptop keyboard in a cozy home office, looking bossy'],
      ['[wütend] Es ist sechs Uhr morgens. Wo ist mein Frühstück? Das ist eine Abmahnung.', 'Abmahnung!', '😾', 'an angry cartoon cat pointing at an empty food bowl at sunrise in a kitchen, dramatic'],
      ['[amüsiert] Dein Meeting? Abgesagt. Ich habe mich vor die Kamera gelegt.', 'Meeting abgesagt', '📹', 'a cat lying across a laptop webcam during a video call, people on the screen laughing'],
      ['[müde] Und jetzt: zwölf Stunden Mittagspause. Weck mich nicht.', 'Mittagspause', '😴', 'a cat sleeping in a sunbeam on an office chair with a tiny do not disturb sign shape, no letters'],
      ['[neutral] Folg mir, wenn dein Chef auch Fell hat.', 'Folgen!', '👉', 'a smug cat in a tiny suit giving a thumbs up with its paw in a bright office']
    ]
  },
  {
    id: 'pflanze', lang: 'de', fun: true, name: 'Meine Pflanze packt aus', desc: 'Comedy-Story · 25 s', voice: 'de_DE-thorsten_emotional-medium',
    style: { bg: 'gradient', color: 3, vary: false, cap: 'box', capWords: 2, font: 'montserrat', headlines: true, music: 'lofi', title: 'Meine Zimmerpflanze packt aus 🌱' },
    caption: 'Sie hat nicht ganz unrecht 🌿', hashtags: ['pflanzen', 'zimmerpflanzen', 'plantlover', 'comedy', 'relatable'],
    scenes: [
      ['[neutral] Hallo. Ich bin die Pflanze auf deiner Fensterbank. Wir müssen reden.', 'Wir müssen reden', '🪴', 'a cute potted monstera plant with a friendly cartoon face on a sunny windowsill'],
      ['[angewidert] Du gießt mich einmal im Monat. Und dann gleich mit zwei Litern.', 'Zwei Liter?!', '💦', 'a cartoon house plant drowning dramatically as water floods out of its pot, comedic'],
      ['[wütend] Und warum steht der Kaktus in der Sonne und ich in der dunklen Ecke?', 'Unfair!', '🌵', 'a jealous droopy plant in a dark corner looking at a smug cactus wearing sunglasses in the sunlight'],
      ['[amüsiert] Trotzdem: Ich mag dich. Ein bisschen. Jetzt hol die Gießkanne.', 'Gießkanne, bitte', '🚿', 'a happy cartoon plant holding a small watering can with its leaves, sparkles, cozy room']
    ]
  },
  {
    id: 'doku-student', lang: 'de', fun: true, name: 'Tierdoku: Der Student', desc: 'Doku-Parodie · 30 s', voice: 'de_DE-thorsten-high',
    style: { bg: 'gradient', color: 3, vary: false, cap: 'line', capWords: 3, font: 'inter', headlines: false, music: 'ambient', title: 'Die wilde Natur: Der Student' },
    caption: 'Faszinierend. Einfach faszinierend. 🦁📚', hashtags: ['studentenleben', 'uni', 'doku', 'parodie', 'lustig'],
    scenes: [
      ['Hier sehen wir den Studenten in seinem natürlichen Lebensraum. Es ist elf Uhr dreißig. Er schläft noch.', 'Lebensraum', '🛏️', 'a nature documentary scene of a messy student bedroom, a young person asleep under a blanket, golden morning light, wildlife photography style'],
      ['Langsam erwacht das Tier. Sein erster Instinkt: das Handy suchen.', 'Erwachen', '📱', 'a sleepy student reaching out from under a blanket for a glowing smartphone, cinematic wildlife documentary framing'],
      ['Die Nahrungssuche beginnt. Im Kühlschrank: ein Joghurt von letzter Woche und Ketchup.', 'Nahrungssuche', '🥫', 'a nearly empty fridge lit from inside with only ketchup and a single yogurt, dramatic documentary lighting'],
      ['Um vierzehn Uhr dann der Höhepunkt: der Gang zur Vorlesung. Ein seltener Anblick.', 'Seltener Anblick', '🎓', 'a student walking across a university campus seen through a long telephoto lens, nature documentary style'],
      ['Folge uns für weitere Einblicke in die wilde Natur.', 'Folge uns', '🦁', 'a sunset over a university building silhouette with birds, epic nature documentary style']
    ]
  },
  {
    id: 'montag', lang: 'de', fun: true, name: 'Wenn Montag ein Mensch wäre', desc: 'Sketch · 20 s', voice: 'de_DE-karlsson-low',
    style: { bg: 'gradient', color: 5, vary: true, cap: 'pop', capWords: 2, font: 'anton', headlines: true, music: 'pulse', title: 'Wenn Montag ein Mensch wäre' },
    caption: 'Jede. Woche. Wieder. 😩', hashtags: ['montag', 'relatable', 'arbeit', 'sketch', 'lustig'],
    scenes: [
      ['Wenn Montag ein Mensch wäre, würde er um sechs Uhr klingeln. Ohne Kaffee mitzubringen.', 'Sechs Uhr. Ding dong.', '⏰', 'a grumpy cartoon character shaped like a giant alarm clock ringing a doorbell at dawn'],
      ['Er würde sich auf dein Sofa setzen und sagen: Ich bleibe die ganze Woche.', 'Ich bleib hier', '🛋️', 'a gloomy grey cloud character with a face lounging on a living room sofa, comedic'],
      ['Und wenn du endlich Wochenende hast, steht er schon wieder vor der Tür.', 'Schon wieder?!', '😩', 'the same grey cloud character peeking through a front door window with a sly grin, cartoon style'],
      ['Markier jemanden, der Montage auch hasst.', 'Markieren!', '👇', 'a sleepy person holding a huge coffee mug next to a calendar, cartoon style, warm colors']
    ]
  },
  {
    id: 'toaster', lang: 'de', fun: true, name: 'Der Toaster bewertet dich', desc: 'Comedy-Review · 20 s', voice: 'de_DE-pavoque-low',
    style: { bg: 'bars', color: 2, vary: true, cap: 'box', capWords: 2, font: 'montserrat', headlines: true, music: 'hype', title: 'Mein Toaster bewertet mein Frühstück' },
    caption: 'Er ist streng, aber fair 🍞🔥', hashtags: ['frühstück', 'comedy', 'küche', 'review', 'lustig'],
    scenes: [
      ['Guten Morgen, ich bin dein Toaster. Und heute bewerte ich dein Frühstück.', 'Der Toaster spricht', '🍞', 'a chrome toaster with a cartoon face and judge glasses on a kitchen counter, morning light'],
      ['Toastbrot, Stufe sieben. Mutig. Aber das ist kein Toast mehr, das ist Holzkohle.', 'Stufe 7?!', '🔥', 'a burnt black slice of toast popping out of a toaster with a puff of smoke, comedic'],
      ['Dazu Nutella, zwei Zentimeter dick. Respekt. Null Punkte für Gesundheit, zehn für Mut.', '10 Punkte für Mut', '🍫', 'a slice of toast with an absurdly thick layer of chocolate spread, glossy food photography, playful'],
      ['Mein Urteil: sechs von zehn. Morgen will ich Avocado sehen.', '6 von 10', '🥑', 'a toaster holding a small score card shape next to an avocado on a kitchen counter, no letters']
    ]
  },
  {
    id: 'en-dog', lang: 'en', fun: true, name: 'My dog vs. the mailman (EN)', desc: 'Comedy · 20 s', voice: 'en_US-joe-medium',
    style: { bg: 'gradient', color: 4, vary: true, cap: 'pop', capWords: 2, font: 'anton', headlines: true, music: 'hype', title: 'My dog explains the mailman' },
    caption: 'He is not wrong 🐶📦', hashtags: ['dog', 'dogsoftiktok', 'funny', 'pov', 'pets'],
    scenes: [
      ['Every day at ten, a stranger walks up to our house. Every single day.', 'Every. Single. Day.', '🐶', 'a suspicious golden retriever peeking through window blinds, cartoon style, morning light'],
      ['He puts paper into our door. Paper! Into our door!', 'Paper?!', '📬', 'a mailman cartoon character pushing letters through a door slot while a shocked dog watches'],
      ['So I bark. And he leaves. Every time. I am basically a hero.', 'Hero dog', '🦸', 'a proud dog wearing a tiny superhero cape standing on a couch, dramatic heroic lighting'],
      ['Follow for more true crime from my living room.', 'Follow', '👉', 'a dog wearing a detective hat with a magnifying glass, cozy living room, playful']
    ]
  },
  /* ---------------- Wissen & Alltag ---------------- */
  {
    id: 'fakten', lang: 'de', name: '3 krasse Fakten', desc: 'Fakten-Liste · 30 s', voice: 'de_DE-thorsten-high',
    style: { bg: 'gradient', color: 1, vary: true, cap: 'pop', capWords: 2, font: 'montserrat', headlines: true, music: 'pulse', title: '' },
    caption: '3 Fakten, die du garantiert noch nicht kanntest 🤯', hashtags: ['fakten', 'wissen', 'lernenmittiktok', 'krass', 'fyp'],
    scenes: [
      ['Drei Fakten, die dein Gehirn heute neu sortieren. Nummer drei ist verrückt.', 'Drei krasse Fakten', '🧠', 'a glowing cartoon brain with sparkles and question marks floating around it, purple background'],
      ['Erstens: Oktopusse haben drei Herzen und blaues Blut.', 'Drei Herzen', '🐙', 'a cute octopus with three glowing hearts in its chest swimming in turquoise ocean'],
      ['Zweitens: Honig verdirbt nie. Archäologen haben dreitausend Jahre alten Honig gefunden – und er war noch essbar.', 'Honig hält ewig', '🍯', 'an ancient clay jar of golden honey in an egyptian tomb lit by a torch, archaeologist brush'],
      ['Drittens: Ein Tag auf der Venus dauert länger als ein ganzes Venus-Jahr.', 'Tag länger als Jahr', '🪐', 'planet venus glowing yellow in space with the sun behind it, stars, epic'],
      ['Welchen Fakt kanntest du schon? Schreib es in die Kommentare und folg für mehr.', 'Folg für mehr', '👉', 'a cheerful cartoon owl professor pointing forward, books around, bright colors']
    ]
  },
  {
    id: 'motivation', lang: 'de', name: 'Motivation am Morgen', desc: 'Motivation · 25 s', voice: 'de_DE-karlsson-low',
    style: { bg: 'orb', color: 5, vary: false, cap: 'line', capWords: 3, font: 'anton', headlines: false, music: 'ambient', title: '' },
    caption: 'Für alle, die heute nicht aufgeben 💪', hashtags: ['motivation', 'mindset', 'disziplin', 'erfolg', 'morgenroutine'],
    scenes: [
      ['Niemand kommt, um dich zu retten. [pause] Und genau das ist die gute Nachricht.', '', '🌅', 'a lone person standing on a mountain top at sunrise above the clouds, cinematic'],
      ['Denn es heißt: Du hast die Kontrolle. Jeden einzelnen Tag.', '', '🔥', 'a runner tying shoes on an empty city street at dawn, cinematic moody light'],
      ['Du musst nicht motiviert sein. Du musst nur anfangen. Fünf Minuten. Jetzt.', '', '⏱️', 'a hand starting a stopwatch, dramatic close-up, warm light'],
      ['Speicher dir das für die Tage, an denen es schwer ist.', '', '💾', 'a person looking out a rainy window with a cup of tea, hopeful light breaking through clouds']
    ]
  },
  {
    id: 'rezept', lang: 'de', name: 'Rezept in 30 Sekunden', desc: 'Tutorial · 30 s', voice: 'de_DE-kerstin-low',
    style: { bg: 'gradient', color: 4, vary: true, cap: 'box', capWords: 2, font: 'montserrat', headlines: true, music: 'lofi', title: 'Pasta in 10 Minuten' },
    caption: 'Das schnellste Feierabend-Essen ever 🍝', hashtags: ['rezept', 'kochen', 'schnellerezepte', 'pasta', 'foodtok'],
    scenes: [
      ['Die schnellste Pasta der Welt. Zehn Minuten, fünf Zutaten.', 'Pasta in 10 Min', '🍝', 'a steaming plate of spaghetti with tomato sauce and basil, top view, food photography'],
      ['Nudeln kochen. In der Zeit Knoblauch in Olivenöl goldbraun anbraten.', 'Knoblauch & Öl', '🧄', 'sliced garlic sizzling in olive oil in a pan, close-up food photography'],
      ['Eine Dose Tomaten dazu, salzen, kurz köcheln lassen.', 'Tomaten rein', '🍅', 'crushed tomatoes being poured into a pan, splash, vibrant food photography'],
      ['Nudeln direkt aus dem Topf in die Soße, mit etwas Nudelwasser schwenken.', 'Schwenken', '🥄', 'spaghetti being tossed in a pan with red sauce, motion, kitchen'],
      ['Parmesan drüber, fertig. Speicher dir das Rezept!', 'Parmesan & fertig', '🧀', 'grated parmesan falling onto a bowl of pasta, warm cozy kitchen light']
    ]
  },
  {
    id: 'review', lang: 'de', name: 'Produkt-Review', desc: 'Review · 30 s', voice: 'de_DE-thorsten-medium',
    style: { bg: 'bars', color: 0, vary: false, cap: 'pop', capWords: 2, font: 'montserrat', headlines: true, music: 'hype', title: '' },
    caption: 'Ehrliche Meinung nach 30 Tagen 👇', hashtags: ['review', 'tech', 'gadget', 'ehrlich', 'testbericht'],
    scenes: [
      ['Ich habe dieses Gadget dreißig Tage benutzt. Hier ist meine ehrliche Meinung.', '30 Tage Test', '📦', 'an unboxing of a sleek unbranded gadget on a clean desk, neon accent light'],
      ['Was mir gefällt: Der Akku hält locker eine Woche, und die Verarbeitung ist richtig gut.', 'Plus', '✅', 'a sleek unbranded smart gadget with a full battery glow, product photography'],
      ['Was mich nervt: Die App ist umständlich, und das Ladekabel ist viel zu kurz.', 'Minus', '❌', 'a comically short charging cable barely reaching a desk, frustrated hand, product photography'],
      ['Mein Fazit: Für den Preis eine klare Empfehlung. Aber nur, wenn dich die App nicht stört.', 'Fazit: 8 von 10', '⭐', 'eight golden stars floating above a gadget on a desk, glowing'],
      ['Welches Produkt soll ich als Nächstes testen?', 'Was als Nächstes?', '🤔', 'a stack of mystery boxes with question marks on a desk, colorful']
    ]
  },
  {
    id: 'mythos', lang: 'de', name: 'Mythos vs. Wahrheit', desc: 'Aufklärung · 35 s', voice: 'de_DE-ramona-low',
    style: { bg: 'gradient', color: 2, vary: true, cap: 'pop', capWords: 1, font: 'anton', headlines: true, music: 'pulse', title: 'Mythos oder Wahrheit?' },
    caption: 'Hättest du es gewusst? 😳', hashtags: ['mythos', 'fakten', 'wissenschaft', 'aufklärung', 'lernen'],
    scenes: [
      ['Mythos: Wir nutzen nur zehn Prozent unseres Gehirns.', 'Mythos', '🧠', 'a brain with only a tiny part lit up, the rest dark, question mark, illustration'],
      ['Wahrheit: Wir nutzen praktisch das ganze Gehirn – nur nicht alles gleichzeitig.', 'Wahrheit', '✅', 'a fully glowing brain with colorful neural connections lighting up everywhere'],
      ['Mythos: Kaugummi bleibt sieben Jahre im Magen.', 'Mythos', '🍬', 'a cartoon stomach with a worried face holding a pink chewing gum bubble'],
      ['Wahrheit: Er wird ganz normal nach ein paar Tagen ausgeschieden.', 'Wahrheit', '✅', 'a relieved cartoon stomach giving a thumbs up, bright and friendly'],
      ['Welchen Mythos hast du bis heute geglaubt?', 'Und du?', '👇', 'a curious cartoon character scratching its head surrounded by question marks']
    ]
  },
  {
    id: 'story', lang: 'de', name: 'Story-Zeit', desc: 'Storytelling · 40 s', voice: 'de_DE-thorsten_emotional-medium',
    style: { bg: 'black', color: 6, vary: false, cap: 'line', capWords: 3, font: 'inter', headlines: false, music: 'ambient', title: 'Story-Zeit 🍿' },
    caption: 'Teil 2? 👀', hashtags: ['storytime', 'story', 'erlebnis', 'lustig', 'fyp'],
    scenes: [
      ['[neutral] Das ist die Geschichte, wie ich aus Versehen auf einer fremden Hochzeit gelandet bin.', '', '💒', 'a small white chapel decorated for a wedding with flowers, sunny day, cinematic'],
      ['Es war Samstag, ich hatte einen Anzug an, und das Navi hat mich zur falschen Kirche geschickt.', '', '🧭', 'a confused man in a suit looking at a phone map in front of a church, comedic'],
      ['[überrascht] Und niemand hat etwas gemerkt! Ich saß sogar in der zweiten Reihe.', '', '😲', 'a man in a suit sitting awkwardly among smiling wedding guests in church pews'],
      ['[flüstern] Und dann hat mir jemand das Mikrofon gegeben.', '', '🎤', 'a hand offering a microphone to a nervous man at a wedding reception, spotlight'],
      ['[amüsiert] Teil zwei kommt morgen. Folg mir, damit du ihn nicht verpasst.', '', '🍿', 'a bucket of popcorn in a dark cinema with a glowing screen, cozy']
    ]
  },
  {
    id: 'tipp', lang: 'de', name: 'Tipp des Tages', desc: 'Life-Hack · 20 s', voice: 'de_DE-eva_k-x_low',
    style: { bg: 'gradient', color: 3, vary: false, cap: 'box', capWords: 2, font: 'montserrat', headlines: true, music: 'lofi', title: 'Tipp des Tages' },
    caption: 'Dieser Trick spart dir jeden Tag Zeit ⏰', hashtags: ['lifehack', 'tipp', 'produktivität', 'alltag', 'hack'],
    scenes: [
      ['Dieser Trick spart dir jeden Tag zwanzig Minuten.', 'Spart 20 Minuten', '⏰', 'a friendly cartoon alarm clock with sparkles, pastel colors'],
      ['Leg dir abends drei Aufgaben für morgen fest. Nicht mehr.', 'Nur 3 Aufgaben', '📝', 'a notebook with three checkboxes on a cozy evening desk lamp light, no letters'],
      ['Morgens fängst du sofort mit der schwersten an – bevor du aufs Handy schaust.', 'Schwerstes zuerst', '💡', 'a person at a desk in the morning with phone turned face down, focused, bright light'],
      ['Probier es eine Woche und sag mir, ob es funktioniert hat.', 'Teste es!', '👉', 'a calendar week with seven green check marks, cheerful illustration, no letters']
    ]
  },
  {
    id: 'en-hack', lang: 'en', name: 'Life hack (EN)', desc: 'Tip · 20 s', voice: 'en_US-ryan-high',
    style: { bg: 'gradient', color: 1, vary: true, cap: 'pop', capWords: 2, font: 'montserrat', headlines: true, music: 'pulse', title: '' },
    caption: 'This saved me hours every week ⏰', hashtags: ['lifehack', 'productivity', 'tips', 'habits', 'fyp'],
    scenes: [
      ['Stop scrolling. This one habit saved me three hours every week.', 'Save 3 hours', '⏰', 'a hand stopping a spinning clock, dramatic light, illustration'],
      ['Every night, write down the three most important tasks for tomorrow.', 'Pick 3 tasks', '📝', 'a notebook with three checkboxes on a nightstand with a warm lamp, no letters'],
      ['In the morning, start with the hardest one. No phone until it is done.', 'Hardest first', '💪', 'a determined person working at a desk at sunrise, phone in a drawer'],
      ['Try it for one week. Follow for more simple habits that actually work.', 'Follow for more', '👉', 'a happy person stretching in front of a window with morning sun, energetic']
    ]
  },
  {
    id: 'en-facts', lang: 'en', name: 'Space facts (EN)', desc: 'Facts · 30 s', voice: 'en_GB-alan-medium',
    style: { bg: 'orb', color: 5, vary: false, cap: 'line', capWords: 3, font: 'inter', headlines: true, music: 'ambient', title: 'Space is weird' },
    caption: 'Space is stranger than fiction 🪐', hashtags: ['space', 'science', 'facts', 'astronomy', 'learnontiktok'],
    scenes: [
      ['Space is far stranger than you think. Here are three facts to prove it.', 'Space is weird', '🌌', 'a colorful nebula galaxy with stars, epic space art'],
      ['One. A day on Venus is longer than a year on Venus.', 'Venus', '🪐', 'planet venus with swirling yellow clouds in space'],
      ['Two. Neutron stars are so dense that a teaspoon would weigh a billion tons.', 'Neutron stars', '⭐', 'a teaspoon holding a tiny glowing star, surreal space art'],
      ['Three. There is a giant cloud of alcohol floating near the centre of our galaxy.', 'Space alcohol', '🍸', 'a cocktail glass floating in a purple space cloud, whimsical space art'],
      ['Which one surprised you most? Let me know below.', 'Which one?', '👇', 'an astronaut floating and pointing down, stars, playful']
    ]
  },
  {
    id: 'en-pov', lang: 'en', name: 'POV sketch (EN)', desc: 'Sketch · 20 s', voice: 'en_US-joe-medium',
    style: { bg: 'gradient', color: 6, vary: true, cap: 'pop', capWords: 2, font: 'anton', headlines: true, music: 'lofi', title: 'POV: Monday meeting' },
    caption: 'Every. Single. Week. 😩', hashtags: ['pov', 'office', 'relatable', 'comedy', 'work'],
    scenes: [
      ['POV: It is Monday morning and the meeting could have been an email.', 'Monday 9 AM', '☕', 'a bored office worker in a meeting room holding coffee, cartoon style'],
      ['Forty minutes later, someone says: let us take this offline.', '40 minutes later', '⌛', 'an hourglass on a meeting table with exhausted cartoon coworkers in the background'],
      ['And then they schedule another meeting. To talk about the meeting.', 'Another meeting', '📅', 'a calendar full of colorful meeting blocks exploding off the page, cartoon, no letters'],
      ['Tag a coworker who needs to see this.', 'Tag them', '👇', 'two coworkers laughing together at a desk, warm cartoon style']
    ]
  }
];
/* Bildbeschreibungen werden für alle Szenen im gleichen Stil ergänzt */
const TPL_STYLE = ', vibrant 3D animated movie style illustration, soft cinematic lighting, rich colors, centered subject, no text, no letters, no words, no watermark';

/** Bild einer Szene laden (Image-Element), null wenn nicht vorhanden */
const tplImgCache = new Map();
function loadTplImage(src) {
  if (tplImgCache.has(src)) return tplImgCache.get(src);
  const p = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  tplImgCache.set(src, p); return p;
}
/** Kleines Vorschaubild einer Vorlage zeichnen (Szene i, mit Bild sobald geladen) */
async function drawTemplateThumb(cv, tpl, i = 0) {
  const g = cv.getContext('2d');
  const s0 = tpl.scenes[i] || tpl.scenes[0];
  const draw = img => {
    const sc = { voiceover: s0[0], headline: s0[1], emoji: s0[2], start: 0, end: 3, color: null, media: img ? { type: 'img', el: img } : null };
    const words = cleanSpoken(s0[0].replace(/\[[^\]]+\]/g, '')).split(/\s+/).slice(0, 4).join(' ');
    const tl = [{ start: 0, end: 1, text: words }];
    const style = Object.assign({}, STYLE_DEFAULT, tpl.style, { title: '' });
    drawFrame(g, cv.width, cv.height, 0.6, { duration: 0, timeline: tl, words: wordTimes(tl), env: null, scenes: [sc], style, base: null });
  };
  draw(null);
  const img = await loadTplImage(TPL_IMG(tpl.id, i));
  if (img && cv.dataset.scene == String(i)) draw(img);
}
/** Vorlagen-Karte: Vorschau, beim Drüberfahren laufen die Szenen durch */
function templateCard(tpl, onPick, { compact = false } = {}) {
  // div statt button: Buttons zentrieren ihren Inhalt senkrecht, Karten sollen oben bündig sein
  const b = document.createElement('div'); b.className = 'tpl' + (compact ? ' compact' : ''); b.title = `Vorlage „${tpl.name}“ öffnen`;
  b.tabIndex = 0; b.setAttribute('role', 'button');
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
  b.innerHTML = `<span class="tplimg"><canvas width="270" height="480" aria-hidden="true"></canvas><span class="tplplay" aria-hidden="true">▶</span>${tpl.fun ? '<span class="tplbadge">😂 Lustig</span>' : ''}</span><b>${esc(tpl.name)}</b><small>${esc(tpl.desc)}${tpl.lang === 'en' ? ' · EN' : ''}</small>`;
  const cv = b.querySelector('canvas'); cv.dataset.scene = '0'; drawTemplateThumb(cv, tpl, 0);
  let timer = null, i = 0;
  const step = () => { i = (i + 1) % tpl.scenes.length; cv.dataset.scene = String(i); drawTemplateThumb(cv, tpl, i); };
  const start = () => { if (timer || matchMedia('(prefers-reduced-motion: reduce)').matches) return; step(); timer = setInterval(step, 900); };
  const stop = () => { clearInterval(timer); timer = null; i = 0; cv.dataset.scene = '0'; drawTemplateThumb(cv, tpl, 0); };
  b.addEventListener('mouseenter', start); b.addEventListener('mouseleave', stop);
  b.addEventListener('focus', start); b.addEventListener('blur', stop);
  b.onclick = () => { stop(); onPick(tpl); };
  return b;
}
