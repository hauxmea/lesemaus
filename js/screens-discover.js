/* ==========================================================================
   Lesemaus · Prototyp · Entdecken, Worauf hast du Lust?, Buch, Person
   ========================================================================== */
(() => {
  'use strict';
  const A = window.App;
  const { D, LM, BOOKS, PEOPLE, CLUBS, S, $, esc, dec, plural, avatar, moodRgb, icon, cover, stars, moodTags, bookHref, personHref, status, statusPill, stackBtn } = A;

  // Der „Kreis“: alle aus den Clubs, in denen man Mitglied ist
  const circle = () => ['mia', 'vivi', 'jonas', ...(S().joined.fantasy ? ['kiki', 'ole'] : [])].map((id) => PEOPLE[id]);

  // Was Menschen aus dem Kreis zu einem Buch sagen
  function circleOn(id) {
    const out = [];
    circle().forEach((p) => {
      const r = (p.read || []).find(([b]) => b === id);
      if (r) out.push({ p, rating: r[1], days: r[2] });
      else if (p.reading?.book === id) out.push({ p, page: p.reading.page });
    });
    return out;
  }
  const recFor = (id) => D.RECS.find((r) => r.book === id);

  function recCard(rec, inDetail = false) {
    const p = PEOPLE[rec.from];
    const b = BOOKS[rec.book];
    if (inDetail) {
      return `
      <article class="card card-social rec">
        ${A.recommendationSource(p)}
        <p class="rec-why" style="margin:0">„${esc(rec.why)}“</p>
      </article>`;
    }
    return `
      <article class="card card-social rec">
        ${A.recommendationSource(p)}
        <a class="rec-body" href="${bookHref(rec.book)}">${cover(rec.book, 'bcover-md')}<div><p class="book-row-title">${esc(b.title)}</p><p class="book-row-meta">${esc(b.author)} · ${b.pages} Seiten</p><p class="rec-why">„${esc(rec.why)}“</p></div></a>
        <div class="btn-row">${stackBtn(rec.book) || statusPill(rec.book)}</div>
      </article>`;
  }

  /* ------------------------------------------------------------------
     Entdecken: Menschen statt Algorithmus
     ------------------------------------------------------------------ */
  let discQuery = '';
  function searchResults() {
    const q = discQuery.trim().toLowerCase();
    if (!q) return '';
    const ids = Object.keys(BOOKS).filter((id) => `${BOOKS[id].title} ${BOOKS[id].author}`.toLowerCase().includes(q));
    return ids.length
      ? `<div class="list">${ids.map((id) => `<a class="book-row" href="${bookHref(id)}">${cover(id, 'bcover-sm')}<div><p class="book-row-title">${esc(BOOKS[id].title)}</p><p class="book-row-meta">${esc(BOOKS[id].author)} · ${BOOKS[id].year}</p>${statusPill(id) ? `<div class="book-row-extra">${statusPill(id)}</div>` : ''}</div>${icon('chevron')}</a>`).join('')}</div>`
      : `<div class="empty-state">${icon('search')}<p>Nichts gefunden für „${esc(discQuery)}“.</p><p class="sub">Im Prototyp gibt es rund 25 Bücher. Probier „Tartt“, „Miller“ oder „Fantasy“-Titel.</p></div>`;
  }

  A.screens.entdecken = () => {
    const popular = [];
    circle().forEach((p) => (p.read || []).forEach(([b, r]) => {
      if (r >= 4.5 && !status(b) && !popular.some((x) => x.b === b)) popular.push({ b, p, r });
    }));
    const quick = ['düster', 'atmosphärisch', 'cozy', 'romantisch', 'spannend', 'hoffnungsvoll'];
    return `
    <div class="screen">
      <header class="screen-head">
        <h1 class="screen-title" data-page-title>Entdecken</h1>
        <p class="screen-sub">Tipps von Menschen, die deinen Geschmack kennen. Keine Werbung, keine fremden Trends.</p>
      </header>
      <div class="searchbox">
        ${icon('search')}
        <label class="sr-only" for="disc-search">Bücher suchen</label>
        <input type="text" id="disc-search" placeholder="Titel oder Autor:in" autocomplete="off" enterkeyhint="search" value="${esc(discQuery)}">
      </div>
      <div id="disc-results">${searchResults()}</div>
      <div class="cols" id="disc-main" ${discQuery.trim() ? 'hidden' : ''}>
        <div class="col-main">
          <section class="card lust-card" aria-labelledby="h-lust">
            <div><p class="h2">Aus deinem Stapel</p><h2 class="lust-title" id="h-lust">Worauf hast du Lust?</h2><p class="sub" style="margin-top:var(--s1)">Etwas Kurzes oder etwas Spannendes? Wir suchen auf deinem Stapel und bei deinen Leuten.</p></div>
            <div class="chips">${quick.map((m) => `<a class="chip-link" style="--m:${moodRgb(m)}" href="#/entdecken/lust?m=${encodeURIComponent(m)}">${esc(m)}</a>`).join('')}</div>
            <a class="btn btn-primary" href="#/entdecken/lust">${icon('sparkle')}Nach Stimmung oder Länge suchen</a>
          </section>
          <section class="section" aria-labelledby="h-recs">
            <div class="section-head"><h2 class="h2" id="h-recs">${icon('heart')}Von deinen Leuten für dich</h2></div>
            <div class="recs">${D.RECS.map((r) => recCard(r)).join('')}</div>
          </section>
        </div>
        <aside class="col-side">
          <section class="card" aria-labelledby="h-pop">
            <h2 class="h2" id="h-pop">Lieblinge in deinem Kreis</h2>
            <div class="list" style="margin-top:var(--s3)">${popular.slice(0, 5).map(({ b, p, r }) => `<a class="book-row" href="${bookHref(b)}">${cover(b, 'bcover-sm')}<div><p class="book-row-title" style="font-size:var(--fs-body)">${esc(BOOKS[b].title)}</p><p class="book-row-meta">${esc(p.name)} · ${stars(r)}</p></div>${icon('chevron')}</a>`).join('')}</div>
          </section>
        </aside>
      </div>
    </div>`;
  };
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'disc-search') return;
    discQuery = e.target.value;
    $('#disc-results').innerHTML = searchResults();
    $('#disc-main').hidden = !!discQuery.trim();
  });

  /* ------------------------------------------------------------------
     Worauf hast du Lust? Auswahl in der URL, damit Zurück funktioniert
     ------------------------------------------------------------------ */
  const LENGTHS = [['', 'Egal'], ['kurz', 'Kurz', (p) => p < 320], ['mittel', 'Mittel', (p) => p >= 320 && p <= 450], ['dick', 'Dick', (p) => p > 450]];

  A.screens.lust = (q) => {
    const sel = (q.get('m') || '').split(',').filter(Boolean);
    const len = q.get('l') || '';
    const lenOk = LENGTHS.find(([k]) => k === len)?.[2];
    const hits = (id) => BOOKS[id].moods.filter((m) => sel.includes(m));
    const matching = (books) => books.map((x) => ({ ...x, h: hits(x.id) }))
      .filter((x) => (!sel.length || x.h.length) && (!lenOk || lenOk(BOOKS[x.id].pages)))
      .sort((a, b) => b.h.length - a.h.length);
    const fromStack = matching(S().stack.map((id) => ({ id })));

    const seen = new Set(S().stack);
    const fromCircle = [];
    D.RECS.forEach((r) => { if (!seen.has(r.book) && !status(r.book)) { seen.add(r.book); fromCircle.push({ id: r.book, who: PEOPLE[r.from], why: 'empfiehlt es dir' }); } });
    circle().forEach((p) => (p.read || []).forEach(([b, r]) => {
      if (r >= 4 && !seen.has(b) && !status(b)) { seen.add(b); fromCircle.push({ id: b, who: p, why: `gab ${dec(r)} Sterne` }); }
    }));
    const results2 = matching(fromCircle);

    const row = (x, extra) => `
      <div class="book-row">
        <a href="${bookHref(x.id)}" aria-hidden="true" tabindex="-1">${cover(x.id, 'bcover-sm')}</a>
        <div>
          <a class="book-row-title" href="${bookHref(x.id)}">${esc(BOOKS[x.id].title)}</a>
          <p class="book-row-meta">${esc(BOOKS[x.id].author)} · ${BOOKS[x.id].pages} Seiten${extra || ''}</p>
          ${x.h.length ? `<ul class="result-why book-row-extra" aria-label="Passt zu">${x.h.map((m) => `<li style="--m:${moodRgb(m)}">${esc(m)}</li>`).join('')}</ul>` : ''}
        </div>
        ${stackBtn(x.id, 'icon-btn stack-btn') ? `<button type="button" class="icon-btn stack-btn" data-act="stack" data-id="${x.id}" id="lstack-${x.id}" aria-pressed="${status(x.id) === 'stack'}" aria-label="${status(x.id) === 'stack' ? 'Vom Stapel nehmen' : 'Auf meinen Stapel'}">${icon(status(x.id) === 'stack' ? 'check' : 'plus')}</button>` : '<span></span>'}
      </div>`;

    const results = !sel.length && !lenOk
      ? `<div class="empty-state">${icon('sparkle')}<p>Wähl eine Stimmung oder eine Buchlänge.</p></div>`
      : `
        <section class="section" aria-labelledby="h-l1">
          <h2 class="h2" id="h-l1">${icon('stack')}Aus deinem Stapel · ${fromStack.length}</h2>
          ${fromStack.length ? `<div class="list">${fromStack.map((x) => row(x)).join('')}</div>` : '<p class="empty">Nichts auf deinem Stapel passt dazu. Schau unten bei deinen Leuten.</p>'}
        </section>
        <section class="section" aria-labelledby="h-l2">
          <h2 class="h2" id="h-l2">${icon('heart')}Von deinen Leuten · ${results2.length}</h2>
          ${results2.length ? `<div class="list">${results2.map((x) => row(x, ` · <span class="match">${esc(x.who.name)} ${x.why}</span>`)).join('')}</div>` : '<p class="empty">Kein passendes Buch aus deinem Kreis. Probier eine andere Länge oder Stimmung.</p>'}
        </section>`;

    return `
    <div class="screen">
      <header class="screen-head">
        <p class="eyebrow"><a href="#/entdecken">Entdecken</a></p>
        <h1 class="screen-title" data-page-title>Worauf hast du Lust?</h1>
        <p class="screen-sub">Stimmung und Buchlänge kannst du einzeln wählen oder kombinieren.</p>
      </header>
      <section class="card" aria-label="Auswahl">
        <div class="chips" role="group" aria-label="Stimmungen">${D.MOODS.map((m, i) => `<button type="button" class="chip" id="lust-m-${i}" data-act="lust-mood" data-id="${esc(m.id)}" style="--m:${m.rgb}" aria-pressed="${sel.includes(m.id)}">${esc(m.id)}</button>`).join('')}</div>
        <p class="chips-label" style="margin:var(--s4) 0 var(--s2)">Länge</p>
        <div class="seg-links" role="group" aria-label="Länge">${LENGTHS.map(([k, l]) => `<a href="#" data-act="lust-len" data-id="${k}" id="lust-l-${k || 'egal'}" ${k === len ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</div>
      </section>
      ${results}
    </div>`;
  };
  function setLust(m, l) {
    const p = new URLSearchParams();
    if (m.length) p.set('m', m.join(','));
    if (l) p.set('l', l);
    const hash = `#/entdecken/lust${p.toString() ? `?${p}` : ''}`;
    history.replaceState(null, '', hash);
    A.current.q = new URLSearchParams(p);
    A.draw();
  }
  A.actions['lust-mood'] = (el) => {
    const q = A.current.q;
    const m = (q.get('m') || '').split(',').filter(Boolean);
    const id = el.dataset.id;
    setLust(m.includes(id) ? m.filter((x) => x !== id) : [...m, id], q.get('l') || '');
  };
  A.actions['lust-len'] = (el) => {
    const q = A.current.q;
    setLust((q.get('m') || '').split(',').filter(Boolean), el.dataset.id);
  };

  /* ------------------------------------------------------------------
     Buch-Detail (für alle Bücher außer dem, das man gerade liest)
     ------------------------------------------------------------------ */
  A.screens.bookdetail = (id) => {
    const b = BOOKS[id];
    if (!b) return '<p class="empty">Dieses Buch gibt es im Prototyp nicht.</p>';
    const rec = recFor(id);
    const known = circleOn(id);
    const mine = A.myReads().find((r) => r.book === id);
    const proposal = CLUBS.pcy.vote.proposals.find((p) => p.book === id);
    const myProp = S().vote.proposal === id;
    const canPropose = !proposal && !myProp && status(id) !== 'read' && id !== CLUBS.pcy.book;

    return `
    <div class="screen">
      <header class="bd-head">
        ${cover(id, 'bcover-lg')}
        <div>
          <h1 class="bd-title" data-page-title>${esc(b.title)}</h1>
          <p class="bd-author">${esc(b.author)}</p>
          <p class="bd-meta">${b.year} · ${esc(b.genre)} · ${b.pages} Seiten</p>
          ${statusPill(id) ? `<div class="book-row-extra">${statusPill(id)}</div>` : ''}
        </div>
      </header>
      <div class="cols">
        <div class="col-main">
          <div class="btn-row">
            ${stackBtn(id, 'btn btn-primary') ? stackBtn(id, `btn ${status(id) === 'stack' ? 'btn-secondary' : 'btn-primary'}`) : ''}
            ${canPropose ? `<button class="btn btn-secondary" type="button" data-act="propose" data-id="${id}">${icon('vote')}Im Club vorschlagen</button>` : ''}
          </div>
          ${mine ? `
          <section class="card memory" style="order:0">
            <h2 class="h2">So war es für dich</h2>
            <div class="memory-rating" style="margin-top:var(--s3)">${mine.rating ? `${stars(mine.rating, 'stars-md')}<span class="memory-score">${dec(mine.rating)}</span><span class="memory-word">${LM.ratingWord(mine.rating)}</span>` : ''}</div>
            ${mine.moods.length ? `<div style="margin-top:var(--s3)">${moodTags(mine.moods)}</div>` : ''}
            <p class="sub" style="margin-top:var(--s3)">Beendet am ${LM.fmtDate(mine.finishedAt)}</p>
          </section>
          <section class="card" aria-labelledby="h-book-notes">
            <div class="card-head"><h2 class="h2" id="h-book-notes">Deine Notizen</h2></div>
            ${mine.notes.length ? `<ol class="feed">${mine.notes.map((n) => `<li class="entry is-note">${LM.dot('note')}<p class="entry-meta"><span class="page-tag">S. ${n.page}</span>Nur für dich</p><p class="entry-text">${esc(n.text)}</p></li>`).join('')}</ol>` : '<p class="empty">Zu diesem Buch hast du noch keine Notizen.</p>'}
          </section>` : ''}
          ${rec ? recCard(rec, true) : ''}
          ${proposal || myProp ? `<a class="card card-link act" href="#/club/pcy/abstimmung" style="margin:0"><span class="act-ic">${icon('vote')}</span><span><span class="act-title">Für die Abstimmung vorgeschlagen</span><span class="act-sub" style="display:block">${myProp ? 'von dir' : `von ${esc(PEOPLE[proposal.by].name)}`} · ${esc(CLUBS.pcy.vote.title)}</span></span>${icon('chevron')}</a>` : ''}
          <section class="section" aria-labelledby="h-about">
            <h2 class="h2" id="h-about">Worum es geht</h2>
            <p class="bd-blurb">${esc(b.blurb)}</p>
            ${moodTags(b.moods)}
          </section>
        </div>
        <aside class="col-side">
          <section class="card" aria-labelledby="h-circle">
            <h2 class="h2" id="h-circle">Aus deinem Kreis</h2>
            ${known.length ? `<div class="friend-reads" style="margin-top:var(--s3)">${known.map((x) => `<a class="friend-read" href="${personHref(x.p.id)}">${avatar(x.p)}<p><strong>${esc(x.p.name)}</strong><br>${x.rating ? `vor ${x.days} Tagen gelesen` : `liest gerade · S. ${x.page}`}</p>${x.rating ? stars(x.rating) : `<span class="pill pill-accent">liest</span>`}</a>`).join('')}</div>` : '<p class="sub" style="margin-top:var(--s2)">Noch niemand aus deinem Kreis hat es gelesen. Du wärst die erste Stimme.</p>'}
          </section>
        </aside>
      </div>
    </div>`;
  };

  /* ------------------------------------------------------------------
     Person mit Geschmacks-Match (wie Spotify Blend)
     ------------------------------------------------------------------ */
  A.screens.person = (id) => {
    const p = PEOPLE[id];
    if (!p || p.me) { setTimeout(() => location.replace('#/profil')); return ''; }
    const recs = D.RECS.filter((r) => r.from === id);
    const clubs = Object.values(CLUBS).filter((c) => (c.id === 'fantasy' ? ['vivi', 'kiki', 'ole'] : c.members).includes(id) && (c.id === 'pcy' || S().joined.fantasy));
    const moods = [...new Set([...Object.keys(p.profile), ...Object.keys(D.ME_PROFILE)])]
      .map((m) => ({ m, me: D.ME_PROFILE[m] || 0, them: p.profile[m] || 0 }))
      .sort((a, b) => (b.me + b.them) - (a.me + a.them)).slice(0, 6);
    const reading = p.reading;
    const readingPos = reading && (reading.book === 'secret-history' ? LM.posLabel(reading.page) : `S. ${reading.page}`);
    const bond = p.bond && BOOKS[p.bond];

    return `
    <div class="screen">
      <header class="person-head">
        ${avatar(p)}
        <div>
          <h1 class="screen-title" data-page-title>${esc(p.name)}</h1>
          <p class="sub">${p.since ? `${esc(p.since)} · ` : ''}${clubs.length ? `mit dir in ${clubs.map((c) => `„${esc(c.name)}“`).join(' und ')}` : 'noch in keinem Club mit dir'}</p>
        </div>
      </header>
      <div class="cols">
        <div class="col-main">
          <section class="card match-card" aria-labelledby="h-match">
            <div class="match-ring" style="--p:${p.match}"><div><strong>${p.match} %</strong><small>Match</small></div></div>
            <div class="match-text">
              <p class="h2">Geschmacks-Match</p>
              <h2 class="card-title" id="h-match">Ihr mögt beide ${p.shared.map(esc).join(' und ')}</h2>
              <p class="sub">Der Wert beschreibt euren ähnlichen Lesegeschmack, nicht die Trefferchance für ein bestimmtes Buch. Im Prototyp ist er ein Beispielwert.</p>
            </div>
            ${bond ? `<a class="bond" href="${bookHref(p.bond)}">${cover(p.bond, 'bcover-sm')}<p>Das Buch, das euch verbindet<strong>${esc(bond.title)}</strong></p></a>` : ''}
          </section>
          <section class="card" aria-labelledby="h-compare">
            <div class="card-head" style="margin-bottom:var(--s3)"><h2 class="h2" id="h-compare">Eure Stimmungen</h2>
              <p class="compare-legend"><span><i style="--c:var(--accent)"></i>Du</span><span><i style="--c:var(--social)"></i>${esc(p.name)}</span></p></div>
            <div class="compare">${moods.map((x) => `
              <div class="compare-row"><span>${esc(x.m)}</span><div class="compare-bars" role="img" aria-label="${esc(x.m)}: du ${Math.round(x.me * 100)} %, ${esc(p.name)} ${Math.round(x.them * 100)} %"><span style="--c:var(--accent);--v:${x.me}"></span><span style="--c:var(--social);--v:${x.them}"></span></div></div>`).join('')}
            </div>
          </section>
          ${recs.length ? `<section class="section" aria-labelledby="h-precs"><h2 class="h2" id="h-precs">${icon('heart')}${esc(p.name)} empfiehlt dir</h2><div class="recs">${recs.map((r) => recCard(r)).join('')}</div></section>` : ''}
        </div>
        <aside class="col-side">
          ${reading ? `<section class="card"><h2 class="h2">Liest gerade</h2><a class="book-row" href="${bookHref(reading.book)}" style="margin-top:var(--s3)">${cover(reading.book, 'bcover-sm')}<div><p class="book-row-title" style="font-size:var(--fs-body)">${esc(BOOKS[reading.book].title)}</p><p class="book-row-meta">bei ${readingPos}</p></div>${icon('chevron')}</a></section>` : ''}
          <section class="card"><h2 class="h2">Zuletzt gelesen</h2>
            <div class="list" style="margin-top:var(--s3)">${[...(p.read || [])].sort((a, b) => a[2] - b[2]).map(([b, r, d]) => `<a class="book-row" href="${bookHref(b)}">${cover(b, 'bcover-sm')}<div><p class="book-row-title" style="font-size:var(--fs-body)">${esc(BOOKS[b].title)}</p><p class="book-row-meta">${stars(r)} · vor ${d} Tagen</p></div>${icon('chevron')}</a>`).join('')}</div>
          </section>
        </aside>
      </div>
    </div>`;
  };
})();
