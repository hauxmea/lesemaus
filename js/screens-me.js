/* ==========================================================================
   Lesemaus · Prototyp · Bibliothek, Profil, Import, Einladung
   ========================================================================== */
(() => {
  'use strict';
  const A = window.App;
  const { D, LM, BOOKS, PEOPLE, CLUBS, S, $, esc, num, plural, avatar, icon, cover, stars, bookHref, myReads, goalCard } = A;
  const SH = BOOKS['secret-history'];

  /* ------------------------------------------------------------------
     Bibliothek: drei Regale
     ------------------------------------------------------------------ */
  A.screens.bibliothek = (q) => {
    const s = S();
    const reads = myReads();
    const shelf = q.get('regal') || 'lesen';
    const done = LM.isDone();
    const tabs = [['lesen', 'Lese ich', done ? 0 : 1], ['stapel', 'Stapel', s.stack.length], ['gelesen', 'Gelesen', reads.length]];
    const item = (id, meta) => `<a class="shelf-item" href="${bookHref(id)}">${cover(id)}<span class="shelf-title">${esc(BOOKS[id].title)}</span><span class="shelf-meta">${meta}</span></a>`;

    let body;
    if (shelf === 'stapel') {
      body = s.stack.length
        ? `<div class="shelf">${s.stack.map((id) => item(id, `${esc(BOOKS[id].author)}`)).join('')}</div>`
        : `<div class="empty-state">${icon('stack')}<p>Dein Stapel ist leer.</p><a class="btn btn-secondary btn-sm" href="#/entdecken">Entdecken</a></div>`;
    } else if (shelf === 'gelesen') {
      body = `<div class="shelf">${reads.map((r) => item(r.book, r.rating ? stars(r.rating) : 'ohne Sterne')).join('')}</div>`;
    } else {
      body = done
        ? `<div class="empty-state">${icon('books')}<p>Gerade liest du nichts.</p><a class="btn btn-primary btn-sm" href="#/entdecken/lust">${icon('sparkle', 'ic-sm')}Was lese ich als Nächstes?</a></div>`
        : `<a class="card card-link reading-card" href="${bookHref('secret-history')}">
            <div class="reading-book">${cover('secret-history', 'bcover-md')}<div><p class="book-row-title">${esc(SH.title)}</p><p class="book-row-meta">${esc(SH.author)} · mit den Performative Classics Yappers</p></div></div>
            <p class="reading-value"><strong>${LM.posLabel(s.page)}</strong><span>${LM.kindle() ? 'auf dem Kindle' : `von ${SH.pages}`}</span></p>
            ${A.ptrack()}
          </a>`;
    }

    return `
    <div class="screen">
      <header class="screen-head">
        <h1 class="screen-title" data-page-title>Bibliothek</h1>
        <p class="screen-sub">${plural(reads.length, 'Buch', 'Bücher')} dieses Jahr gelesen, ${plural(s.stack.length, 'Buch wartet', 'Bücher warten')} auf dem Stapel.</p>
      </header>
      <div class="cols">
        <div class="col-main">
          <nav class="seg-links" aria-label="Regale">${tabs.map(([k, l, n]) => `<a href="#/bibliothek?regal=${k}" ${k === shelf ? 'aria-current="page"' : ''}>${l} <small>${n}</small></a>`).join('')}</nav>
          ${body}
          ${goalCard(A.goalHint())}
        </div>
        <aside class="col-side">
          ${s.imported ? '' : `
          <section class="card import-card">
            <span class="act-ic">${icon('upload')}</span>
            <div><p class="act-title">Bücher von Goodreads mitnehmen</p><p class="act-sub">Stapel, Gelesenes und Sterne in einem Schritt.</p></div>
            <div class="btn-row"><a class="btn btn-secondary btn-sm" href="#/import">Importieren</a></div>
          </section>`}
        </aside>
      </div>
    </div>`;
  };

  /* ------------------------------------------------------------------
     Goodreads-Import (simuliert): im Onboarding und einzeln
     ------------------------------------------------------------------ */
  let importing = false;
  function importBlock() {
    if (S().imported) {
      return `
        <div class="import-result" role="status">
          <div><strong>142</strong><span>Bücher</span></div>
          <div><strong>38</strong><span>gelesen</span></div>
          <div><strong>97</strong><span>auf dem Stapel</span></div>
        </div>
        <p class="sub">Deine Sterne sind übernommen. Halbe Sterne kannst du jederzeit nachtragen.</p>`;
    }
    if (importing) {
      return `
        <div class="file-chip">${icon('note')}<p>goodreads_library_export.csv</p></div>
        <div class="meter" role="progressbar" aria-label="Import läuft"><span class="meter-fill" id="import-fill" style="width:0%"></span></div>
        <p class="sub" aria-live="polite">Bücher werden übernommen …</p>`;
    }
    return `
      <ol class="howto">
        <li>In Goodreads: Meine Bücher → Import und Export</li>
        <li>„Export Library“ tippen und die Datei speichern</li>
        <li>Hier die Datei wählen. Fertig.</li>
      </ol>
      <button class="btn btn-primary btn-block" type="button" data-act="import">${icon('upload')}Goodreads-Datei wählen</button>`;
  }
  A.actions.import = () => {
    importing = true;
    A.draw();
    requestAnimationFrame(() => { const f = $('#import-fill'); if (f) { f.style.transition = 'width 1.6s ease-in-out'; f.style.width = '100%'; } });
    setTimeout(() => { importing = false; S().imported = true; LM.save(); }, 1800);
  };

  A.screens.import = () => `
    <div class="screen" style="max-width:560px">
      <header class="screen-head">
        <p class="eyebrow"><a href="#/bibliothek">Bibliothek</a></p>
        <h1 class="screen-title" data-page-title>Goodreads-Import</h1>
        <p class="screen-sub">Nimm deine Bücher mit. Bei Goodreads bleibt nichts zurück, was wir brauchen.</p>
      </header>
      <section class="card" style="display:grid;gap:var(--s4)">${importBlock()}
        ${S().imported ? '<a class="btn btn-secondary" href="#/bibliothek">Zur Bibliothek</a>' : ''}</section>
    </div>`;

  /* ------------------------------------------------------------------
     Einladung annehmen: Einladung → Bücher mitnehmen → Willkommen
     (Gegenmittel zum Netzwerkeffekt: Link + Import, Folie „Risiken“)
     ------------------------------------------------------------------ */
  let step = 1;
  A.enterOnboarding = (p, prev) => {
    if (prev?.name !== 'onboarding') { step = S().joined.fantasy ? 3 : 1; importing = false; }
  };

  A.screens.onboarding = () => {
    const c = CLUBS.fantasy;
    const host = PEOPLE[c.invitedBy];
    const mp = LM.meetingParts(c.meeting.date);
    const dots = `<div class="onb-steps" aria-label="Schritt ${step} von 3">${[1, 2, 3].map((i) => `<i class="${i <= step ? 'is-on' : ''}"></i>`).join('')}</div>`;
    const top = `<div class="onb-top"><p class="onb-logo"><span aria-hidden="true">☾</span>Lesemaus</p>${dots}</div>`;

    if (step === 1) {
      return `
      <div class="onb">
        ${top}
        <div class="onb-hero">
          ${avatar(host)}
          <p class="sub">${esc(host.name)} lädt dich ein</p>
          <h1 class="onb-title" data-page-title>Lies mit bei „${esc(c.name)}“</h1>
        </div>
        <section class="card club-card" style="--c:${c.color}">
          <p class="sub">${esc(c.tagline)}</p>
          <div class="avatars">${c.members.map((m) => avatar(PEOPLE[m])).join('')}<span class="avatars-label">${c.members.length} Mitglieder, noch ${7 - c.members.length} Plätze frei</span></div>
          <div class="club-now">${cover(c.book, 'bcover-sm')}<p>Lest gerade<strong>${esc(BOOKS[c.book].title)}</strong></p></div>
          <div class="club-flags"><span class="pill">${icon('cal')}${esc(mp.dow)}, ${esc(mp.time)} · online</span></div>
        </section>
        <ul class="onb-promise">
          <li>${icon('check')}Nur Mitglieder sehen, was und wie weit du liest</li>
          <li>${icon('check')}Keine Werbung, kein Amazon</li>
          <li>${icon('check')}Kein Spoiler: Kommentare öffnen sich an deiner Stelle</li>
        </ul>
        <div class="onb-foot">
          <button class="btn btn-primary" type="button" data-act="onb-step" data-id="2">Einladung annehmen</button>
          <a class="btn btn-quiet" href="#/heute">Nicht jetzt</a>
        </div>
      </div>`;
    }
    if (step === 2) {
      return `
      <div class="onb">
        ${top}
        <div class="onb-hero">
          <span class="onb-icon">${icon('upload')}</span>
          <h1 class="onb-title" data-page-title>Bring deine Bücher mit</h1>
          <p class="sub">Dann sehen ${esc(host.name)} und die anderen sofort, was ihr gemeinsam habt.</p>
        </div>
        <section class="card" style="display:grid;gap:var(--s4)">${importBlock()}</section>
        <div class="onb-foot">
          ${S().imported ? '<button class="btn btn-primary" type="button" data-act="onb-step" data-id="3">Weiter</button>' : `<button class="btn btn-quiet" type="button" data-act="onb-step" data-id="3" ${importing ? 'disabled' : ''}>Überspringen</button>`}
        </div>
      </div>`;
    }
    return `
      <div class="onb">
        ${top}
        <div class="onb-hero">
          <span class="celebrate" aria-hidden="true">☾</span>
          <h1 class="onb-title" data-page-title>Willkommen bei „${esc(c.name)}“!</h1>
          <p class="sub">Du bist Mitglied. Nächstes Treffen: ${esc(mp.when)}, online.</p>
        </div>
        <section class="card">
          <div class="friend-reads">${c.members.map((m) => `<div class="friend-read">${avatar(PEOPLE[m])}<p><strong>${esc(PEOPLE[m].name)}</strong></p><span class="match" style="font-size:var(--fs-sm)">${PEOPLE[m].match} % Match</span></div>`).join('')}</div>
        </section>
        <div class="onb-foot">
          <button class="btn btn-primary" type="button" data-act="onb-done">Zum Club</button>
        </div>
      </div>`;
  };
  // Der Ablauf ersetzt sich selbst im Verlauf, damit Zurück nicht wieder bei der Einladung landet
  A.actions['onb-done'] = () => location.replace('#/club/fantasy');
  A.actions['onb-step'] = (el) => {
    step = +el.dataset.id;
    if (step === 3 && !S().joined.fantasy) { S().joined.fantasy = true; LM.save(); }
    A.draw();
    window.scrollTo(0, 0);
  };

  /* ------------------------------------------------------------------
     Profil: Rückblick, Zahlen, Einstellungen, Testleitung
     ------------------------------------------------------------------ */
  A.screens.profil = () => {
    const s = S();
    const reads = myReads();
    const pages = reads.reduce((a, r) => a + BOOKS[r.book].pages, 0);
    const moods = {};
    reads.forEach((r) => r.moods.forEach((m) => { moods[m] = (moods[m] || 0) + 1; }));
    const top = Object.entries(moods).sort((a, b) => b[1] - a[1])[0]?.[0] || 'düster';
    const comments = s.notes.filter((n) => n.visibility === 'club').length + (s.entry?.comment ? 1 : 0);
    const clubs = ['pcy', ...(s.joined.fantasy ? ['fantasy'] : [])];
    const year = new Date().getFullYear();

    return `
    <div class="screen">
      <header class="profile-head">
        ${avatar(PEOPLE.lea)}
        <h1 class="screen-title" data-page-title>Bingus</h1>
        <p class="sub">Liest meist abends · seit 2024 bei Lesemaus</p>
      </header>
      ${goalCard(A.goalHint())}
      <div class="cols">
        <div class="col-main">
          <section class="card wrapped-card" aria-labelledby="h-wrapped">
            <p class="h2" style="color:rgba(255,255,255,.75)">Rückblick</p>
            <h2 class="wrapped-title" id="h-wrapped">Dein Lesejahr ${year}</h2>
            <div class="wrapped-facts"><span>${plural(reads.length, 'Buch', 'Bücher')}</span><span>${num(pages)} Seiten</span><span>am häufigsten: ${esc(top)}</span></div>
            <button class="btn btn-primary" type="button" data-act="stories" id="stories-open">${icon('play')}Rückblick ansehen</button>
          </section>
          <div class="stat-grid">
            <div class="stat"><strong>${reads.length}</strong><span>Bücher ${year}</span></div>
            <div class="stat"><strong>${num(pages)}</strong><span>Seiten</span></div>
            <div class="stat"><strong>4</strong><span>Clubtreffen</span></div>
            <div class="stat"><strong>${comments}</strong><span>Kommentare</span></div>
          </div>
          <section class="card" aria-labelledby="h-myclubs">
            <h2 class="h2" id="h-myclubs">Deine Clubs</h2>
            <div class="rows" style="margin-top:var(--s2)">${clubs.map((id) => `<a class="row" href="#/club/${id}">${icon('users')}<span>${esc(CLUBS[id].name)}<span class="row-sub">${esc(CLUBS[id].tagline)}</span></span>${icon('chevron')}</a>`).join('')}</div>
          </section>
          <section class="card" aria-labelledby="h-settings">
            <h2 class="h2" id="h-settings">Einstellungen</h2>
            <div class="rows" style="margin-top:var(--s2)">
              <button class="row" type="button" data-todo>${icon('sliders')}<span>Jahresziel<span class="row-sub">${D.GOAL.booksTarget} Bücher · ${num(D.GOAL.pagesTarget)} Seiten</span></span>${icon('chevron')}</button>
              <button class="row" type="button" data-todo>${icon('clock')}<span>Lese-Streak<span class="row-sub">Aus. Nur auf Wunsch, nie als Druck.</span></span>${icon('chevron')}</button>
              <button class="row" type="button" data-todo="Hier lassen sich eigene Vibes umbenennen, zusammenführen oder einer anderen Familie zuordnen (im Prototyp nicht ausgearbeitet).">${icon('sparkle')}<span>Deine Vibes<span class="row-sub">${s.myVibes.length} eigene in ${Object.keys(D.FAMILIES).length} Familien · umbenennen, zusammenführen</span></span>${icon('chevron')}</button>
              <a class="row" href="#/import">${icon('upload')}<span>Goodreads-Import<span class="row-sub">${s.imported ? '142 Bücher übernommen' : 'Noch nicht importiert'}</span></span>${icon('chevron')}</a>
              <button class="row" type="button" data-todo>${icon('lock')}<span>Sichtbarkeit<span class="row-sub">Nur deine Clubs sehen, was du liest</span></span>${icon('chevron')}</button>
            </div>
          </section>
        </div>
        <aside class="col-side">
          <section class="card testlead" aria-labelledby="h-test">
            <h2 class="h2" id="h-test">Für die Testleitung</h2>
            <p class="sub" style="margin:var(--s2) 0 var(--s4)">Setzt alle Eingaben zurück, damit die nächste Person beim selben Stand startet.</p>
            <div class="btn-row">
              <button class="btn btn-secondary btn-sm" type="button" data-act="reset">${icon('refresh', 'ic-sm')}Prototyp zurücksetzen</button>
              <a class="btn btn-quiet btn-sm" href="#/einladung/fantasy">Einladung öffnen</a>
            </div>
          </section>
        </aside>
      </div>
    </div>`;
  };
  A.actions.reset = () => {
    if (!confirm('Alle Eingaben im Prototyp zurücksetzen?')) return;
    A.resetAll();
    location.hash = '#/heute';
    LM.toast('Prototyp zurückgesetzt');
  };
})();
