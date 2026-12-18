/* ==========================================================================
   Lesemaus · Prototyp · Kern: Helfer, Router, Navigation, Aktionen
   Screens melden sich in App.screens an, Klick-Aktionen in App.actions.
   ========================================================================== */
window.App = (() => {
  'use strict';

  const D = window.LMData;
  const LM = window.LM;
  const { BOOKS, PEOPLE, CLUBS, MY_READ } = D;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { esc, dec, num, plural, avatar, starIcons, moodRgb } = LM;
  const S = () => LM.state;

  /* ------------------------------------------------------------------
     Bausteine
     ------------------------------------------------------------------ */
  const icon = (id, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

  // Echtes Cover mit gezeichnetem Ersatz darunter (ohne Netz bleibt der Ersatz sichtbar)
  function cover(id, cls = '') {
    const b = BOOKS[id];
    return `<span class="bcover ${cls}" style="--bg1:${b.bg[0]};--bg2:${b.bg[1]};--ink:${b.ink}" aria-hidden="true"><span class="bcover-title">${esc(b.title)}</span><span class="bcover-author">${esc(b.author)}</span><img src="${b.cover}" alt="" loading="lazy" decoding="async" onload="this.classList.add('is-loaded')" onerror="this.remove()"></span>`;
  }
  const stars = (v, cls = 'stars-xs') => `<span class="stars-static ${cls}" role="img" aria-label="${dec(v)} von 5 Sternen" style="--full:${Math.floor(v)};--frac:${v % 1}"><span class="stars-row stars-base">${starIcons()}</span><span class="stars-row stars-fill">${starIcons()}</span></span>`;
  const moodTags = (moods, cls = 'tags') => `<ul class="${cls}">${moods.map((m) => `<li style="--m:${moodRgb(m)}">${esc(m)}</li>`).join('')}</ul>`;
  const bookHref = (id) => `#/buch/${id}`;
  const personHref = (id) => (PEOPLE[id]?.me ? '#/profil' : `#/person/${id}`);
  function recommendationSource(p) {
    return `<p class="rec-from">${avatar(p)}<span>Empfohlen von <a href="${personHref(p.id)}"><strong>${esc(p.name)}</strong></a><br><span class="match">${p.match} % Geschmacks-Match</span> · Ihr mögt beide: ${p.shared.map(esc).join(', ')}.</span></p>`;
  }

  const myPage = () => (LM.isDone() ? BOOKS['secret-history'].pages : S().page);
  function myReads() {
    const list = MY_READ.map((r) => ({ ...r }));
    const s = S();
    if (LM.isDone()) list.unshift({ book: 'secret-history', rating: s.entry.rating || 0, moods: s.entry.moods || [], finishedAt: s.entry.finishedAt });
    return list;
  }
  function status(id) {
    if (id === 'secret-history') return LM.isDone() ? 'read' : 'reading';
    if (MY_READ.some((r) => r.book === id)) return 'read';
    if (S().stack.includes(id)) return 'stack';
    return null;
  }
  function statusPill(id) {
    const st = status(id);
    if (st === 'reading') return `<span class="pill pill-accent">${icon('bookmark')}Liest du gerade</span>`;
    if (st === 'read') return `<span class="pill pill-done">${icon('check')}Gelesen</span>`;
    if (st === 'stack') return `<span class="pill">${icon('stack')}Auf deinem Stapel</span>`;
    return '';
  }
  function stackBtn(id, cls = 'btn btn-secondary btn-sm') {
    const st = status(id);
    if (st === 'read' || st === 'reading') return '';
    const on = st === 'stack';
    return `<button type="button" class="${cls} stack-btn" data-act="stack" data-id="${id}" id="stack-${id}" aria-pressed="${on}">${icon(on ? 'check' : 'plus')}<span>${on ? 'Auf deinem Stapel' : 'Auf meinen Stapel'}</span></button>`;
  }
  /* Lese-Challenge: Stand, Soll für heute (Jahresanteil) und was das aktuelle Buch noch beiträgt.
     Ein Datenmodell für alle Orte (Buch, Heute, Profil), damit die Zahlen überall gleich sind. */
  function goalData() {
    const sh = BOOKS['secret-history'];
    const reads = myReads();
    const done = LM.isDone();
    const now = new Date();
    const y0 = new Date(now.getFullYear(), 0, 1);
    const y1 = new Date(now.getFullYear() + 1, 0, 1);
    const yearShare = (now - y0) / (y1 - y0);
    const rows = [
      { label: 'Bücher', aria: 'Bücher-Ziel', unit: ['Buch', 'Bücher'], v: reads.length, t: D.GOAL.booksTarget, add: done ? 0 : 1 },
      { label: 'Seiten', aria: 'Seiten-Ziel', unit: ['Seite', 'Seiten'], v: reads.reduce((s, r) => s + BOOKS[r.book].pages, 0), t: D.GOAL.pagesTarget, add: done ? 0 : sh.pages },
    ];
    // Das Bücher-Ziel motiviert laut Interviews am stärksten, daher bestimmt es den Status
    const b = rows[0];
    const plan = b.t * yearShare;
    const onPlan = (v) => v >= plan - 0.5;
    const pace = b.v >= b.t ? 'reached' : onPlan(b.v) ? 'on' : b.add && onPlan(b.v + b.add) ? 'almost' : 'behind';
    return { sh, rows, done, pace, yearShare, daysLeft: Math.ceil((y1 - now) / D.DAY) };
  }
  const PACE = {
    reached: ['pill-done', 'check', 'Geschafft'],
    on: ['pill-done', 'check', 'Im Plan'],
    almost: ['pill-accent', 'bookmark', 'Fast im Plan'],
    behind: ['', 'clock', 'Knapp dahinter'],
  };
  // Inhalt der Karte; die Buchseite füllt damit ihre statische Karte
  function goalInner(hint = goalHint()) {
    const g = goalData();
    const [cls, ic, word] = PACE[g.pace];
    const rows = g.rows.map((r) => {
      const share = Math.min(100, (r.v / r.t) * 100);
      const next = Math.min(100, ((r.v + r.add) / r.t) * 100) - share;
      const left = Math.max(0, r.t - r.v);
      return `<div class="goal-row">
        <p class="goal-head"><span class="goal-label">${r.label}${left ? ` <span class="goal-left">· noch ${num(left)}</span>` : ''}</span><span><strong>${num(r.v)}</strong> / ${num(r.t)}</span></p>
        <div class="meter meter-goal" role="meter" aria-label="${r.aria}" aria-valuemin="0" aria-valuemax="${r.t}" aria-valuenow="${r.v}" aria-valuetext="${num(r.v)} von ${num(r.t)} ${r.unit[1]}${left ? `, noch ${num(left)}` : ', geschafft'}">
          <span class="meter-fill" style="width:${share}%"></span>
          ${next > 0 ? `<span class="meter-next" style="left:${share}%;width:${next}%"></span>` : ''}
          ${g.pace !== 'reached' ? `<span class="meter-pace" style="left:${g.yearShare * 100}%"></span>` : ''}
        </div></div>`;
    }).join('');
    const legend = g.pace === 'reached' ? '' : `<p class="goal-legend" aria-hidden="true">${g.done ? '' : `<span><i class="lg-next"></i>mit „${esc(g.sh.title)}“</span>`}<span><i class="lg-pace"></i>Plan für heute</span></p>`;
    return `<div class="goal-top">
        <h2 class="h2">${icon('star', 'ic-sm')}Lese-Challenge ${new Date().getFullYear()}</h2>
        <span class="pill ${cls}">${icon(ic)}${word}</span>
      </div>
      <div class="goal-strip-rows">${rows}</div>
      ${legend}
      ${hint ? `<p class="goal-hint">${hint}</p>` : ''}`;
  }
  const goalCard = (hint) => `<section class="card goal goal-strip" aria-label="Lese-Challenge">${goalInner(hint)}</section>`;
  // Ziel und Handlung zusammen: was als Nächstes zählt
  function goalHint() {
    const g = goalData();
    const [b] = g.rows;
    const left = b.t - b.v;
    if (g.pace === 'reached') return 'Jahresziel geschafft! Alles Weitere ist Zugabe.';
    if (g.done) return `Noch <strong>${plural(left, 'Buch', 'Bücher')}</strong> in ${g.daysLeft} Tagen.${g.pace === 'on' ? ' Du liegst gut im Plan.' : ''}`;
    const rest = g.sh.pages - S().page;
    const restTxt = LM.kindle() ? `${100 - LM.pct(S().page)} %` : plural(rest, 'Seite', 'Seiten');
    const after = b.v + 1 >= b.t ? 'und dein Jahresziel ist geschafft' : `und du stehst bei <strong>${b.v + 1} von ${b.t}</strong>${g.pace === 'almost' ? ', wieder im Plan' : ''}`;
    return `Noch <strong>${restTxt}</strong> in „${esc(g.sh.title)}“, dann zählt es mit <strong>+${num(g.sh.pages)} Seiten</strong> ${after}.`;
  }
  // Mini-Lesespur: wer im Club wo steht, mit Seitenskala (Kindle: Prozent) und Häkchen für alle, die durch sind
  function ptrack() {
    const mine = myPage();
    const total = BOOKS['secret-history'].pages;
    const ms = D.SH_MEMBERS.map((m) => {
      const page = m.me ? mine : m.page;
      return { p: PEOPLE[m.id], page, x: LM.pct(page), me: !!m.me, done: page >= total };
    }).sort((a, b) => a.x - b.x || (a.me ? -1 : 1));
    let prev = -99, st = 0, max = 0;
    ms.forEach((o) => { st = o.x - prev < 7 ? st + 1 : 0; o.st = st; prev = o.x; max = Math.max(max, st); });
    // Beschriftungen zu nah am Ende fallen weg, damit sie sich nicht überlappen
    const ticks = LM.kindle()
      ? [0, 25, 50, 75, 100].map((v) => [v, `${v} %`])
      : [...Array.from({ length: Math.floor(total / 100) + 1 }, (_, i) => i * 100).filter((v) => (total - v) / total > 0.12), total].map((v) => [(v / total) * 100, v]);
    const label = ms.map((o) => `${o.me ? 'Du' : o.p.name}: ${o.done ? 'durch' : LM.posLabel(o.page)}`).join(', ');
    // Gleiches Markup wie die Lesespur im Buch-Screen, damit beide gleich aussehen
    return `<figure class="trail ptrack" role="img" aria-label="Lesestand im Club. ${esc(label)}">
      <div class="trail-members" style="--max-stack:${max}">
        ${ms.map((o) => `<span class="trail-member${o.me ? ' is-me' : ''}" style="--x:${o.x};--c:${o.p.color};--stack:${o.st}">${avatar(o.p)}${o.done ? `<span class="ptrack-done">${icon('check')}</span>` : ''}</span>`).join('')}
      </div>
      <div class="trail-track"><span class="trail-read" style="width:${LM.pct(mine)}%"></span>${mine < total ? `<span class="trail-ahead" style="left:${LM.pct(mine)}%"></span>` : ''}</div>
      <div class="ptrack-scale">${ticks.map(([x, t], i) => `<span class="ptrack-tick${i === 0 ? ' is-start' : i === ticks.length - 1 ? ' is-end' : ''}" style="--x:${x}">${t}</span>`).join('')}</div>
    </figure>`;
  }
  const deadlineText = (iso) => { const p = LM.meetingParts(iso); return `${p.dow}, ${p.day}. ${p.mon}`; };
  function daysUntil(iso) {
    const a = new Date(); a.setHours(0, 0, 0, 0);
    const b = new Date(iso); b.setHours(0, 0, 0, 0);
    return Math.round((b - a) / D.DAY);
  }

  /* ------------------------------------------------------------------
     Router mit Zurück-Stapel (Zurück führt dorthin, woher man kam)
     ------------------------------------------------------------------ */
  const screens = {};
  const actions = {};
  const view = $('#view');
  const bookView = $('#view-book');
  const appbar = $('#appbar');
  let routes = [];
  let current = null;
  let currentTab = 'heute';
  let nav = [];
  try { nav = JSON.parse(sessionStorage.getItem('lm-nav') || '[]'); } catch { nav = []; }
  const keyOf = (hash) => hash.split('?')[0];

  function parse(hash) {
    const [path, qs] = hash.replace(/^#/, '').split('?');
    for (const r of routes) {
      const m = path.match(r.re);
      if (m) return { r, args: m.slice(1), q: new URLSearchParams(qs || ''), hash };
    }
    return null;
  }
  const titleOf = (hash) => { const p = parse(hash); return p ? p.r.title(...p.args) : 'Zurück'; };

  function track(hash, r) {
    const k = keyOf(hash);
    // Einmalige Abläufe (Einladung) verschwinden aus dem Zurück-Stapel, sobald man sie verlässt
    if (nav.length && keyOf(nav[nav.length - 1]) !== k && parse(nav[nav.length - 1])?.r.transient) nav.pop();
    if (r.root) nav = [hash];
    else if (nav.length > 1 && keyOf(nav[nav.length - 2]) === k) nav.pop();
    else if (!nav.length || keyOf(nav[nav.length - 1]) !== k) nav.push(hash);
    else nav[nav.length - 1] = hash;
    try { sessionStorage.setItem('lm-nav', JSON.stringify(nav)); } catch { /* egal */ }
  }

  function route() {
    if (!location.hash || location.hash === '#' || location.hash === '#/') { location.replace('#/heute'); return; }
    const p = parse(location.hash);
    if (!p) { location.replace('#/heute'); return; }
    const prevRoute = current?.r;
    current = p;
    track(p.hash, p.r);
    p.r.enter?.(p, prevRoute);

    document.body.dataset.chrome = p.r.chrome || '';
    const parent = typeof p.r.parent === 'function' ? p.r.parent(...p.args) : p.r.parent;
    if (p.r.tab !== undefined) currentTab = p.r.tab;
    else if (!prevRoute && parent) currentTab = parse(parent)?.r.tab ?? currentTab;
    $$('[data-tab]').forEach((a) => { if (a.dataset.tab === currentTab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });

    // Zurück: vorheriger Screen, sonst die logische Elternseite
    const back = $('#back-btn');
    const prev = nav.length > 1 ? nav[nav.length - 2] : null;
    back.hidden = !!p.r.root || !(prev || parent);
    $('#appbar-bell').hidden = !back.hidden;
    back.href = prev || parent || '#/heute';
    $('#back-label').textContent = titleOf(prev || parent || '#/heute');

    const title = p.r.title(...p.args);
    document.title = `${title} · Lesemaus`;
    $('#appbar-title').textContent = title;

    if (p.r.book) {
      document.body.dataset.view = 'book';
      view.hidden = true; bookView.hidden = false;
      view.innerHTML = '';
      LM.render();
    } else {
      document.body.dataset.view = p.r.name;
      bookView.hidden = true; view.hidden = false;
      draw();
    }
    window.scrollTo(0, 0);
    observeTitle();
    LM.updateCta();
  }

  // Neu zeichnen, ohne den Fokus zu verlieren (z. B. nach einer Stimme)
  let afterDraw = null;
  function draw() {
    if (!current || current.r.book) return;
    const activeId = document.activeElement?.id;
    view.innerHTML = screens[current.r.name](...current.args, current.q);
    const again = activeId && document.getElementById(activeId);
    if (again && view.contains(again) && document.activeElement !== again) again.focus({ preventScroll: true });
    observeTitle();
    if (afterDraw) { const fn = afterDraw; afterDraw = null; fn(); }
  }
  document.addEventListener('lm:change', () => { if (current && !current.r.book) draw(); });

  // Mobil: Titel in der App-Leiste erscheint, sobald der große Titel weggescrollt ist
  let titleObs = null;
  function observeTitle() {
    titleObs?.disconnect();
    const el = (current?.r.book ? bookView : view).querySelector('[data-page-title]');
    appbar.classList.toggle('is-condensed', !el);
    if (!el) return;
    titleObs = new IntersectionObserver(([en]) => appbar.classList.toggle('is-condensed', !en.isIntersecting), { rootMargin: '-56px 0px 0px 0px' });
    titleObs.observe(el);
  }

  $('#back-btn').addEventListener('click', (e) => {
    if (nav.length > 1) { e.preventDefault(); history.back(); }
  });

  /* ------------------------------------------------------------------
     Aktionen: ein Klick-Verteiler für alle Screens (data-act)
     ------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const todo = e.target.closest('[data-todo]');
    if (todo) {
      e.preventDefault();
      LM.toast(todo.dataset.todo || 'Diese Funktion ist im Prototyp noch nicht ausgearbeitet.');
      return;
    }
    const el = e.target.closest('[data-act]');
    if (el && actions[el.dataset.act]) { e.preventDefault(); actions[el.dataset.act](el, e); }
  });

  actions.stack = (el) => {
    const id = el.dataset.id;
    const before = LM.snapshot();
    const on = LM.toggleStack(id);
    LM.toast(on ? `„${BOOKS[id].title}“ liegt jetzt auf deinem Stapel` : `„${BOOKS[id].title}“ vom Stapel genommen`, { undo: () => LM.restore(before) });
  };

  // Testleitung: alles auf Anfang (auch per URL: index.html?reset)
  function resetAll() {
    LM.reset();
    nav = [];
    try { sessionStorage.removeItem('lm-nav'); } catch { /* egal */ }
  }

  function start(list) {
    routes = list;
    if (new URLSearchParams(location.search).has('reset')) {
      resetAll();
      history.replaceState(null, '', `${location.pathname}${location.hash || '#/heute'}`);
    }
    window.addEventListener('hashchange', route);
    route();
  }

  return {
    D, LM, BOOKS, PEOPLE, CLUBS, $, $$, S, esc, dec, num, plural, avatar, moodRgb,
    icon, cover, stars, moodTags, bookHref, personHref, recommendationSource, myPage, myReads, status, statusPill, stackBtn, goalCard, goalInner, goalHint, goalData, ptrack, deadlineText, daysUntil,
    screens, actions, draw, start, resetAll, get current() { return current; }, set afterDraw(fn) { afterDraw = fn; },
  };
})();
