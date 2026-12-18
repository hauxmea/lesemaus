/* ==========================================================================
   Lesemaus · Klickbarer Prototyp · Mock-Daten
   Alles hier ist erfunden bzw. statisch. Zeitangaben sind relativ zu „heute“,
   damit der Prototyp an jedem Testtag stimmig wirkt.
   ========================================================================== */
window.LMData = (() => {
  'use strict';

  const DAY = 864e5;
  const at = (days, h = 21, m = 30) => { const t = new Date(Date.now() + days * DAY); t.setHours(h, m, 0, 0); return t.toISOString(); };
  const ago = (days, h, m) => at(-days, h, m);
  const ol = (id) => `https://covers.openlibrary.org/b/id/${id}-M.jpg`;

  // Nächster Donnerstag, mindestens zwei Tage entfernt: das Clubtreffen liegt im Test immer in der Zukunft
  const nextMeeting = (() => {
    const d = new Date(); d.setHours(19, 30, 0, 0);
    let add = (4 - d.getDay() + 7) % 7;
    if (add < 2) add += 7;
    d.setDate(d.getDate() + add);
    return d.toISOString();
  })();
  const voteDeadline = (() => { const d = new Date(nextMeeting); d.setDate(d.getDate() + 3); d.setHours(20, 0, 0, 0); return d.toISOString(); })();
  const nextMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString('de-DE', { month: 'long' });

  /* Bücher: Cover aus der Open Library, ohne Netz bleibt ein gezeichnetes Ersatz-Cover (bg/ink) */
  const BOOKS = {
    'secret-history': { title: 'The Secret History', author: 'Donna Tartt', year: 1992, pages: 559, genre: 'Roman', cover: 'https://covers.openlibrary.org/b/isbn/9781400031702-M.jpg', bg: ['#2a2a2a', '#0c0c0c'], ink: '#efe9dc', moods: ['düster', 'atmosphärisch', 'tiefgründig'], blurb: 'Eine Gruppe Altgriechisch-Studierender an einem abgelegenen College in Vermont, ein charismatischer Lehrer und ein Verbrechen, das von Anfang an feststeht. Die Frage ist nicht wer, sondern warum.' },
    'bunny': { title: 'Bunny', author: 'Mona Awad', year: 2019, pages: 305, genre: 'Roman', cover: ol(8807371), bg: ['#f6c6d8', '#e48fb0'], ink: '#4a1430', moods: ['verstörend', 'lustig', 'düster'], blurb: 'Samantha studiert kreatives Schreiben an einer Elite-Uni und gerät in eine Clique, die sich gegenseitig nur „Bunny“ nennt. Satirisch, surreal und zunehmend unheimlich.' },
    'if-we-were-villains': { title: 'If We Were Villains', author: 'M. L. Rio', year: 2017, pages: 354, genre: 'Roman', cover: ol(8835640), bg: ['#3b1d1d', '#120808'], ink: '#f2d7c4', moods: ['düster', 'spannend', 'emotional'], blurb: 'Sieben Schauspielstudierende, die nur noch Shakespeare spielen, bis aus der Bühne Ernst wird. Ein Krimi über Freundschaft, Schuld und Rollen, aus denen man nicht mehr herauskommt.' },
    'piranesi': { title: 'Piranesi', author: 'Susanna Clarke', year: 2020, pages: 272, genre: 'Fantasy', cover: ol(10226290), bg: ['#c9d8e4', '#7f9bb3'], ink: '#1b2a3a', moods: ['atmosphärisch', 'hoffnungsvoll', 'langsam'], blurb: 'Ein Mann lebt in einem endlosen Haus aus Hallen, Statuen und Gezeiten und hält alles in seinen Notizbüchern fest. Leise, rätselhaft und tröstlich.' },
    'babel': { title: 'Babel', author: 'R. F. Kuang', year: 2022, pages: 545, genre: 'Fantasy', cover: ol(12468631), bg: ['#e8e0cf', '#a99a7a'], ink: '#2a2316', moods: ['tiefgründig', 'düster', 'emotional'], blurb: 'Oxford in den 1830ern: Ein Institut verwandelt Übersetzung in Magie und Macht. Ein Roman über Kolonialismus, Loyalität und die Frage, ob Gewalt Veränderung bringt.' },
    'ninth-house': { title: 'Ninth House', author: 'Leigh Bardugo', year: 2019, pages: 459, genre: 'Fantasy', cover: ol(12667414), bg: ['#24203a', '#0d0b18'], ink: '#d8c98f', moods: ['düster', 'spannend', 'atmosphärisch'], blurb: 'Alex Stern soll die Geheimgesellschaften in Yale überwachen und stößt auf einen Mord. Dark Academia mit Geistern und sehr viel Schatten.' },
    'song-of-achilles': { title: 'The Song of Achilles', author: 'Madeline Miller', year: 2011, pages: 378, genre: 'Roman', cover: ol(7098465), bg: ['#1f2b3a', '#0b1119'], ink: '#e9c98a', moods: ['emotional', 'melancholisch', 'romantisch'], blurb: 'Die Ilias aus der Sicht von Patroklos: eine Liebesgeschichte, die von Anfang an weiß, wie sie endet.' },
    'circe': { title: 'Circe', author: 'Madeline Miller', year: 2018, pages: 393, genre: 'Fantasy', cover: ol(8739376), bg: ['#c2502e', '#5a1d0e'], ink: '#fbe3c4', moods: ['emotional', 'atmosphärisch', 'hoffnungsvoll'], blurb: 'Die Hexe aus der Odyssee erzählt ihr eigenes, langes Leben zwischen Göttern und Menschen. Kraftvoll und ruhig zugleich.' },
    'normal-people': { title: 'Normal People', author: 'Sally Rooney', year: 2018, pages: 266, genre: 'Roman', cover: ol(8794265), bg: ['#e9e2d0', '#bdb39a'], ink: '#2b2b2b', moods: ['melancholisch', 'emotional', 'romantisch'], blurb: 'Marianne und Connell, von der Schule in Irland bis zum Studium in Dublin: zwei Menschen, die nicht voneinander loskommen und nicht miteinander sprechen können.' },
    'never-let-me-go': { title: 'Never Let Me Go', author: 'Kazuo Ishiguro', year: 2005, pages: 288, genre: 'Roman', cover: 'https://covers.openlibrary.org/b/isbn/9780571224142-M.jpg', bg: ['#d9d4c7', '#8f8a7d'], ink: '#222', moods: ['melancholisch', 'tiefgründig', 'langsam'], blurb: 'Kathy erinnert sich an ihre Kindheit in einem englischen Internat, das ein stilles Geheimnis hütet. Melancholisch und erschütternd unaufgeregt.' },
    'night-circus': { title: 'The Night Circus', author: 'Erin Morgenstern', year: 2011, pages: 387, genre: 'Fantasy', cover: ol(8773134), bg: ['#1a1a1a', '#000'], ink: '#e4342e', moods: ['atmosphärisch', 'romantisch', 'langsam'], blurb: 'Ein Zirkus, der nur nachts öffnet, und zwei junge Magier, die darin einen Wettkampf austragen, ohne die Regeln zu kennen. Pure Atmosphäre.' },
    'mexican-gothic': { title: 'Mexican Gothic', author: 'Silvia Moreno-Garcia', year: 2020, pages: 301, genre: 'Horror', cover: ol(10239163), bg: ['#3d1f3a', '#140812'], ink: '#f0b3c8', moods: ['düster', 'atmosphärisch', 'verstörend'], blurb: 'Noemí reist in den 1950ern zu ihrer Cousine in ein verfallendes Herrenhaus in den Bergen Mexikos. Gothic Horror mit Schimmel, Träumen und Familiengeheimnissen.' },
    'tomorrow': { title: 'Tomorrow, and Tomorrow, and Tomorrow', author: 'Gabrielle Zevin', year: 2022, pages: 401, genre: 'Roman', cover: ol(12859975), bg: ['#f3c64b', '#d9822b'], ink: '#1f2f5a', moods: ['emotional', 'hoffnungsvoll', 'tiefgründig'], blurb: 'Sam und Sadie entwickeln über dreißig Jahre gemeinsam Videospiele. Ein Roman über Freundschaft, Kreativität und das, was man einander nie sagt.' },
    'fourth-wing': { title: 'Fourth Wing', author: 'Rebecca Yarros', year: 2023, pages: 498, genre: 'Romantasy', cover: ol(14407898), bg: ['#1b1b1b', '#000'], ink: '#d6a64a', moods: ['spannend', 'romantisch', 'emotional'], blurb: 'Violet sollte Schreiberin werden, landet aber im Drachenreiter-College, wo man entweder einen Drachen bindet oder stirbt. Romantasy mit Tempo.' },
    'a-little-life': { title: 'A Little Life', author: 'Hanya Yanagihara', year: 2015, pages: 720, genre: 'Roman', cover: ol(12065783), bg: ['#d8cbb8', '#8c7a63'], ink: '#2a2118', moods: ['emotional', 'melancholisch', 'verstörend'], blurb: 'Vier Freunde in New York über Jahrzehnte, im Zentrum Jude und seine Vergangenheit. Sehr lang, sehr schwer, für viele unvergesslich.' },
    'bell-jar': { title: 'The Bell Jar', author: 'Sylvia Plath', year: 1963, pages: 244, genre: 'Klassiker', cover: ol(8477115), bg: ['#e8b9c4', '#a35d6e'], ink: '#2a0f16', moods: ['düster', 'tiefgründig', 'melancholisch'], blurb: 'Esther verbringt einen Sommer in New York und gleitet in eine Depression. Ein schmaler, scharfer Klassiker.' },
    'legends-lattes': { title: 'Legends & Lattes', author: 'Travis Baldree', year: 2022, pages: 296, genre: 'Fantasy', cover: ol(13028635), bg: ['#f2d3a2', '#c48a4a'], ink: '#3a2412', moods: ['cozy', 'lustig', 'hoffnungsvoll'], blurb: 'Eine Ork-Kriegerin hängt das Schwert an den Nagel und eröffnet ein Café. Gemütlicher geht Fantasy kaum.' },
    'atlas-six': { title: 'The Atlas Six', author: 'Olivie Blake', year: 2020, pages: 375, genre: 'Fantasy', cover: ol(10862205), bg: ['#1c2733', '#070b10'], ink: '#d9c08a', moods: ['spannend', 'atmosphärisch', 'tiefgründig'], blurb: 'Sechs außergewöhnliche Magier konkurrieren um fünf Plätze in einer geheimen Bibliothek. Dark Academia mit Magie.' },
    'midnight-library': { title: 'The Midnight Library', author: 'Matt Haig', year: 2020, pages: 288, genre: 'Roman', cover: ol(10313767), bg: ['#1d3557', '#0b1626'], ink: '#f1e3b5', moods: ['hoffnungsvoll', 'emotional', 'cozy'], blurb: 'Zwischen Leben und Tod findet Nora eine Bibliothek, in der jedes Buch ein anderes Leben ist, das sie hätte führen können.' },
    'klara': { title: 'Klara and the Sun', author: 'Kazuo Ishiguro', year: 2021, pages: 303, genre: 'Roman', cover: ol(10648686), bg: ['#f2c14e', '#e07a2e'], ink: '#2a1a0a', moods: ['melancholisch', 'hoffnungsvoll', 'langsam'], blurb: 'Klara ist eine künstliche Freundin und beobachtet die Familie, die sie gekauft hat. Sanft, seltsam und traurig.' },
    'six-of-crows': { title: 'Six of Crows', author: 'Leigh Bardugo', year: 2015, pages: 462, genre: 'Fantasy', cover: ol(12667417), bg: ['#1a1a1a', '#000'], ink: '#c9c9c9', moods: ['spannend', 'lustig', 'emotional'], blurb: 'Sechs Außenseiter planen einen unmöglichen Einbruch. Heist-Fantasy mit Found Family und scharfen Dialogen.' },
    'acotar': { title: 'A Court of Thorns and Roses', author: 'Sarah J. Maas', year: 2015, pages: 419, genre: 'Romantasy', cover: ol(15254465), bg: ['#3a1730', '#12060f'], ink: '#e9a9c9', moods: ['romantisch', 'spannend', 'emotional'], blurb: 'Feyre tötet einen Wolf und wird dafür in das Reich der Fae verschleppt. Ein Romantasy-Klassiker.' },
    'dorian-gray': { title: 'The Picture of Dorian Gray', author: 'Oscar Wilde', year: 1890, pages: 254, genre: 'Klassiker', cover: ol(14314858), bg: ['#2c3b2b', '#0e140d'], ink: '#e2d6a6', moods: ['düster', 'tiefgründig', 'verstörend'], blurb: 'Ein junger Mann bleibt schön, während sein Porträt altert. Ein böses Spiel mit Kunst, Moral und Eitelkeit.' },
    'rebecca': { title: 'Rebecca', author: 'Daphne du Maurier', year: 1938, pages: 428, genre: 'Klassiker', cover: 'https://covers.openlibrary.org/b/isbn/9780380730407-M.jpg', bg: ['#41294a', '#140b17'], ink: '#e9d8c0', moods: ['düster', 'atmosphärisch', 'spannend'], blurb: 'Die junge zweite Mrs. de Winter zieht nach Manderley und lebt im Schatten der ersten. Ein Schauerroman voller Atmosphäre.' },
    '1984': { title: '1984', author: 'George Orwell', year: 1949, pages: 328, genre: 'Klassiker', cover: ol(8745958), bg: ['#b22222', '#4a0d0d'], ink: '#fff', moods: ['düster', 'tiefgründig', 'verstörend'], blurb: 'Winston Smith arbeitet im Wahrheitsministerium und beginnt, an allem zu zweifeln. Die Dystopie schlechthin.' },
    'priory': { title: 'The Priory of the Orange Tree', author: 'Samantha Shannon', year: 2019, pages: 827, genre: 'Fantasy', cover: ol(8802446), bg: ['#0f3b3a', '#041514'], ink: '#f0b24a', moods: ['spannend', 'atmosphärisch', 'hoffnungsvoll'], blurb: 'Ein großes Fantasy-Epos mit Drachen, Königinnen und einer Welt am Abgrund. Dick und lohnend.' },
  };
  Object.entries(BOOKS).forEach(([id, b]) => { b.id = id; });

  /* Vibes skalieren über feste Familien: Jeder Vibe, auch jeder selbst angelegte, gehört zu genau einer.
     So bleiben Rückblick, Stimmungssuche und Geschmacks-Match auswertbar, egal wie viele Vibes es gibt. */
  const FAMILIES = {
    dunkel: { label: 'dunkel', rgb: '184,164,255' },
    atmo: { label: 'atmosphärisch', rgb: '143,192,255' },
    spannend: { label: 'spannend', rgb: '255,150,190' },
    gefuehl: { label: 'gefühlvoll', rgb: '226,169,255' },
    nachdenklich: { label: 'nachdenklich', rgb: '140,160,250' },
    leicht: { label: 'leicht', rgb: '160,214,255' },
  };
  const MOODS = [
    ['düster', 'dunkel', '184,164,255'], ['atmosphärisch', 'atmo', '143,192,255'], ['spannend', 'spannend', '255,150,190'],
    ['tiefgründig', 'nachdenklich', '140,160,250'], ['melancholisch', 'gefuehl', '176,186,230'], ['verstörend', 'dunkel', '236,140,214'],
    ['emotional', 'gefuehl', '226,169,255'], ['langsam', 'nachdenklich', '200,192,232'], ['lustig', 'leicht', '255,180,224'], ['hoffnungsvoll', 'leicht', '160,214,255'],
    ['romantisch', 'gefuehl', '255,170,200'], ['cozy', 'leicht', '230,200,255'],
  ].map(([id, family, rgb]) => ({ id, family, rgb }));

  // Eigene Vibes der Testperson nach rund einem halben Jahr: absichtlich viele, damit die Skalierung sichtbar wird
  const MY_VIBES = [
    ['dark academia', 'atmo', 7], ['unheimlich', 'dunkel', 5], ['bittersüß', 'gefuehl', 4], ['herbstlich', 'atmo', 4],
    ['fiebrig', 'spannend', 3], ['found family', 'gefuehl', 3], ['philosophisch', 'nachdenklich', 2], ['nostalgisch', 'gefuehl', 2],
    ['beklemmend', 'dunkel', 2], ['verträumt', 'atmo', 2], ['wütend machend', 'spannend', 1], ['tröstlich', 'leicht', 1],
    ['schräg', 'leicht', 1], ['vibe: regen', 'atmo', 1], ['slow burn', 'gefuehl', 1], ['kammerspiel', 'spannend', 1],
    ['kalt', 'dunkel', 1], ['sommerlich', 'leicht', 1],
  ].map(([id, family, uses]) => ({ id, family, uses }));

  // Andere Schreibweisen führen zum vorhandenen Vibe statt zu einer Dublette
  const VIBE_SYNONYMS = {
    gemütlich: 'cozy', kuschelig: 'cozy', traurig: 'melancholisch', sad: 'melancholisch', witzig: 'lustig', funny: 'lustig',
    dunkel: 'düster', dark: 'düster', spooky: 'unheimlich', gruselig: 'unheimlich', creepy: 'unheimlich', romantik: 'romantisch',
    deep: 'tiefgründig', 'dark academia vibes': 'dark academia', 'darkacademia': 'dark academia', herbst: 'herbstlich', spannung: 'spannend',
  };

  // Was der Club für „The Secret History“ vergeben hat (Basis für „Passt zu diesem Buch“)
  const CLUB_VIBES_SH = { 'dark academia': 3, düster: 3, atmosphärisch: 2, verstörend: 2, fiebrig: 1, emotional: 1 };

  /* Menschen: „me“ ist die Testperson. Geschmacks-Match und Stimmungsprofile sind gesetzt, nicht berechnet. */
  const PEOPLE = {
    lea: { id: 'lea', name: 'Bingus', initial: 'B', color: '#b8a4ff', me: true, img: 'img/bingus.jpg' },
    mia: { id: 'mia', name: 'Floppa', initial: 'F', color: '#f2a7d6', img: 'img/floppa.jpg', match: 91, since: 'Seit 2024 bei Lesemaus',
      bond: 'secret-history', shared: ['düster', 'atmosphärisch'], reading: { book: 'ninth-house', page: 128 },
      profile: { düster: .9, atmosphärisch: .8, verstörend: .6, spannend: .5, emotional: .3, hoffnungsvoll: .2 },
      read: [['secret-history', 4.5, 3], ['bunny', 5, 40], ['mexican-gothic', 4.5, 70], ['rebecca', 4, 36], ['if-we-were-villains', 4, 120]] },
    vivi: { id: 'vivi', name: 'Mei Mei', initial: 'M', color: '#86c6f2', img: 'img/meimei.webp', match: 84, since: 'Seit 2025 bei Lesemaus',
      bond: 'song-of-achilles', shared: ['emotional', 'atmosphärisch'], reading: { book: 'secret-history', page: 531 },
      profile: { emotional: .9, romantisch: .8, atmosphärisch: .7, spannend: .6, düster: .4, hoffnungsvoll: .5 },
      read: [['fourth-wing', 4.5, 20], ['six-of-crows', 5, 55], ['night-circus', 4.5, 90], ['song-of-achilles', 5, 150], ['acotar', 4, 200]] },
    jonas: { id: 'jonas', name: 'Patrick', initial: 'P', color: '#8f9cf5', img: 'img/patrick.webp', match: 62, since: 'Seit 2026 bei Lesemaus',
      bond: 'never-let-me-go', shared: ['tiefgründig'], reading: { book: 'secret-history', page: 214 },
      profile: { tiefgründig: .9, spannend: .6, düster: .5, hoffnungsvoll: .4, melancholisch: .4, lustig: .2 },
      read: [['piranesi', 5, 60], ['1984', 4, 150], ['klara', 4, 110], ['never-let-me-go', 4, 240], ['midnight-library', 3, 300]] },
    kiki: { id: 'kiki', name: 'Kiki', initial: 'K', color: '#ffd29a', match: 73, shared: ['romantisch', 'spannend'],
      profile: { romantisch: .9, spannend: .8, lustig: .6, emotional: .6 }, read: [['acotar', 5, 30], ['fourth-wing', 5, 12]], reading: { book: 'fourth-wing', page: 310 } },
    ole: { id: 'ole', name: 'Ole', initial: 'O', color: '#9ae6c8', match: 58, shared: ['spannend'],
      profile: { spannend: .9, lustig: .7, atmosphärisch: .5 }, read: [['six-of-crows', 4.5, 80], ['priory', 4, 160]], reading: { book: 'fourth-wing', page: 122 } },
  };
  const ME_PROFILE = { düster: .85, atmosphärisch: .8, emotional: .6, melancholisch: .6, tiefgründig: .7, spannend: .4, hoffnungsvoll: .3, romantisch: .3 };

  // Lesestand der anderen im Club für „The Secret History“ (Mockup: Floppa durch, Mei Mei auf dem Kindle, Patrick weiter hinten)
  const SH_MEMBERS = [
    { id: 'lea', me: true },
    { id: 'mia', page: 559, finishedDaysAgo: 3 },
    { id: 'vivi', page: 531 },
    { id: 'jonas', page: 214 },
  ];

  const POSTS = [
    { id: 'p1', who: 'jonas', page: 96, date: ago(12), text: 'Ist Julian eigentlich ein guter Lehrer? Oder sucht er sich die Gruppe aus, weil sie ihn bewundert?' },
    { id: 'p2', who: 'vivi', page: 262, date: ago(8), text: 'Der Winter-Teil ist für mich der Vibe des ganzen Buchs: kalt, eng, schön und furchtbar zugleich.' },
    { id: 'p3', who: 'mia', page: 410, date: ago(5), text: 'Mir fällt auf, wie oft Richard Dinge weglässt. Ich traue ihm als Erzähler mit jedem Kapitel weniger.' },
    { id: 'p4', who: 'vivi', page: 528, date: ago(2), text: 'Ich musste nach diesem Kapitel kurz aufstehen und durchs Zimmer laufen. Wie kann eine Szene so ruhig und so laut zugleich sein?' },
    { id: 'p5', who: 'mia', page: 559, date: ago(3), text: 'Das Ende hat mich überrascht, nicht wegen des Ereignisses, sondern wegen der Stille danach. Lasst uns beim Treffen über den letzten Traum reden.' },
  ];

  const CLUBS = {
    pcy: {
      id: 'pcy', name: 'Performative Classics Yappers', short: 'PCY', color: '#b8a4ff',
      tagline: 'Klassiker und Dark Academia, einmal im Monat in Folk Valley',
      members: ['lea', 'mia', 'vivi', 'jonas'], book: 'secret-history', since: ago(26, 22),
      meeting: { date: nextMeeting, place: 'Folk Valley & online' },
      past: ['rebecca', 'mexican-gothic', 'bell-jar', 'dorian-gray', 'atlas-six'],
      vote: {
        title: `Buch für ${nextMonth}`, deadline: voteDeadline, maxVotes: 2,
        proposals: [
          { by: 'mia', book: 'bunny', why: 'Satire über eine Uni-Clique, der perfekte Anschluss an Hampden.' },
          { by: 'vivi', book: 'if-we-were-villains', why: 'Dark Academia mit Theater statt Altgriechisch. Will ich schon so lange lesen!' },
          { by: 'jonas', book: 'piranesi', why: 'Kurz und seltsam. Nach 559 Seiten genau das Richtige.' },
        ],
        // Die Stimmen der anderen: jedes Buch steht 2:2:2, die Testperson entscheidet mit
        ballots: { mia: ['bunny', 'if-we-were-villains'], vivi: ['if-we-were-villains', 'piranesi'], jonas: ['piranesi', 'bunny'] },
      },
    },
    fantasy: {
      id: 'fantasy', name: 'Fantasy-Freitag', short: 'FF', color: '#86c6f2',
      tagline: 'Romantasy und Drachen, freitags online',
      members: ['vivi', 'kiki', 'ole'], book: 'fourth-wing', invitedBy: 'vivi',
      meeting: { date: at(((5 - new Date().getDay() + 7) % 7) || 7, 20, 0), place: 'Online' },
      past: ['acotar', 'six-of-crows', 'priory'],
    },
  };

  /* Meine Bibliothek: dieses Jahr gelesen (Buch, Sterne, Stimmungen, vor wie vielen Tagen beendet) */
  const MY_READ = [
    ['rebecca', 4.5, ['düster', 'atmosphärisch', 'spannend'], 35, [{ page: 42, text: 'Das Haus wirkt auf mich fast wie eine eigene Figur.' }]],
    ['atlas-six', 3, ['spannend', 'atmosphärisch'], 60],
    ['dorian-gray', 3.5, ['düster', 'tiefgründig'], 85],
    ['bell-jar', 4, ['düster', 'tiefgründig', 'melancholisch'], 110],
    ['song-of-achilles', 5, ['emotional', 'melancholisch'], 140],
    ['legends-lattes', 3, ['cozy', 'lustig'], 170],
    ['mexican-gothic', 4, ['düster', 'atmosphärisch', 'verstörend'], 200],
    ['normal-people', 3.5, ['melancholisch', 'emotional'], 228],
    ['never-let-me-go', 4, ['melancholisch', 'tiefgründig'], 260],
    ['circe', 4.5, ['emotional', 'atmosphärisch', 'hoffnungsvoll'], 290],
  ].map(([book, rating, moods, days, notes = []]) => ({ book, rating, moods, notes, finishedAt: ago(days).slice(0, 10) }));

  /* Empfehlungen von Menschen, jeweils mit Begründung */
  const RECS = [
    { from: 'mia', book: 'bunny', why: 'Wenn dich die Clique in Hampden nicht losgelassen hat: dieselbe Mischung aus Uni, Sog und Unbehagen, nur seltsamer.' },
    { from: 'jonas', book: 'piranesi', why: 'Kurz, rätselhaft, und ich denke seit Wochen darüber nach. Ein guter Gegenpol nach so viel Dunkelheit.' },
    { from: 'vivi', book: 'six-of-crows', why: 'Du magst Gruppen mit Geheimnissen? Hier sind es sechs, und du wirst jede einzelne Figur lieben.' },
    { from: 'mia', book: 'ninth-house', why: 'Ich lese es gerade und muss dauernd an dich denken: Yale, Geheimbünde, Geister. Sehr düster.' },
    { from: 'vivi', book: 'night-circus', why: 'Liegt schon auf deinem Stapel, oder? Bitte lies es im Winter, mit Tee und Lichterkette.' },
  ];

  const GOAL = { booksTarget: 12, pagesTarget: 4500 };

  /* Weitere Ereignisse für die Mitteilungen. Kommentare kommen aus POSTS, Abschlüsse aus SH_MEMBERS. */
  const ACTIVITY = [
    { id: 'pr-vivi', type: 'progress', who: 'vivi', book: 'secret-history', page: 531, date: ago(0, 7, 40) },
    { id: 'pr-jonas', type: 'progress', who: 'jonas', book: 'secret-history', page: 214, date: ago(1, 22, 15) },
    { id: 'rec-piranesi', type: 'rec', who: 'jonas', book: 'piranesi', date: ago(1, 18, 5) },
    { id: 'inv-fantasy', type: 'invite', who: 'vivi', club: 'fantasy', date: ago(1, 12, 0) },
    { id: 'vote-pcy', type: 'vote', club: 'pcy', date: ago(4, 20, 0) },
  ];

  return { DAY, at, ago, BOOKS, FAMILIES, MOODS, MY_VIBES, VIBE_SYNONYMS, CLUB_VIBES_SH, PEOPLE, ME_PROFILE, SH_MEMBERS, POSTS, CLUBS, MY_READ, RECS, GOAL, ACTIVITY, nextMonth };
})();
