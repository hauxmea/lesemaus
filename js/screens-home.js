/* ==========================================================================
   Lesemaus · Prototyp · Home, Mitteilungen, Leseclubs, Club
   ========================================================================== */
(() => {
  'use strict';
  const A = window.App;
  const { D, LM, BOOKS, PEOPLE, CLUBS, S, esc, dec, plural, avatar, icon, cover, stars, bookHref, personHref, myPage, stackBtn, goalCard, ptrack, deadlineText } = A;
  const SH = BOOKS['secret-history'];

  /* ------------------------------------------------------------------
     Home = Lesezeichen. Kernpraktik nach dem Lesen am Abend: Seite eintragen und sehen,
     wo die anderen stehen. Zwei Abschnitte in fester Rangfolge:
     1. Lesestand (primär, sozial): Buch, Seite, Lesespur, Aktion
     2. Lese-Challenge (sekundär, Gamification): Bücher und Seiten, direkt beschriftet statt Legende
     ------------------------------------------------------------------ */
  A.screens.heute = () => {
    const s = S();
    const done = LM.isDone();
    const page = myPage();
    const club = CLUBS.pcy;

    const g = A.goalData();
    const [b, p] = g.rows;
    // Ein Balken je Ziel; der weiße Strich zeigt, wo man laut Jahresplan heute stehen sollte
    const bar = (r, unit) => {
      const share = Math.min(100, (r.v / r.t) * 100);
      const next = Math.min(100, ((r.v + r.add) / r.t) * 100) - share;
      return `
        <p class="home-goal-value"><strong>${LM.num(r.v)}</strong> von ${LM.num(r.t)} ${unit}</p>
        <div class="meter meter-goal" role="meter" aria-label="${r.aria}" aria-valuemin="0" aria-valuemax="${r.t}" aria-valuenow="${r.v}" aria-valuetext="${LM.num(r.v)} von ${LM.num(r.t)} ${unit}">
          <span class="meter-fill" style="width:${share}%"></span>
          ${next > 0 ? `<span class="meter-next" style="left:${share}%;width:${next}%"></span>` : ''}
          ${g.pace !== 'reached' ? `<span class="meter-pace" style="left:${g.yearShare * 100}%"></span>` : ''}
        </div>`;
    };

    const book = (extra = '') => `
      <a class="home-book" href="${bookHref('secret-history')}">
        ${cover('secret-history', 'bcover-md')}
        <div><h2 class="home-title" id="h-book">${esc(SH.title)}</h2><p class="book-row-meta">${esc(SH.author)}</p>${extra}</div>
      </a>`;

    const now = done ? `
      <section class="home-now" aria-labelledby="h-book">
        <p class="h2">Zuletzt beendet</p>
        ${book(`<div class="book-row-extra">${s.entry.rating ? stars(s.entry.rating) : ''}<span class="pill pill-done">${icon('check')}${LM.fmtDate(s.entry.finishedAt)}</span></div>`)}
        <div class="btn-row home-actions"><a class="btn btn-primary" href="#/entdecken/lust">${icon('sparkle')}Was lese ich als Nächstes?</a></div>
      </section>` : `
      <section class="home-now" aria-labelledby="h-book">
        <a class="h2 home-club" href="#/club/${club.id}">Mit den ${esc(club.name)}${icon('chevron', 'ic-sm')}</a>
        ${book()}
        <p class="home-pos">
          <span class="home-pos-num"><strong id="today-pos">${LM.kindle() ? `${LM.pct(page)} %` : page}</strong><span>${LM.kindle() ? 'auf dem Kindle' : `/ ${SH.pages} Seiten`}</span></span>
          <span class="home-pos-when">${icon('clock', 'ic-sm')}${LM.relDay(s.updatedAt)}</span>
        </p>
        ${ptrack()}
        <div class="btn-row home-actions">
          <button class="btn btn-primary" type="button" data-action="progress">${icon('pen')}Lesestand eintragen</button>
        </div>
      </section>`;

    const goal = `
      <section class="home-goal" aria-labelledby="h-goal">
        <h2 class="h2" id="h-goal">${icon('star', 'ic-sm')}Lese-Challenge</h2>
        <div class="home-goal-bars">
          <div>${bar(b, 'Büchern')}</div>
          <div>${bar(p, 'Seiten')}</div>
        </div>
      </section>`;

    return `
    <div class="screen home">
      <h1 class="sr-only">Home</h1>
      ${now}
      ${goal}
    </div>`;
  };

  /* ------------------------------------------------------------------
     Mitteilungen: was Freund:innen gemacht haben, neueste zuerst.
     Kommentare hinter der eigenen Stelle erscheinen ohne Text (kein Spoiler).
     ------------------------------------------------------------------ */
  function alerts() {
    const s = S();
    const page = myPage();
    const list = [];
    D.POSTS.forEach((p) => {
      const m = PEOPLE[p.who];
      const locked = p.page > page;
      list.push({
        id: `post-${p.id}`, date: p.date, lead: avatar(m), href: '#/club/pcy/diskussion',
        title: `${esc(m.name)} hat zu ${LM.posLabel(p.page)} kommentiert`,
        meta: locked ? `${icon('lock', 'ic-sm')}Text verborgen, bis du dort bist` : 'The Secret History',
        quote: locked ? '' : p.text,
      });
    });
    D.SH_MEMBERS.filter((m) => m.finishedDaysAgo !== undefined).forEach((m) => {
      const p = PEOPLE[m.id];
      const rating = p.read?.find(([b]) => b === 'secret-history')?.[1];
      list.push({
        id: `fin-${m.id}`, date: D.ago(m.finishedDaysAgo, 22, 0), lead: avatar(p), href: personHref(m.id),
        title: `${esc(p.name)} hat ${esc(SH.title)} beendet`, meta: rating ? stars(rating) : '',
      });
    });
    D.ACTIVITY.forEach((a) => {
      const p = a.who && PEOPLE[a.who];
      if (a.type === 'progress') {
        const ahead = a.page > page ? ` · ${LM.distance(page, a.page)} vor dir` : '';
        list.push({ id: a.id, date: a.date, lead: avatar(p), href: bookHref(a.book),
          title: `${esc(p.name)} hat weitergelesen`, meta: `${esc(BOOKS[a.book].title)} · jetzt ${LM.posLabel(a.page)}${ahead}` });
      } else if (a.type === 'rec') {
        const rec = D.RECS.find((r) => r.from === a.who && r.book === a.book);
        list.push({ id: a.id, date: a.date, lead: avatar(p), href: bookHref(a.book),
          title: `${esc(p.name)} empfiehlt dir ${esc(BOOKS[a.book].title)}`, meta: esc(BOOKS[a.book].author), quote: rec?.why || '' });
      } else if (a.type === 'invite' && !s.joined[a.club]) {
        list.push({ id: a.id, date: a.date, lead: avatar(p), href: `#/einladung/${a.club}`,
          title: `${esc(p.name)} lädt dich zu „${esc(CLUBS[a.club].name)}“ ein`, meta: esc(CLUBS[a.club].tagline) });
      } else if (a.type === 'vote' && !s.vote.submitted) {
        const c = CLUBS[a.club];
        list.push({ id: a.id, date: a.date, lead: `<span class="act-ic">${icon('vote')}</span>`, href: `#/club/${a.club}/abstimmung`,
          title: `Abstimmung: ${esc(c.vote.title)}`, meta: `${esc(c.name)} · offen bis ${deadlineText(c.vote.deadline)}` });
      }
    });
    return list.sort((a, b) => new Date(b.date) - new Date(a.date));
  }
  const unread = () => { const seen = new Set(S().seenAlerts || []); return alerts().filter((a) => !seen.has(a.id)); };

  function updateBell() {
    const n = unread().length;
    A.$$('.bell-btn').forEach((b) => {
      b.setAttribute('aria-label', n ? `Mitteilungen, ${n} neu` : 'Mitteilungen');
      const c = b.querySelector('.bell-count');
      c.textContent = n > 9 ? '9+' : n;
      c.hidden = !n;
    });
  }
  document.addEventListener('lm:change', updateBell);
  window.addEventListener('hashchange', updateBell);
  updateBell();

  // Beim Öffnen gilt alles als gesehen; was eben noch neu war, bleibt für diesen Besuch oben
  let fresh = new Set();
  A.enterAlerts = () => {
    const s = S();
    fresh = new Set(unread().map((a) => a.id));
    if (!fresh.size) return;
    s.seenAlerts = [...new Set([...(s.seenAlerts || []), ...fresh])];
    LM.save();
  };

  A.screens.mitteilungen = () => {
    const all = alerts();
    const isNew = all.filter((a) => fresh.has(a.id));
    const older = all.filter((a) => !fresh.has(a.id));
    const row = (a) => `
      <a class="act" href="${a.href}">
        ${a.lead}
        <span><span class="act-title">${a.title}</span><span class="act-sub" style="display:block">${LM.relDay(a.date)}${a.meta ? ` · ${a.meta}` : ''}</span>${a.quote ? `<span class="act-quote">„${esc(a.quote)}“</span>` : ''}</span>
        ${icon('chevron')}
      </a>`;
    const group = (id, label, items) => `
      <section class="card" aria-labelledby="h-${id}">
        <h2 class="h2" id="h-${id}">${label}</h2>
        <div class="activity" style="margin-top:var(--s2)">${items.map(row).join('')}</div>
      </section>`;
    return `
    <div class="screen">
      <header class="screen-head">
        <h1 class="screen-title" data-page-title>Mitteilungen</h1>
      </header>
      <div class="cols">
        <div class="col-main">
          ${isNew.length ? group('new', 'Neu', isNew) : '<p class="empty">Nichts Neues seit deinem letzten Blick.</p>'}
          ${older.length ? group('old', 'Früher', older) : ''}
        </div>
      </div>
    </div>`;
  };

  /* ------------------------------------------------------------------
     Leseclubs: Übersicht, offene Einladung als ruhiger Hinweis
     ------------------------------------------------------------------ */
  function clubCard(c) {
    const s = S();
    const mp = LM.meetingParts(c.meeting.date);
    const flags = [];
    if (c.vote) flags.push(s.vote.submitted ? `<span class="pill pill-done">${icon('check')}Abgestimmt</span>` : `<span class="pill pill-accent">${icon('vote')}Abstimmung läuft</span>`);
    if (c.id === 'pcy') flags.push(`<span class="pill">${icon('cal')}${esc(mp.when)}</span>`);
    else flags.push(`<span class="pill">${icon('cal')}${esc(mp.dow)}, ${esc(mp.time)} · online</span>`);
    const members = c.id === 'fantasy' ? ['lea', 'vivi', 'kiki', 'ole'] : c.members;
    return `
      <a class="card card-link club-card" href="#/club/${c.id}" style="--c:${c.color}">
        <div class="club-card-head">
          <div><p class="club-name">${esc(c.name)}</p><p class="sub">${esc(c.tagline)}</p></div>
          ${A.icon('chevron')}
        </div>
        <div class="avatars">${members.map((id) => avatar(PEOPLE[id])).join('')}<span class="avatars-label">${members.length} Mitglieder</span></div>
        <div class="club-now">${cover(c.book, 'bcover-sm')}<p>Ihr lest gerade<strong>${esc(BOOKS[c.book].title)}</strong></p></div>
        <div class="club-flags">${flags.join('')}</div>
      </a>`;
  }

  A.screens.clubs = () => {
    const s = S();
    const mine = ['pcy', ...(s.joined.fantasy ? ['fantasy'] : [])].map((id) => CLUBS[id]);
    const fantasy = CLUBS.fantasy;
    return `
    <div class="screen">
      <header class="screen-head">
        <h1 class="screen-title" data-page-title>Leseclubs</h1>
        <p class="screen-sub">Klein und persönlich: 3 bis 7 Leute pro Club.</p>
      </header>
      <div class="cols">
        <div class="col-main">
          ${mine.map(clubCard).join('')}
          ${!s.joined.fantasy ? `
          <section class="card invite-card" aria-label="Einladung">
            ${avatar(PEOPLE.vivi)}
            <div><p class="h2">Einladung</p><p class="act-title">Mei Mei lädt dich zu „${esc(fantasy.name)}“ ein</p><p class="act-sub">${esc(fantasy.tagline)}</p></div>
            <div class="btn-row"><a class="btn btn-primary btn-sm" href="#/einladung/fantasy">Ansehen</a><button class="btn btn-quiet btn-sm" type="button" data-todo="Einladung bleibt offen. Du kannst sie jederzeit hier annehmen.">Später</button></div>
          </section>` : ''}
        </div>
        <aside class="col-side">
          <section class="card">
            <h2 class="h2">Neuer Club</h2>
            <p class="sub" style="margin:var(--s2) 0 var(--s4)">Gründe einen Club mit Freund:innen. Ein Link genügt, kein Konto bei Amazon nötig.</p>
            <button class="btn btn-secondary btn-block" type="button" data-todo="Club gründen ist im Prototyp nicht ausgearbeitet.">${icon('plus')}Club gründen</button>
          </section>
        </aside>
      </div>
    </div>`;
  };

  /* ------------------------------------------------------------------
     Club: Buch, Treffen, Abstimmung, Diskussion, Mitglieder
     ------------------------------------------------------------------ */
  const COMING = { mia: 'yes', vivi: 'yes', jonas: 'maybe' };

  function meetingCard(c) {
    const s = S();
    const mp = LM.meetingParts(c.meeting.date);
    const key = c.id === 'pcy' ? 'rsvp' : 'rsvpFantasy';
    const val = s[key];
    const coming = c.id === 'pcy'
      ? [...Object.entries(COMING), ['lea', val]].filter(([, r]) => r === 'yes' || r === 'maybe')
      : [['vivi', 'yes'], ['kiki', 'yes'], ['lea', val]].filter(([, r]) => r === 'yes' || r === 'maybe');
    return `
      <section class="card" aria-labelledby="h-meet-${c.id}">
        <div class="card-head">
          <div><p class="h2">Nächstes Treffen</p><h2 class="card-title" id="h-meet-${c.id}">${c.id === 'pcy' ? `Zu ${esc(BOOKS[c.book].title)}` : 'Freitagsrunde'}</h2></div>
          <button class="btn btn-tonal btn-sm" type="button" data-todo="Termin in deinen Kalender gelegt (im Prototyp nur simuliert).">${icon('cal', 'ic-sm')}Kalender</button>
        </div>
        <div class="meeting">
          <div class="meeting-date" aria-hidden="true"><span>${esc(mp.dow)}</span><strong>${mp.day}</strong><span>${esc(mp.mon)}</span></div>
          <div class="meeting-info">
            <h3 class="meeting-title">${esc(mp.when)}</h3>
            <p class="sub"><span>${icon('pin', 'ic-sm')}${esc(c.meeting.place)}</span></p>
          </div>
          <div class="rsvp" role="radiogroup" aria-label="Bist du dabei?">
            <p class="rsvp-label">Bist du dabei?</p>
            ${[['yes', 'Dabei'], ['maybe', 'Vielleicht'], ['no', 'Nein']].map(([k, l]) => `<label><input type="radio" name="rsvp-${c.id}" value="${k}" data-rsvp="${key}" id="rsvp-${c.id}-${k}" ${val === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}
          </div>
        </div>
        <p class="coming">${coming.length ? coming.map(([id, r]) => `<span>${avatar(PEOPLE[id])}${PEOPLE[id].me ? 'Du' : esc(PEOPLE[id].name)}${r === 'maybe' ? ' (vielleicht)' : ''}</span>`).join('') : 'Noch hat niemand zugesagt.'}</p>
      </section>`;
  }

  // Zusage: direkte Manipulation, die Wirkung ist sofort sichtbar
  document.addEventListener('change', (e) => {
    const r = e.target.closest('[data-rsvp]');
    if (!r) return;
    S()[r.dataset.rsvp] = r.value;
    LM.save(); LM.render();
  });

  function voteTeaser(c) {
    const s = S();
    const v = s.vote;
    const ids = [...c.vote.proposals.map((p) => p.book), ...(v.proposal ? [v.proposal] : [])];
    const status = v.submitted ? 'Du hast abgestimmt. Du kannst deine Stimmen bis zum Ende noch ändern.'
      : v.votes.length === 2 ? `${ids.length} Vorschläge · deine 2 Stimmen sind gewählt, aber noch nicht abgeschickt`
        : `${ids.length} Vorschläge · noch ${plural(2 - v.votes.length, 'Stimme', 'Stimmen')} von dir offen`;
    return `
      <section class="card" aria-labelledby="h-vote">
        <div class="card-head">
          <div><p class="h2">Abstimmung · bis ${deadlineText(c.vote.deadline)}</p><h2 class="card-title" id="h-vote">${esc(c.vote.title)}</h2></div>
        </div>
        <div class="cover-strip">${ids.map((id) => cover(id)).join('')}${!v.proposal ? `<span class="is-empty" title="Dein Vorschlag fehlt noch">${icon('plus')}</span>` : ''}</div>
        <p class="sub" style="margin:var(--s3) 0 var(--s4)">${status}</p>
        <a class="btn ${v.submitted ? 'btn-secondary' : 'btn-primary'} btn-block" href="#/club/${c.id}/abstimmung">${v.submitted ? 'Ergebnis ansehen' : 'Zur Abstimmung'}</a>
      </section>`;
  }

  function talkTeaser(c) {
    const page = myPage();
    const posts = LM.allPosts();
    const visible = posts.filter((p) => p.page <= page);
    const hidden = posts.length - visible.length;
    const last = visible.slice(-2);
    return `
      <section class="card" aria-labelledby="h-talk">
        <div class="card-head">
          <div><p class="h2">Diskussion</p><h2 class="card-title" id="h-talk">${plural(visible.length, 'Kommentar', 'Kommentare')} bis ${LM.posLabel(page)}</h2></div>
        </div>
        <ol class="feed">${last.map((q) => {
          const m = PEOPLE[q.who];
          return `<li class="entry is-post${q.mine ? ' is-mine' : ''}">${LM.dot('post')}<p class="entry-meta">${avatar(m)}<strong>${q.mine ? 'Du' : esc(m.name)}</strong><span class="page-tag">${LM.posLabel(q.page)}</span>${LM.relDay(q.date)}</p><p class="entry-text">${esc(q.text)}</p></li>`;
        }).join('')}
        ${hidden ? `<li class="locked">${icon('lock')}<p>${plural(hidden, 'weiterer Kommentar wartet', 'weitere Kommentare warten')} hinter deiner Stelle.</p></li>` : ''}</ol>
        <a class="btn btn-secondary btn-block" style="margin-top:var(--s4)" href="#/club/${c.id}/diskussion">${icon('chat')}Zur Diskussion</a>
      </section>`;
  }

  A.screens.club = (id) => {
    const s = S();
    const c = CLUBS[id];
    if (!c) return '<p class="empty">Diesen Club gibt es nicht.</p>';
    if (id === 'fantasy' && !s.joined.fantasy) { setTimeout(() => location.replace('#/einladung/fantasy')); return ''; }
    const members = id === 'fantasy' ? ['lea', 'vivi', 'kiki', 'ole'] : c.members;
    const book = BOOKS[c.book];
    const isSH = c.book === 'secret-history';
    const fantasyPages = { vivi: 498, kiki: 310, ole: 122 };

    const nowCard = isSH ? `
      <section class="card reading-card" aria-labelledby="h-now">
        <h2 class="h2" id="h-now">Ihr lest gerade</h2>
        <a class="reading-book" href="${bookHref(c.book)}" style="margin-top:var(--s4)">${cover(c.book, 'bcover-md')}<div><p class="book-row-title">${esc(book.title)}</p><p class="book-row-meta">${esc(book.author)} · seit ${LM.fmtDate(c.since)}</p></div></a>
        ${ptrack()}
        <div class="btn-row"><a class="btn btn-secondary" href="${bookHref(c.book)}">${icon('books')}Zum Buch</a></div>
      </section>` : `
      <section class="card reading-card" aria-labelledby="h-now">
        <h2 class="h2" id="h-now">Ihr lest gerade</h2>
        <a class="reading-book" href="${bookHref(c.book)}" style="margin-top:var(--s4)">${cover(c.book, 'bcover-md')}<div><p class="book-row-title">${esc(book.title)}</p><p class="book-row-meta">${esc(book.author)} · ${book.pages} Seiten</p></div></a>
        <div class="friend-reads">${['vivi', 'kiki', 'ole'].map((m) => `<a class="friend-read" href="${personHref(m)}">${avatar(PEOPLE[m])}<p><strong>${esc(PEOPLE[m].name)}</strong></p><span class="member-state${fantasyPages[m] >= book.pages ? ' is-done' : ''}">${fantasyPages[m] >= book.pages ? '✓ Durch' : `S. ${fantasyPages[m]}`}</span></a>`).join('')}</div>
        <p class="sub" style="margin-top:var(--s3)">Du hast noch nicht angefangen. Leg es dir auf den Stapel, dann erinnert dich Lesemaus nicht, sondern es liegt einfach bereit.</p>
        <div class="btn-row" style="margin-top:var(--s4)">${stackBtn(c.book)}</div>
      </section>`;

    return `
    <div class="screen">
      <header class="screen-head">
        <p class="eyebrow"><a href="#/clubs">Leseclub</a></p>
        <h1 class="screen-title" data-page-title>${esc(c.name)}</h1>
        <p class="screen-sub">${esc(c.tagline)}</p>
        <div class="club-hero-actions">
          <div class="avatars">${members.map((m) => avatar(PEOPLE[m])).join('')}<span class="avatars-label">${members.length} von 7 Plätzen</span></div>
          <button class="btn btn-tonal btn-sm" type="button" data-act="invite" data-club="${c.id}">${icon('user-plus', 'ic-sm')}Einladen</button>
        </div>
      </header>
      <div class="cols">
        <div class="col-main">
          ${nowCard}
          ${c.vote ? voteTeaser(c) : ''}
          ${meetingCard(c)}
          ${isSH ? talkTeaser(c) : ''}
        </div>
        <aside class="col-side">
          <section class="card" aria-labelledby="h-members">
            <h2 class="h2" id="h-members">Mitglieder</h2>
            <div class="friend-reads" style="margin-top:var(--s3)">
              ${members.map((m) => {
                const p = PEOPLE[m];
                return `<a class="friend-read" href="${personHref(m)}">${avatar(p)}<p><strong>${esc(p.name)}</strong>${p.me ? ' (du)' : ''}</p>${p.match ? `<span class="match" style="font-size:var(--fs-sm)">${p.match} %</span>` : '<span></span>'}</a>`;
              }).join('')}
            </div>
            <p class="hint" style="margin-top:var(--s3)">Prozent = Geschmacks-Match mit dir</p>
          </section>
          <section class="card" aria-labelledby="h-past">
            <h2 class="h2" id="h-past">Bisher zusammen gelesen</h2>
            <div class="cover-strip" style="margin-top:var(--s4)">${c.past.map((b) => `<a href="${bookHref(b)}" title="${esc(BOOKS[b].title)}">${cover(b)}</a>`).join('')}</div>
          </section>
        </aside>
      </div>
    </div>`;
  };
})();
