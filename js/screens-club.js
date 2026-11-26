/* ==========================================================================
   Lesemaus · Prototyp · Abstimmung, Diskussion, Vorschlag- und Einladen-Sheet
   ========================================================================== */
(() => {
  'use strict';
  const A = window.App;
  const { LM, BOOKS, PEOPLE, CLUBS, S, $, esc, plural, avatar, icon, cover, bookHref, personHref, myPage, deadlineText } = A;
  const club = CLUBS.pcy;

  /* ------------------------------------------------------------------
     Abstimmung: alle schlagen ein Buch vor, jede:r hat 2 Stimmen für
     zwei verschiedene Bücher (sonst stimmt jede:r nur für das eigene)
     ------------------------------------------------------------------ */
  function proposals() {
    const v = S().vote;
    return [
      ...club.vote.proposals,
      ...(v.proposal ? [{ by: 'lea', book: v.proposal, why: v.why, mine: true }] : []),
    ];
  }
  function counts() {
    const v = S().vote;
    const c = {};
    proposals().forEach((p) => { c[p.book] = 0; });
    Object.values(club.vote.ballots).flat().forEach((b) => { if (b in c) c[b] += 1; });
    if (v.submitted) v.votes.forEach((b) => { if (b in c) c[b] += 1; });
    return c;
  }

  A.screens.vote = () => {
    const v = S().vote;
    const list = proposals();
    const c = counts();
    const total = Object.values(c).reduce((a, b) => a + b, 0);
    const max = Math.max(...Object.values(c));
    const leaders = Object.keys(c).filter((k) => c[k] === max);
    const left = 2 - v.votes.length;

    const mineBlock = v.proposal ? '' : `
      <div class="propose-empty">
        <p><strong>Dein Vorschlag fehlt noch.</strong><br><span class="sub">Alle anderen haben schon ein Buch vorgeschlagen.</span></p>
        <button class="btn btn-primary btn-sm" type="button" data-act="propose" id="propose-open">${icon('plus', 'ic-sm')}Buch vorschlagen</button>
      </div>`;

    const rows = list.map((p) => {
      const b = BOOKS[p.book];
      const by = PEOPLE[p.by];
      const on = v.votes.includes(p.book);
      const share = total ? Math.round((c[p.book] / total) * 100) : 0;
      const result = v.submitted ? `
        <div class="vote-result" aria-label="${plural(c[p.book], 'Stimme', 'Stimmen')}">
          <p class="vote-result-head"><span><strong>${plural(c[p.book], 'Stimme', 'Stimmen')}</strong>${leaders.length === 1 && leaders[0] === p.book ? ' · vorne' : ''}</span><span>${share} %</span></p>
          <div class="vote-bar"><span style="width:${share}%"></span></div>
        </div>` : '';
      return `
        <article class="proposal${on ? ' is-voted' : ''}${p.mine ? ' is-mine' : ''}">
          <a href="${bookHref(p.book)}" aria-label="${esc(b.title)} ansehen">${cover(p.book, 'bcover-md')}</a>
          <div>
            <h3 class="proposal-title"><a href="${bookHref(p.book)}">${esc(b.title)}</a></h3>
            <p class="book-row-meta">${esc(b.author)} · ${b.pages} Seiten</p>
            <p class="proposal-by">${avatar(by)}${p.mine ? 'Dein Vorschlag' : `von ${esc(by.name)}`}</p>
            ${p.why ? `<p class="proposal-why">„${esc(p.why)}“</p>` : ''}
          </div>
          <div class="proposal-foot">
            ${v.submitted ? result : `<button type="button" class="vote-btn" data-act="vote" data-id="${p.book}" id="vote-${p.book}" aria-pressed="${on}">${icon(on ? 'check' : 'plus', 'ic-sm')}${on ? 'Deine Stimme' : 'Stimme geben'}</button>`}
            ${p.mine && !v.submitted ? `<span class="btn-row"><button class="text-btn text-btn-muted" type="button" data-act="propose">Ändern</button><button class="text-btn text-btn-muted" type="button" data-act="propose-withdraw">Zurückziehen</button></span>` : ''}
          </div>
        </article>`;
    }).join('');

    const dock = v.submitted ? `
      <div class="vote-dock">
        <p>Deine Stimmen sind gezählt<span class="sub" style="display:block">${leaders.length > 1 ? `Gleichstand zwischen ${leaders.map((k) => `„${esc(BOOKS[k].title)}“`).join(' und ')}` : `Vorne: „${esc(BOOKS[leaders[0]].title)}“`} · Ende ${deadlineText(club.vote.deadline)}</span></p>
        <button class="btn btn-secondary btn-sm" type="button" data-act="vote-change">Ändern</button>
      </div>` : `
      <div class="vote-dock">
        <p>${left ? `Noch ${plural(left, 'Stimme', 'Stimmen')}` : 'Beide Stimmen vergeben'}<span class="sub" style="display:block">Ergebnisse siehst du nach dem Abstimmen</span></p>
        <button class="btn btn-primary btn-sm" type="button" data-act="vote-submit" id="vote-submit" ${v.votes.length ? '' : 'aria-disabled="true"'}>Abstimmen</button>
      </div>`;

    return `
    <div class="screen">
      <header class="screen-head">
        <p class="eyebrow"><a href="#/club/pcy">${esc(club.name)}</a></p>
        <h1 class="screen-title" data-page-title>${esc(club.vote.title)}</h1>
        <p class="screen-sub">Alle schlagen ein Buch vor. Du hast 2 Stimmen für zwei verschiedene Bücher, dein eigenes darf dabei sein.</p>
        <div class="rules" style="margin-top:var(--s2)"><span class="pill">${icon('clock')}bis ${deadlineText(club.vote.deadline)}, 20 Uhr</span><span class="pill">${icon('users')}${club.members.length} Mitglieder</span><span class="pill">${icon('lock')}geheim bis zum Abstimmen</span></div>
      </header>
      <div class="cols">
        <div class="col-main">
          ${mineBlock}
          <section class="section" aria-labelledby="h-props">
            <h2 class="h2" id="h-props">${plural(list.length, 'Vorschlag', 'Vorschläge')}</h2>
            ${rows}
          </section>
          ${dock}
        </div>
        <aside class="col-side">
          <section class="card">
            <h2 class="h2">So funktioniert’s</h2>
            <ol class="howto" style="margin-top:var(--s3)">
              <li>Jede:r schlägt ein Buch vor, gern vom eigenen Stapel.</li>
              <li>Du vergibst 2 Stimmen an zwei verschiedene Bücher.</li>
              <li>Das Buch mit den meisten Stimmen wird euer nächstes Clubbuch. Bei Gleichstand entscheidet das Los.</li>
            </ol>
          </section>
        </aside>
      </div>
    </div>`;
  };

  A.actions.vote = (el) => {
    const v = S().vote;
    if (v.submitted) return;
    const id = el.dataset.id;
    if (v.votes.includes(id)) v.votes = v.votes.filter((x) => x !== id);
    else if (v.votes.length >= 2) { LM.toast('Du hast schon 2 Stimmen vergeben. Nimm erst eine zurück.'); return; }
    else v.votes = [...v.votes, id];
    LM.save();
  };
  A.actions['vote-submit'] = () => {
    const v = S().vote;
    if (!v.votes.length) { LM.toast('Gib mindestens eine Stimme ab, indem du „Stimme geben“ antippst.'); return; }
    const before = LM.snapshot();
    v.submitted = true;
    LM.save();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    LM.toast(`Danke! ${v.votes.length === 2 ? 'Deine 2 Stimmen sind' : 'Deine Stimme ist'} gezählt`, { undo: () => LM.restore(before) });
  };
  A.actions['vote-change'] = () => { S().vote.submitted = false; LM.save(); };
  A.actions['propose-withdraw'] = () => {
    const before = LM.snapshot();
    const v = S().vote;
    const old = v.proposal;
    v.votes = v.votes.filter((x) => x !== old);
    v.proposal = null; v.why = '';
    LM.save();
    LM.toast('Vorschlag zurückgezogen', { undo: () => LM.restore(before) });
  };

  /* Sheet: Buch vorschlagen (vom Stapel oder per Suche) */
  const sheet = $('#propose-sheet');
  let sel = null;
  function pickList() {
    const q = $('#propose-search').value.trim().toLowerCase();
    const taken = new Set(club.vote.proposals.map((p) => p.book));
    taken.add('secret-history');
    let ids;
    if (!q) {
      ids = S().stack.filter((id) => !taken.has(id));
      if (sel && !ids.includes(sel)) ids.unshift(sel);
      $('#propose-list-label').textContent = 'Von deinem Stapel';
    } else {
      ids = Object.keys(BOOKS).filter((id) => !taken.has(id) && `${BOOKS[id].title} ${BOOKS[id].author}`.toLowerCase().includes(q));
      $('#propose-list-label').textContent = `Suchergebnisse (${ids.length})`;
    }
    $('#propose-list').innerHTML = ids.length ? ids.map((id) => {
      const b = BOOKS[id];
      return `<label class="pick"><input type="radio" name="propose-book" value="${id}" ${id === sel ? 'checked' : ''}>${cover(id)}<span><span class="pick-title">${esc(b.title)}</span><br><span class="pick-meta">${esc(b.author)} · ${b.pages} Seiten${A.status(id) === 'read' ? ' · hast du schon gelesen' : ''}</span></span><span class="pick-check">${icon('check')}</span></label>`;
    }).join('') : `<p class="pick-empty">${q ? 'Kein Buch gefunden. Versuch es mit einem anderen Titel oder Namen.' : 'Dein Stapel ist leer. Such oben nach einem Buch.'}</p>`;
    $('#propose-submit').disabled = !sel;
  }
  function openPropose(pre) {
    const v = S().vote;
    sel = pre || v.proposal || null;
    $('#propose-search').value = '';
    $('#propose-why').value = pre && pre !== v.proposal ? '' : v.why || '';
    $('#propose-sub').textContent = `${club.vote.title} · ${club.name}`;
    pickList();
    LM.openSheet(sheet);
  }
  A.openPropose = openPropose;
  A.actions.propose = (el) => openPropose(el.dataset.id);
  $('#propose-search').addEventListener('input', pickList);
  $('#propose-list').addEventListener('change', (e) => { sel = e.target.value; $('#propose-submit').disabled = !sel; });
  $('#propose-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!sel) return;
    const before = LM.snapshot();
    const v = S().vote;
    if (v.proposal && v.proposal !== sel) v.votes = v.votes.filter((x) => x !== v.proposal);
    v.proposal = sel;
    v.why = $('#propose-why').value.trim();
    LM.save();
    LM.closeSheet(sheet, 'save');
    if (A.current?.r.name !== 'vote') location.hash = '#/club/pcy/abstimmung';
    LM.toast(`„${BOOKS[sel].title}“ vorgeschlagen`, { undo: () => LM.restore(before) });
  });

  /* ------------------------------------------------------------------
     Diskussion mit Spoilerschutz: sichtbar ist nur, was vor der
     eigenen Stelle liegt. Eigene Kommentare landen an der eigenen Stelle.
     ------------------------------------------------------------------ */
  A.screens.discussion = () => {
    const s = S();
    const page = myPage();
    const done = LM.isDone();
    const posts = LM.allPosts();
    const visible = posts.filter((p) => p.page <= page);
    const hidden = posts.filter((p) => p.page > page);
    const likes = s.likes || [];
    const BASE_LIKES = { p1: 2, p2: 3, p3: 2, p4: 1, p5: 2 };

    const items = visible.map((q) => {
      const m = PEOPLE[q.who];
      const liked = likes.includes(q.id);
      const n = (BASE_LIKES[q.id] || 0) + (liked ? 1 : 0);
      return `
        <li class="entry is-post${q.mine ? ' is-mine' : ''}" id="d-${q.id}">
          ${LM.dot('post')}
          <p class="entry-meta">${avatar(m)}<strong>${q.mine ? 'Du' : `<a href="${personHref(q.who)}">${esc(m.name)}</a>`}</strong><span class="page-tag">${LM.posLabel(q.page)}</span>${LM.relDay(q.date)}</p>
          <p class="entry-text">${esc(q.text)}</p>
          ${q.mine ? '' : `<div class="entry-foot"><button type="button" class="like-btn" data-act="like" data-id="${q.id}" id="like-${q.id}" aria-pressed="${liked}" aria-label="Gefällt mir${n ? `, ${n}` : ''}">${icon('heart')}${n || ''}</button></div>`}
        </li>`;
    }).join('');
    const lock = hidden.length ? `
      <li class="locked">${icon('lock')}<p>${plural(hidden.length, 'weiterer Kommentar', 'weitere Kommentare')} ab ${LM.posLabel(hidden[0].page)}. Sie öffnen sich, sobald du dort bist.</p></li>` : '';

    return `
    <div class="screen">
      <header class="screen-head">
        <p class="eyebrow"><a href="#/club/pcy">${esc(club.name)}</a></p>
        <h1 class="screen-title" data-page-title>Diskussion</h1>
        <p class="screen-sub"><a class="serif" href="${bookHref('secret-history')}">The Secret History</a> · du bist bei ${LM.posLabel(page)}</p>
      </header>
      <div class="cols">
        <div class="col-main">
          <p class="spoiler-note">${icon('lock')}<span>${done ? 'Du bist durch, alle Kommentare sind offen.' : `Kein Spoiler: Du siehst nur Kommentare bis zu deiner Stelle. Trag deinen Lesestand ein, um weitere freizuschalten.`}</span></p>
          <ol class="feed" id="discussion-feed">${items}${lock}</ol>
          <form class="composer" id="composer" novalidate>
            <label class="sr-only" for="composer-text">Kommentar schreiben</label>
            <div class="composer-row">
              <textarea id="composer-text" rows="1" maxlength="600" placeholder="Was denkst du gerade?"></textarea>
              <button class="icon-btn" type="submit" id="composer-send" aria-label="Kommentar teilen" disabled>${icon('send')}</button>
            </div>
            <p class="composer-hint">${icon('bookmark', 'ic-sm')}Erscheint bei ${LM.posLabel(page)}. Sehen nur die, die schon so weit sind.</p>
          </form>
        </div>
        <aside class="col-side">
          <section class="card">
            <h2 class="h2">Wo die anderen sind</h2>
            ${A.ptrack()}
            <p class="sub" style="margin-top:var(--s3)">Nicht weit genug? <button class="text-btn" type="button" data-action="progress" style="margin:0">Lesestand eintragen</button></p>
          </section>
        </aside>
      </div>
    </div>`;
  };

  A.actions.like = (el) => {
    const s = S();
    const id = el.dataset.id;
    const likes = s.likes || [];
    s.likes = likes.includes(id) ? likes.filter((x) => x !== id) : [...likes, id];
    LM.save();
  };

  document.addEventListener('input', (e) => {
    if (e.target.id !== 'composer-text') return;
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(160, e.target.scrollHeight + 2)}px`;
    $('#composer-send').disabled = !e.target.value.trim();
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'composer') return;
    e.preventDefault();
    const text = $('#composer-text').value.trim();
    if (!text) return;
    const before = LM.snapshot();
    const page = myPage();
    const id = `n${Date.now()}`;
    S().notes.push({ id, page, date: new Date().toISOString(), text, visibility: 'club' });
    A.afterDraw = () => document.getElementById(`d-c-${id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    LM.save(); LM.render();
    LM.toast(`Kommentar geteilt bei ${LM.posLabel(page)}`, { undo: () => LM.restore(before) });
  });
  // Enter sendet am Desktop, Umschalt+Enter macht eine neue Zeile
  document.addEventListener('keydown', (e) => {
    if (e.target.id === 'composer-text' && e.key === 'Enter' && !e.shiftKey && matchMedia('(pointer: fine)').matches) {
      e.preventDefault();
      $('#composer').requestSubmit();
    }
  });

  /* ------------------------------------------------------------------
     Sheet: Leute einladen (Link, Teilen, direkt)
     ------------------------------------------------------------------ */
  const invite = $('#invite-sheet');
  let inviteClub = 'pcy';
  function inviteList() {
    const list = (S().invites || []).filter((i) => i.club === inviteClub);
    const c = CLUBS[inviteClub];
    const count = (inviteClub === 'fantasy' ? 4 : c.members.length) + list.length;
    $('#invite-seats').textContent = `noch ${Math.max(0, 7 - count)} von 7 Plätzen frei`;
    $('#invite-list').innerHTML = list.map((i) => `<li><span>${esc(i.name)}</span><span class="pill">${icon('clock')}Eingeladen</span></li>`).join('');
  }
  A.actions.invite = (el) => {
    inviteClub = el.dataset.club || 'pcy';
    $('#invite-sub').textContent = CLUBS[inviteClub].name;
    $('#invite-link').textContent = `lesemaus.app/c/${inviteClub}-7f3k`;
    $('#invite-copy').innerHTML = `${icon('copy', 'ic-sm')}Kopieren`;
    $('#invite-name').value = '';
    $('#share-feedback')?.remove();
    inviteList();
    LM.openSheet(invite);
  };
  $('#invite-copy').addEventListener('click', () => {
    navigator.clipboard?.writeText(`https://${$('#invite-link').textContent}`).catch(() => {});
    $('#invite-copy').innerHTML = `${icon('check', 'ic-sm')}Kopiert`;
  });
  invite.addEventListener('click', (e) => {
    const b = e.target.closest('[data-share]');
    if (!b) return;
    let fb = $('#share-feedback');
    if (!fb) { fb = document.createElement('p'); fb.id = 'share-feedback'; fb.className = 'hint'; fb.setAttribute('role', 'status'); b.parentElement.after(fb); }
    fb.textContent = `Einladung über ${b.dataset.share} geteilt (im Prototyp nur simuliert).`;
  });
  function sendInvite() {
    const name = $('#invite-name').value.trim();
    if (!name) { $('#invite-name').focus(); return; }
    const s = S();
    s.invites = [...(s.invites || []), { club: inviteClub, name, date: new Date().toISOString() }];
    LM.save();
    $('#invite-name').value = '';
    inviteList();
  }
  $('#invite-send').addEventListener('click', sendInvite);
  $('#invite-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendInvite(); } });
})();
