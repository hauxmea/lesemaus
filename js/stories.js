/* ==========================================================================
   Lesemaus · Prototyp · Jahresrückblick als Folien (wie Spotify Wrapped)
   Tippen rechts = weiter, links = zurück, gedrückt halten = Pause, Esc = zu
   ========================================================================== */
(() => {
  'use strict';
  const A = window.App;
  const { D, LM, BOOKS, PEOPLE, CLUBS, S, $, esc, num, avatar, icon, cover, stars, myReads } = A;
  const el = $('#stories');
  const DUR = 7000;
  let slides = [];
  let idx = 0;
  let timer = null;
  let startedAt = 0;
  let remaining = DUR;
  let downAt = 0;
  let trigger = null;

  function build() {
    const s = S();
    const reads = myReads();
    const year = new Date().getFullYear();
    const pages = reads.reduce((a, r) => a + BOOKS[r.book].pages, 0);
    const longest = [...reads].sort((a, b) => BOOKS[b.book].pages - BOOKS[a.book].pages)[0];
    const fav = [...reads].sort((a, b) => b.rating - a.rating || new Date(b.finishedAt) - new Date(a.finishedAt))[0];
    const counts = {};
    reads.forEach((r) => r.moods.forEach((m) => { counts[m] = (counts[m] || 0) + 1; }));
    const moods = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const comments = s.notes.filter((n) => n.visibility === 'club').length + (s.entry?.comment ? 1 : 0);
    const club = CLUBS.pcy;
    const twin = PEOPLE.mia;
    const week = [['Mo', 38], ['Di', 52], ['Mi', 30], ['Do', 61], ['Fr', 24], ['Sa', 70], ['So', 120]];

    return [
      { bg: 'linear-gradient(165deg,#4b33a8,#1a1440 70%)', html: `
        <p class="story-kicker">Lesemaus Rückblick</p>
        <h2 class="story-h">Dein Lesejahr ${year}</h2>
        <p class="story-p">Bingus, schauen wir zurück. Kein Ranking, keine Bestenliste. Nur dein Jahr.</p>` },
      { bg: 'linear-gradient(165deg,#1f4a8a,#101a3a 70%)', html: `
        <p class="story-kicker">Gelesen</p>
        <p class="story-big">${reads.length}</p>
        <h2 class="story-h">Bücher, ${num(pages)} Seiten</h2>
        <p class="story-p">Dein dickstes war „${esc(BOOKS[longest.book].title)}“ mit ${BOOKS[longest.book].pages} Seiten. Bei Lesemaus zählt es so viel, wie es wiegt.</p>` },
      { bg: 'linear-gradient(165deg,#5a2a7a,#1d1235 70%)', html: `
        <p class="story-kicker">Dein Vibe</p>
        <h2 class="story-h">Dein häufigster Vibe: ${esc(moods[0]?.[0] || 'düster')}</h2>
        <div class="story-moods">${moods.map(([m, n]) => `<div class="story-mood" style="--m:${A.moodRgb(m)}"><span>${esc(m)}</span><span>${Math.round((n / reads.length) * 100)} %</span></div>`).join('')}</div>` },
      { bg: 'linear-gradient(165deg,#2a2f6e,#0f1230 70%)', html: `
        <p class="story-kicker">Dein Rhythmus</p>
        <h2 class="story-h">Sonntagabend ist deine Lesezeit</h2>
        <div class="story-week" role="img" aria-label="Lesezeit pro Wochentag, Sonntag am meisten">${week.map(([d, h]) => `<div class="${d === 'So' ? 'is-top' : ''}"><i style="--h:${h}"></i>${d}</div>`).join('')}</div>
        <p class="story-p">Meist zwischen 21 und 23 Uhr, im Bett. Genau so, wie es sein soll.</p>` },
      { bg: 'linear-gradient(165deg,#7a2a55,#25102a 70%)', html: `
        <p class="story-kicker">Dein Lieblingsbuch</p>
        <div class="story-cover">${cover(fav.book)}</div>
        <h2 class="story-h serif" style="text-align:center">${esc(BOOKS[fav.book].title)}</h2>
        <div style="display:flex;justify-content:center">${stars(fav.rating, 'stars-md')}</div>` },
      { bg: 'linear-gradient(165deg,#334a9a,#141a40 70%)', html: `
        <p class="story-kicker">Gemeinsam</p>
        <div class="story-avatars">${club.members.map((m) => avatar(PEOPLE[m])).join('')}</div>
        <h2 class="story-h">Mit den Performative Classics Yappers</h2>
        <p class="story-p">${club.past.length + 1} Bücher zusammen gelesen, 4 Treffen in Folk Valley und ${comments} ${comments === 1 ? 'Kommentar' : 'Kommentare'} von dir.</p>` },
      { bg: 'linear-gradient(165deg,#8a3a6e,#2a1030 70%)', html: `
        <p class="story-kicker">Dein Geschmacks-Zwilling</p>
        <div class="story-twin">${avatar(PEOPLE.lea)}<b>${twin.match} %</b>${avatar(twin)}</div>
        <h2 class="story-h" style="text-align:center">${esc(twin.name)}</h2>
        <p class="story-p" style="text-align:center">Ihr mögt beide ${twin.shared.map(esc).join(' und ')}. Kein Wunder, dass ihre Tipps sitzen.</p>` },
      { bg: 'linear-gradient(165deg,#4b33a8,#1a1440 70%)', last: true, html: `
        <p class="story-kicker">Das war ${year}</p>
        <h2 class="story-h">Teilen, wenn du magst</h2>
        <p class="story-p">Nur mit deinem Club, nicht öffentlich.</p>
        <div class="story-actions">
          <button class="btn btn-primary" type="button" data-story="share">${icon('share')}Mit dem Club teilen</button>
          <button class="btn btn-secondary" type="button" data-story="again">${icon('refresh')}Noch mal ansehen</button>
        </div>` },
    ];
  }

  function show(i) {
    idx = Math.max(0, Math.min(slides.length - 1, i));
    const sl = slides[idx];
    el.innerHTML = `
      <div class="story-frame" style="--sbg:${sl.bg};--dur:${DUR}ms">
        <div class="story-bars" aria-hidden="true">${slides.map((_, k) => `<span class="${k < idx ? 'is-past' : k === idx && !sl.last ? 'is-now' : k === idx ? 'is-past' : ''}"><i></i></span>`).join('')}</div>
        <div class="story-top"><span>${idx + 1} / ${slides.length}</span><button class="icon-btn" type="button" data-story="close" aria-label="Rückblick schließen">${icon('close')}</button></div>
        <button class="story-tap story-tap-prev" type="button" data-story="prev" aria-label="Vorherige Folie" ${idx === 0 ? 'tabindex="-1"' : ''}></button>
        <button class="story-tap story-tap-next" type="button" data-story="next" aria-label="Nächste Folie" ${sl.last ? 'hidden' : ''}></button>
        <div class="story-body" aria-live="polite">${sl.html}</div>
        ${idx === 0 ? '<p class="story-hint">Tippe rechts für weiter</p>' : ''}
      </div>`;
    el.classList.remove('is-paused');
    clearTimeout(timer);
    remaining = DUR;
    if (!sl.last && !matchMedia('(prefers-reduced-motion: reduce)').matches) { startedAt = Date.now(); timer = setTimeout(() => show(idx + 1), DUR); }
    else el.querySelectorAll('.story-bars .is-now').forEach((b) => b.classList.replace('is-now', 'is-past'));
  }

  function open() {
    trigger = document.activeElement;
    slides = build();
    el.hidden = false;
    document.body.classList.add('sheet-open');
    show(0);
    el.querySelector('[data-story="next"]')?.focus({ preventScroll: true });
  }
  function close(msg) {
    clearTimeout(timer);
    el.hidden = true;
    el.innerHTML = '';
    document.body.classList.remove('sheet-open');
    trigger?.focus?.({ preventScroll: true });
    if (msg) LM.toast(msg);
  }

  A.actions.stories = open;

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-story]');
    if (!b) return;
    const held = downAt && Date.now() - downAt > 350; // war ein Halten, kein Tippen
    downAt = 0;
    if (held && b.classList.contains('story-tap')) return;
    const a = b.dataset.story;
    if (a === 'next') show(idx + 1);
    if (a === 'prev') show(idx - 1);
    if (a === 'close') close();
    if (a === 'again') show(0);
    if (a === 'share') close(`Rückblick mit den ${CLUBS.pcy.name} geteilt`);
  });
  // Gedrückt halten pausiert (Wrapped-Muster)
  el.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.story-tap')) return;
    downAt = Date.now();
    if (timer) { clearTimeout(timer); timer = null; remaining -= Date.now() - startedAt; el.classList.add('is-paused'); }
  });
  el.addEventListener('pointerup', () => {
    if (!el.classList.contains('is-paused')) return;
    el.classList.remove('is-paused');
    startedAt = Date.now();
    timer = setTimeout(() => show(idx + 1), Math.max(300, remaining));
  });
  document.addEventListener('keydown', (e) => {
    if (el.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'ArrowLeft') show(idx - 1);
  });
})();
