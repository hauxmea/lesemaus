/* ==========================================================================
   Lesemaus · Prototyp · Heute, Leseclubs, Club
   ========================================================================== */
(() => {
  'use strict';
  const A = window.App;
  const { D, LM, BOOKS, PEOPLE, CLUBS, S, esc, dec, plural, avatar, icon, cover, stars, bookHref, personHref, myPage, stackBtn, goalCard, ptrack, deadlineText, daysUntil } = A;
  const SH = BOOKS['secret-history'];

  const rsvpText = { yes: 'Du bist dabei', maybe: 'Du bist noch unsicher', no: 'Du hast abgesagt' };
  const others = (m) => !m.me;

  /* ------------------------------------------------------------------
     Heute: zuerst das eigene Buch, dann Club und Menschen
     (Folie IA: „Startseite zeigt zuerst Freunde und Club, keine fremden Trends“)
     ------------------------------------------------------------------ */
  A.screens.heute = () => {
    const s = S();
    const done = LM.isDone();
    const page = myPage();
    const h = new Date().getHours();
    const greet = h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';
    const today = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
    const club = CLUBS.pcy;
    const mp = LM.meetingParts(club.meeting.date);
    const v = s.vote;
    const posts = LM.allPosts().filter((p) => !p.mine);
    const open = posts.filter((p) => p.page <= page).length;
    const locked = posts.length - open;

    const ahead = D.SH_MEMBERS.filter(others).filter((m) => m.page > page && m.page < SH.pages)
      .map((m) => `${PEOPLE[m.id].name} ist ${LM.kindle() ? `${LM.pct(m.page) - LM.pct(page)} %` : plural(m.page - page, 'Seite', 'Seiten')} vor dir`);
    const through = D.SH_MEMBERS.filter(others).filter((m) => m.page >= SH.pages).map((m) => `${PEOPLE[m.id].name} ist durch`);
    const where = [...through, ...ahead].join(' · ');

    const voteSub = v.submitted ? `Du hast abgestimmt · Ergebnis am ${deadlineText(club.vote.deadline)}`
      : !v.proposal && !v.votes.length ? 'Schlag ein Buch vor und vergib deine 2 Stimmen'
        : v.votes.length === 2 ? 'Stimmen gewählt, aber noch nicht abgeschickt'
          : `Noch ${plural(2 - v.votes.length, 'Stimme', 'Stimmen')} offen · bis ${deadlineText(club.vote.deadline)}`;
    const voteDays = daysUntil(club.vote.deadline);

    const rec = D.RECS[0];
    const recP = PEOPLE[rec.from];

    const reading = done ? `
      <section class="card reading-card" aria-labelledby="h-reading">
        <h2 class="h2" id="h-reading">Zuletzt beendet</h2>
        <a class="reading-book" href="${bookHref('secret-history')}" style="margin-top:var(--s4)">${cover('secret-history', 'bcover-md')}
          <div><p class="book-row-title">${esc(SH.title)}</p><p class="book-row-meta">${esc(SH.author)}</p>
          <div class="book-row-extra">${s.entry.rating ? stars(s.entry.rating) : ''}<span class="pill pill-done">${icon('check')}Gelesen am ${LM.fmtDate(s.entry.finishedAt)}</span></div></div></a>
        <div class="btn-row"><a class="btn btn-primary" href="#/entdecken/lust">${icon('sparkle')}Was lese ich als Nächstes?</a></div>
      </section>` : `
      <section class="card reading-card" aria-labelledby="h-reading">
        <h2 class="h2" id="h-reading">Gerade am Lesen</h2>
        <a class="reading-book" href="${bookHref('secret-history')}" style="margin-top:var(--s4)">${cover('secret-history', 'bcover-md')}
          <div><p class="book-row-title">${esc(SH.title)}</p><p class="book-row-meta">${esc(SH.author)} · mit den Performative Classics Yappers</p></div></a>
        <p class="reading-value"><strong id="today-pos">${LM.posLabel(page)}</strong><span>${LM.kindle() ? 'gelesen auf dem Kindle' : `von ${SH.pages}`} · zuletzt ${LM.relDay(s.updatedAt)}</span></p>
        ${ptrack()}
        <p class="sub" style="margin-top:var(--s3)">${esc(where)}</p>
        <div class="btn-row">
          <button class="btn btn-primary" type="button" data-action="progress">${icon('pen')}Lesestand eintragen</button>
          <button class="btn btn-secondary" type="button" data-action="note">${icon('note')}Notiz</button>
        </div>
      </section>`;

    const invite = !s.joined.fantasy ? `
      <section class="card invite-card" aria-label="Einladung">
        ${avatar(PEOPLE.vivi)}
        <div><p class="act-title">Mei Mei lädt dich zu „Fantasy-Freitag“ ein</p><p class="act-sub">Romantasy und Drachen, freitags online · 3 Mitglieder</p></div>
        <div class="btn-row"><a class="btn btn-tonal btn-sm" href="#/einladung/fantasy">Einladung ansehen${icon('chevron', 'ic-sm')}</a></div>
      </section>` : '';

    return `
    <div class="screen">
      <header class="screen-head">
        <p class="eyebrow">${esc(today)}</p>
        <h1 class="screen-title" data-page-title>${greet}, Bingus</h1>
      </header>
      <div class="cols">
        <div class="col-main">
          ${reading}
          ${goalCard(A.goalHint())}
          <section class="card" aria-labelledby="h-club">
            <div class="card-head">
              <div><p class="h2">Aus deinem Club</p><h2 class="card-title" id="h-club">Performative Classics Yappers</h2></div>
              <a class="btn btn-tonal btn-sm" href="#/club/pcy">Zum Club${icon('chevron', 'ic-sm')}</a>
            </div>
            <div class="activity">
              <a class="act" href="#/club/pcy/abstimmung">
                <span class="act-ic">${icon('vote')}</span>
                <span><span class="act-title">Abstimmung: ${esc(club.vote.title)}</span><span class="act-sub" style="display:block">${voteSub}</span></span>
                ${v.submitted ? icon('chevron') : `<span class="act-badge">${voteDays > 0 ? `${voteDays} T` : 'heute'}</span>`}
              </a>
              <a class="act" href="#/club/pcy">
                <span class="act-ic">${icon('cal')}</span>
                <span><span class="act-title">Treffen zum Buch</span><span class="act-sub" style="display:block">${esc(mp.when)} · ${rsvpText[s.rsvp] || 'Noch nicht zugesagt'}</span></span>
                ${icon('chevron')}
              </a>
              <a class="act" href="#/club/pcy/diskussion">
                <span class="act-ic is-social">${icon('chat')}</span>
                <span><span class="act-title">${plural(open, 'Kommentar', 'Kommentare')} bis zu deiner Stelle</span><span class="act-sub" style="display:block">${locked ? `${plural(locked, 'weiterer wartet', 'weitere warten')} weiter hinten auf dich` : 'Alle Kommentare sind offen'}</span></span>
                ${icon('chevron')}
              </a>
              <a class="act" href="${personHref('mia')}">
                ${avatar(PEOPLE.mia)}
                <span><span class="act-title">Floppa hat The Secret History beendet</span><span class="act-sub" style="display:block">vor 3 Tagen · ${stars(4.5)}</span></span>
                ${icon('chevron')}
              </a>
            </div>
          </section>
          ${invite}
        </div>
        <aside class="col-side">
          <section class="card card-social rec" aria-labelledby="h-rec">
            <h2 class="h2" id="h-rec">${icon('sparkle')}Für dich aus dem Kreis</h2>
            <p class="rec-from">${avatar(recP)}<span><strong>${esc(recP.name)}</strong> empfiehlt dir · <span class="match">${recP.match} % Match</span></span></p>
            <a class="rec-body" href="${bookHref(rec.book)}">${cover(rec.book, 'bcover-md')}<div><p class="book-row-title">${esc(BOOKS[rec.book].title)}</p><p class="book-row-meta">${esc(BOOKS[rec.book].author)}</p><p class="rec-why">„${esc(rec.why)}“</p></div></a>
            <div class="btn-row">${stackBtn(rec.book)}<a class="link-more" href="#/entdecken">Mehr Tipps${icon('chevron', 'ic-sm')}</a></div>
          </section>
        </aside>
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
