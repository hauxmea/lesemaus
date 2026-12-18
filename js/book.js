/* ==========================================================================
   Lesemaus · Prototyp · Buch-Screen „The Secret History“ (aus dem Mockup)
   und gemeinsamer Zustand für alle Screens (window.LM)
   ========================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
     Daten (ohne Backend: Mock-Daten + localStorage)
     ------------------------------------------------------------------ */
  const D = window.LMData;
  const STORE_KEY = 'lesemaus-prototyp-v1';
  const { DAY, ago } = D;

  const BOOK = D.BOOKS['secret-history'];
  const GOAL = {
    target: D.GOAL.pagesTarget, before: D.MY_READ.reduce((s, r) => s + D.BOOKS[r.book].pages, 0),
    booksTarget: D.GOAL.booksTarget, booksBefore: D.MY_READ.length,
  };
  const EARLY_FINISH_BELOW = 0.9; // wer vorher beendet, bekommt einen Hinweis

  const MEMBERS = D.SH_MEMBERS.map((m) => ({ ...D.PEOPLE[m.id], ...m }));
  const POSTS = D.POSTS;
  const MOODS = D.MOODS;
  const CUSTOM_RGB = '216,204,255';

  const RATING_WORDS = [[0.5, 'Gar nicht meins'], [1.5, 'Eher nicht'], [2.5, 'Ganz okay'], [3.5, 'Gut'], [4, 'Sehr gut'], [4.5, 'Hat mich gepackt'], [5, 'Lieblingsbuch']];

  const defaults = () => ({
    edition: 'print',
    page: 512,
    startedAt: ago(26, 22),
    updatedAt: ago(1, 23, 10),
    status: 'reading',
    entry: null,
    rsvp: 'yes',
    // Prototyp: Zustand der übrigen Screens
    stack: ['night-circus', 'tomorrow', 'a-little-life', 'ninth-house', 'babel', 'six-of-crows'],
    vote: { proposal: null, why: '', votes: [], submitted: false },
    joined: { fantasy: false },
    myVibes: D.MY_VIBES.map((v) => ({ ...v })),
    imported: false,
    invites: [],
    // Bereits gesehene Mitteilungen (IDs aus App.alerts)
    seenAlerts: ['post-p1', 'post-p2', 'post-p3', 'post-p5', 'fin-mia', 'pr-jonas'],
    notes: [
      { id: 'n1', page: 34, date: ago(25, 22), text: 'Richards Stimme zieht mich sofort rein. Hampden fühlt sich an wie ein Ort, an dem ich schon mal war.' },
      { id: 'n2', page: 148, date: ago(19), text: 'Warum will ich so dringend zu dieser Clique gehören, obwohl alles an ihnen falsch ist?' },
      { id: 'n3', page: 305, date: ago(9, 23), visibility: 'club', text: 'Ab hier liest es sich wie ein Fieber. Nicht mehr aus der Hand gelegt.' },
      { id: 'n4', page: 486, date: ago(2, 22), text: 'Henry ist die unheimlichste Figur, gerade weil er nie laut wird.' },
    ],
  });

  let state = load();
  let finishDraft = null;
  let revealFrom = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      const s = raw ? { ...defaults(), ...JSON.parse(raw) } : defaults();
      return s;
    } catch { return defaults(); }
  }
  // Jede Änderung meldet sich, damit die anderen Screens (Heute, Club …) sofort stimmen
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* z. B. privater Modus */ }
    document.dispatchEvent(new CustomEvent('lm:change'));
  }
  const snapshot = () => JSON.parse(JSON.stringify(state));

  /* ------------------------------------------------------------------
     Hilfsfunktionen
     ------------------------------------------------------------------ */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => n.toLocaleString('de-DE');
  const dec = (v) => String(v).replace('.', ',');
  const fmtDate = (iso, o = { day: 'numeric', month: 'long' }) => new Date(iso).toLocaleDateString('de-DE', o);
  const pct = (page) => Math.round((page / BOOK.pages) * 100);
  const isDone = () => state.status === 'read';
  const kindle = () => state.edition === 'kindle';
  const member = (id) => MEMBERS.find((m) => m.id === id);
  // Fehlt das Bild, bleibt die Initiale sichtbar
  const avatar = (m) => `<span class="avatar" style="--c:${m.color}" aria-hidden="true">${m.initial}${m.img ? `<img src="${m.img}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>`;
  // Farbe kommt vom Vibe selbst oder, bei eigenen Vibes, von seiner Familie
  const moodRgb = (id) => {
    const core = MOODS.find((m) => m.id === id);
    if (core) return core.rgb;
    const mine = (state.myVibes || []).find((v) => v.id === id);
    return (mine && D.FAMILIES[mine.family]?.rgb) || CUSTOM_RGB;
  };
  const todayIso = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onBookView = () => document.body.dataset.view === 'book';
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  // Eine Einheit für alle Lesestände: die gewählte Ausgabe bestimmt, ob Seiten oder Prozent gezeigt werden
  const posLabel = (page) => (kindle() ? `${pct(page)} %` : `S. ${page}`);
  const posText = (page) => (kindle() ? `bei ${pct(page)} %` : `auf Seite ${page}`);
  const distance = (from, to) => (kindle() ? `${Math.max(1, pct(to) - pct(from))} %` : plural(to - from, 'Seite', 'Seiten'));

  function relDay(iso) {
    const a = new Date(iso); a.setHours(0, 0, 0, 0);
    const b = new Date(); b.setHours(0, 0, 0, 0);
    const d = Math.round((b - a) / DAY);
    const evening = new Date(iso).getHours() >= 18;
    if (d <= 0) return evening ? 'heute Abend' : 'heute';
    if (d === 1) return evening ? 'gestern Abend' : 'gestern';
    if (d < 7) return `vor ${d} Tagen`;
    return `am ${fmtDate(iso)}`;
  }
  function ratingWord(v) {
    let w = '';
    for (const [min, word] of RATING_WORDS) if (v >= min) w = word;
    return w;
  }
  const starIcons = () => '<svg class="ic" aria-hidden="true"><use href="#i-star"/></svg>'.repeat(5);
  const dot = (kind) => `<span class="dot dot-${kind}" aria-hidden="true"><svg class="ic"><use href="#i-${kind === 'note' ? 'note' : 'chat'}"/></svg></span>`;
  function setStarFill(el, v) { el.style.setProperty('--full', Math.floor(v)); el.style.setProperty('--frac', v % 1); }

  /* ------------------------------------------------------------------
     Sterne: halbe Schritte; Tippen, Wischen, Pfeiltasten.
     Erneutes Tippen auf denselben Wert löscht ihn (Steuerbarkeit).
     ------------------------------------------------------------------ */
  const stars = {};
  $$('.stars-input').forEach((host) => {
    const name = host.dataset.name;
    host.innerHTML = `
      <div class="stars-row stars-base" aria-hidden="true">${starIcons()}</div>
      <div class="stars-row stars-fill" aria-hidden="true">${starIcons()}</div>
      <input type="range" min="0" max="5" step="0.5" value="0" aria-label="${esc(host.dataset.label)}">`;
    const input = $('input', host);
    const icons = $$('.stars-base .ic', host);

    const set = (v, emit = true) => {
      input.value = v;
      setStarFill(host, +v);
      input.setAttribute('aria-valuetext', +v ? `${dec(+v)} von 5 Sternen` : 'keine Sterne');
      if (emit) input.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const valueAt = (x) => {
      const first = icons[0].getBoundingClientRect();
      const slot = icons[1].getBoundingClientRect().left - first.left;
      const rel = x - first.left;
      const i = Math.max(0, Math.min(4, Math.floor(rel / slot)));
      return Math.max(0.5, Math.min(5, i + (rel - i * slot < first.width / 2 ? 0.5 : 1)));
    };

    let drag = null;
    host.addEventListener('pointerdown', (e) => {
      host.setPointerCapture(e.pointerId);
      input.focus({ preventScroll: true });
      const v = valueAt(e.clientX);
      drag = { before: +input.value, v, moved: false };
      set(v);
    });
    host.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const v = valueAt(e.clientX);
      if (v !== drag.v) { drag.moved = true; drag.v = v; set(v); }
    });
    host.addEventListener('pointerup', () => {
      if (drag && !drag.moved && drag.v === drag.before) set(0);
      drag = null;
    });
    host.addEventListener('pointercancel', () => { drag = null; });
    input.addEventListener('input', () => set(input.value));

    stars[name] = { get: () => +input.value, set: (v) => set(v, false), input };
  });

  const ratingOut = $('#rating-out');
  function updateRatingOut() {
    const v = stars.rating.get();
    ratingOut.innerHTML = v ? `<strong>${dec(v)}</strong>${ratingWord(v)}` : 'Noch keine Sterne';
  }
  stars.rating.input.addEventListener('change', updateRatingOut);

  /* ------------------------------------------------------------------
     Vibes, die mitwachsen: nie eine endlose Chip-Liste, sondern
     höchstens 6 passende + 6 häufigste, alles andere über die Suche.
     Synonyme führen zum vorhandenen Vibe (keine Dubletten),
     neue Vibes bekommen eine Familie (auswertbar für Rückblick & Match).
     ------------------------------------------------------------------ */
  const chipWrap = $('#mood-chips');
  const vibeInput = $('#vibe-input');
  const vibeResults = $('#vibe-results');
  const vibeFamily = $('#vibe-family');
  const SHOW = 6;
  let picked = [];
  let pendingNew = null;
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const allVibes = () => [...MOODS.map((m) => ({ id: m.id, family: m.family, core: true })), ...state.myVibes];
  const findVibe = (id) => allVibes().find((v) => norm(v.id) === norm(id));
  const familyOf = (id) => findVibe(id)?.family;
  function usage() {
    const u = {};
    D.MY_READ.forEach((r) => r.moods.forEach((m) => { u[m] = (u[m] || 0) + 1; }));
    state.myVibes.forEach((v) => { u[v.id] = (u[v.id] || 0) + v.uses; });
    return u;
  }
  function suggestedVibes() {
    const club = Object.entries(D.CLUB_VIBES_SH).sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ id, n }));
    BOOK.moods.forEach((id) => { if (!club.some((c) => c.id === id)) club.push({ id, n: 0 }); });
    return club.slice(0, SHOW);
  }
  function frequentVibes(exclude) {
    const u = usage();
    return Object.entries(u).filter(([id]) => !exclude.includes(id) && findVibe(id)).sort((a, b) => b[1] - a[1]).slice(0, SHOW).map(([id]) => id);
  }
  const chipHtml = (id, extra = '') => `<button type="button" class="chip" data-mood="${esc(id)}" aria-pressed="${picked.includes(id)}" style="--m:${moodRgb(id)}">${esc(id)}${extra}</button>`;
  const selectedMoods = () => [...picked];
  const pickedWrap = $('#vibe-picked');
  const vibeStatus = $('#vibe-status');
  const announce = (t) => { vibeStatus.textContent = ''; setTimeout(() => { vibeStatus.textContent = t; }, 30); };

  // Die Auswahl sitzt direkt über der Suche: dort, wo auch Treffer aus der Suche landen
  function renderPicked() {
    pickedWrap.innerHTML = picked.length
      ? `<p class="chips-label">Deine Auswahl <span class="field-aside">${picked.length} gewählt · tippen entfernt</span></p>
        <div class="chips">${picked.map((id) => `<button type="button" class="chip chip-picked" data-mood="${esc(id)}" style="--m:${moodRgb(id)}" aria-label="${esc(id)} entfernen">${esc(id)}<svg class="ic" aria-hidden="true"><use href="#i-close"/></svg></button>`).join('')}</div>`
      : '<p class="hint">Tippe an, was hängen bleibt. Ein bis drei Vibes reichen.</p>';
  }
  function renderVibes(focusId) {
    const sug = suggestedVibes();
    const sugIds = sug.map((s) => s.id);
    const freq = frequentVibes(sugIds);
    const total = allVibes().length;
    chipWrap.innerHTML = `
      <div class="vibe-group"><p class="chips-label">Passt zu diesem Buch <span class="field-aside">Zahl = so oft im Club gewählt</span></p>
        <div class="chips">${sug.map((s) => chipHtml(s.id, s.n ? `<small class="chip-count" aria-label="${s.n}-mal im Club gewählt">${s.n}</small>` : '')).join('')}</div></div>
      <div class="vibe-group"><p class="chips-label">Deine häufigsten</p>
        <div class="chips">${freq.map((id) => chipHtml(id)).join('')}</div></div>`;
    renderPicked();
    vibeInput.placeholder = `Alle ${total} Vibes durchsuchen oder neu anlegen`;
    if (focusId) $(`.chip[data-mood="${CSS.escape(focusId)}"]`, chipWrap)?.focus({ preventScroll: true });
  }
  function closeSearch() {
    pendingNew = null;
    vibeInput.value = '';
    vibeFamily.hidden = true;
    vibeResults.hidden = true;
    vibeResults.innerHTML = '';
  }
  function setMoods(selected) {
    picked = [...selected];
    closeSearch();
    renderVibes();
  }
  function togglePick(id, on) {
    const has = picked.includes(id);
    if (on === undefined) on = !has;
    if (on && !has) picked.push(id);
    if (!on) picked = picked.filter((x) => x !== id);
    if (on !== has) announce(`${id} ${on ? 'gewählt' : 'entfernt'}. ${picked.length ? `${picked.length} gewählt.` : 'Kein Vibe gewählt.'}`);
  }
  setMoods([]);
  chipWrap.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    togglePick(chip.dataset.mood);
    renderVibes(chip.dataset.mood);
  });
  pickedWrap.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const i = $$('.chip', pickedWrap).indexOf(chip);
    togglePick(chip.dataset.mood, false);
    renderVibes();
    // Fokus bleibt in der Auswahl (nächster Vibe), sonst weiter zur Suche
    const left = $$('.chip', pickedWrap);
    (left[Math.min(i, left.length - 1)] || vibeInput).focus({ preventScroll: true });
  });

  // Suche: Treffer in allen Vibes, Synonyme mit Hinweis, sonst „neu anlegen“
  function searchVibes() {
    const q = norm(vibeInput.value);
    vibeFamily.hidden = true;
    pendingNew = null;
    if (!q) { vibeResults.hidden = true; vibeResults.innerHTML = ''; return; }
    const hits = allVibes().filter((v) => norm(v.id).includes(q))
      .sort((a, b) => (norm(a.id).startsWith(q) ? 0 : 1) - (norm(b.id).startsWith(q) ? 0 : 1))
      .map((v) => ({ id: v.id, label: esc(v.id) }));
    Object.entries(D.VIBE_SYNONYMS).forEach(([syn, target]) => {
      if (norm(syn).includes(q) && !hits.some((h) => h.id === target)) hits.push({ id: target, label: `${esc(syn)} <span class="muted">→ ${esc(target)}</span>` });
    });
    const exact = findVibe(vibeInput.value) || D.VIBE_SYNONYMS[q];
    const items = hits.slice(0, SHOW).map((h) => `<li><button type="button" class="vibe-hit" data-pick="${esc(h.id)}"><span class="vibe-dot" style="--m:${moodRgb(h.id)}"></span><span>${h.label}</span>${picked.includes(h.id) ? '<span class="pill pill-done">gewählt</span>' : `<span class="muted vibe-fam">${esc(D.FAMILIES[familyOf(h.id)]?.label || '')}</span>`}</button></li>`);
    if (!exact) items.push(`<li><button type="button" class="vibe-hit vibe-new" data-new="${esc(vibeInput.value.trim().replace(/\s+/g, ' '))}"><svg class="ic ic-sm" aria-hidden="true"><use href="#i-plus"/></svg><span>„${esc(vibeInput.value.trim())}“ als neuen Vibe anlegen</span></button></li>`);
    vibeResults.innerHTML = items.join('');
    vibeResults.hidden = false;
    announce(hits.length ? `${Math.min(hits.length, SHOW)} Treffer` : 'Kein Treffer, Enter legt einen neuen Vibe an.');
  }
  vibeInput.addEventListener('input', searchVibes);
  vibeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('button', vibeResults)?.click();
    } else if (e.key === 'ArrowDown' && !vibeResults.hidden) {
      e.preventDefault();
      $('button', vibeResults)?.focus();
    } else if (e.key === 'Escape' && (vibeInput.value || !vibeFamily.hidden)) {
      // Escape leert erst die Suche, statt das ganze Sheet zu schließen
      e.preventDefault();
      e.stopPropagation();
      closeSearch();
    }
  });
  vibeResults.addEventListener('keydown', (e) => {
    const btns = $$('button', vibeResults);
    const i = btns.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); btns[Math.min(i + 1, btns.length - 1)]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? btns[i - 1] : vibeInput).focus(); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSearch(); vibeInput.focus(); }
  });
  vibeResults.addEventListener('click', (e) => {
    const hit = e.target.closest('[data-pick]');
    if (hit) {
      togglePick(hit.dataset.pick, true);
      closeSearch();
      renderVibes();
      vibeInput.focus();
      return;
    }
    const nw = e.target.closest('[data-new]');
    if (!nw || !nw.dataset.new) return;
    pendingNew = nw.dataset.new.slice(0, 24);
    vibeResults.hidden = true;
    $('#vibe-family-q').textContent = `Wozu gehört „${pendingNew}“?`;
    $('#vibe-family-chips').innerHTML = Object.entries(D.FAMILIES).map(([k, f]) => `<button type="button" class="chip" data-family="${k}" style="--m:${f.rgb}">${esc(f.label)}</button>`).join('');
    vibeFamily.hidden = false;
    $('#vibe-family-chips .chip')?.focus();
  });
  vibeFamily.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    closeSearch();
    vibeInput.focus();
  });
  $('#vibe-family-cancel').addEventListener('click', () => {
    const q = pendingNew;
    vibeFamily.hidden = true;
    pendingNew = null;
    vibeInput.value = q || '';
    vibeInput.focus();
  });
  vibeFamily.addEventListener('click', (e) => {
    const f = e.target.closest('[data-family]');
    if (!f || !pendingNew) return;
    state.myVibes.push({ id: pendingNew, family: f.dataset.family, uses: 0 });
    save();
    togglePick(pendingNew, true);
    closeSearch();
    renderVibes();
    vibeInput.focus();
  });

  /* ------------------------------------------------------------------
     Sheets: Esc, Hintergrund, Schließen-Knopf und Herunterziehen
     schließen ohne zu speichern; Fokus kehrt zum Auslöser zurück.
     ------------------------------------------------------------------ */
  const finishSheet = $('#finish-sheet');
  const progressSheet = $('#progress-sheet');
  let trigger = null;

  function openSheet(dlg) {
    const a = document.activeElement;
    if (a && !a.closest('dialog')) trigger = a;
    dlg.returnValue = '';
    dlg.showModal();
    document.body.classList.add('sheet-open');
  }
  function closeSheet(dlg, value = 'dismiss') { if (dlg.open) dlg.close(value); }

  // Gilt für alle Sheets des Prototyps
  $$('dialog.sheet').forEach((dlg) => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg) closeSheet(dlg); });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(dlg); });
    $$('[data-close]', dlg).forEach((b) => b.addEventListener('click', () => closeSheet(dlg)));
    dlg.addEventListener('close', () => {
      dlg.style.transform = '';
      if ($('dialog[open]')) return;
      document.body.classList.remove('sheet-open');
      if (trigger && document.contains(trigger) && trigger.offsetParent) trigger.focus({ preventScroll: true });
    });

    // Herunterziehen am Kopf schließt das Sheet (Erwartungskonformität mit iOS/Android)
    const head = $('.sheet-head', dlg);
    let start = null;
    head.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || matchMedia('(min-width: 960px)').matches) return;
      start = e.clientY; head.setPointerCapture(e.pointerId); dlg.classList.add('is-dragging');
    });
    head.addEventListener('pointermove', (e) => {
      if (start === null) return;
      dlg.style.transform = `translateY(${Math.max(0, e.clientY - start)}px)`;
    });
    const end = (e) => {
      if (start === null) return;
      const dy = e.clientY - start; start = null; dlg.classList.remove('is-dragging');
      if (dy > 90) closeSheet(dlg); else dlg.style.transform = '';
    };
    head.addEventListener('pointerup', end);
    head.addEventListener('pointercancel', end);
  });

  /* ------------------------------------------------------------------
     Buch beenden
     ------------------------------------------------------------------ */
  function collectFinish() {
    const qp = $('#quote-page').value;
    return {
      rating: stars.rating.get(),
      sub: { style: stars.style.get(), plot: stars.plot.get(), characters: stars.characters.get() },
      moods: selectedMoods(),
      note: $('#note').value.trim(),
      comment: $('#comment').value.trim(),
      quote: $('#quote').value.trim(),
      quotePage: qp ? Math.min(BOOK.pages, Math.max(1, Math.round(+qp))) : null,
      finishedAt: $('#finished-at').value || todayIso(),
    };
  }
  const hasContent = (d) => !!(d.rating || d.moods.length || d.note || d.comment || d.quote || d.sub.style || d.sub.plot || d.sub.characters);

  function fillFinish(e) {
    stars.rating.set(e.rating || 0);
    stars.style.set(e.sub?.style || 0);
    stars.plot.set(e.sub?.plot || 0);
    stars.characters.set(e.sub?.characters || 0);
    updateRatingOut();
    $('#sub-ratings').open = !!(e.sub && (e.sub.style || e.sub.plot || e.sub.characters));
    setMoods(e.moods || []);
    vibeInput.value = '';
    $('#note').value = e.note || '';
    $('#comment').value = e.comment || '';
    $('#quote').value = e.quote || '';
    $('#quote-page').value = e.quotePage || '';
    $('#quote-field').open = !!e.quote;
    $('#finished-at').max = todayIso();
    $('#finished-at').min = state.startedAt.slice(0, 10);
    $('#finished-at').value = e.finishedAt || todayIso();
  }

  function openFinish() {
    const editing = isDone();
    $('#finish-title').textContent = editing ? 'Erlebnis bearbeiten' : 'Buch beenden';
    $('#finish-desc').textContent = BOOK.title;
    $('#finish-submit').textContent = editing ? 'Änderungen speichern' : 'Als gelesen speichern';
    // Fehler vermeiden: Wer früh beendet, erfährt vorher, was passiert
    const notice = $('#finish-notice');
    const early = !editing && pct(state.page) < EARLY_FINISH_BELOW * 100;
    notice.hidden = !early;
    notice.textContent = early ? `Du bist bei ${posLabel(state.page)}. Beim Speichern gilt das Buch als ganz gelesen. Abbrechen geht jederzeit.` : '';
    $('#reopen').hidden = !editing;
    $('#quote-page-hint').textContent = '';
    fillFinish(finishDraft || state.entry || {});
    openSheet(finishSheet);
    stars.rating.input.focus({ preventScroll: true });
    $('.sheet-body', finishSheet).scrollTop = 0;
  }

  // Fehler korrigieren statt still verwerfen: Seite der Lieblingsstelle prüfen
  $('#quote-page').addEventListener('change', () => {
    const el = $('#quote-page');
    const v = Math.round(+el.value);
    const hint = $('#quote-page-hint');
    if (el.value && (v < 1 || v > BOOK.pages)) {
      el.value = Math.min(BOOK.pages, Math.max(1, v));
      hint.textContent = `Das Buch hat Seite 1 bis ${BOOK.pages}. Auf Seite ${el.value} gesetzt, du kannst sie anpassen.`;
    } else hint.textContent = '';
  });

  // Kontrolle und Rückweg: „gelesen“ ist keine Einbahnstraße
  $('#reopen-btn').addEventListener('click', () => {
    const before = snapshot();
    state.status = 'reading';
    state.page = state.entry?.pageBefore ?? state.page;
    finishDraft = state.entry;
    state.entry = null;
    save();
    closeSheet(finishSheet, 'save');
    render();
    window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
    toast(`Wieder „Gerade am Lesen“ · ${posLabel(state.page)}`, { undo: () => { state = before; finishDraft = null; save(); render(); } });
  });

  finishSheet.addEventListener('close', () => {
    if (finishSheet.returnValue === 'save') return;
    const d = collectFinish();
    const saved = state.entry ? Object.fromEntries(Object.keys(d).map((k) => [k, state.entry[k]])) : null;
    const changed = !saved || JSON.stringify(d) !== JSON.stringify(saved);
    if (hasContent(d) && changed) {
      finishDraft = d;
      toast('Entwurf behalten. Beim nächsten Öffnen ist alles wieder da.');
    } else {
      finishDraft = null;
    }
  });

  $('#finish-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const before = snapshot();
    const wasDone = isDone();
    if (!wasDone) revealFrom = state.page;
    state.entry = { ...collectFinish(), pageBefore: wasDone ? state.entry?.pageBefore ?? state.page : state.page };
    if (!wasDone) state.entry.moods.forEach((m) => { const v = state.myVibes.find((x) => x.id === m); if (v) v.uses += 1; });
    state.status = 'read';
    state.page = BOOK.pages;
    state.updatedAt = new Date().toISOString();
    finishDraft = null;
    save();
    closeSheet(finishSheet, 'save');
    render();
    const mem = $('#memory');
    mem.classList.remove('is-fresh'); void mem.offsetWidth; mem.classList.add('is-fresh');
    // Von „Heute“ aus beendet: das festgehaltene Erleben erscheint auf der Buchseite
    if (!onBookView()) location.hash = '#/buch/secret-history';
    else if (!wasDone) window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
    // Ende des Ablaufs klar markieren: Abschluss, Ergebnis, nächster Schritt
    toast(wasDone ? 'Änderungen gespeichert' : 'Geschafft! Als gelesen gespeichert', {
      undo: () => { state = before; revealFrom = null; save(); render(); },
    });
  });

  /* ------------------------------------------------------------------
     Lesestand (Seiten oder Prozent, je nach Ausgabe)
     ------------------------------------------------------------------ */
  const pInput = $('#progress-input');
  const pRange = $('#progress-range');
  const pHint = $('#progress-hint');
  const unitMax = () => (kindle() ? 100 : BOOK.pages);
  const toUnit = (page) => (kindle() ? pct(page) : page);
  const fromUnit = (v) => (kindle() ? Math.round((v / 100) * BOOK.pages) : v);
  function clubVisibility(page) {
    let threshold = `Seite ${page}`;
    if (kindle()) {
      const percent = pct(page);
      // Nach einem Editionswechsel darf gerundeter Fortschritt keinen zu frühen Zugriff versprechen.
      threshold = `${fromUnit(percent) < page ? percent + 1 : percent} %`;
    }
    return `Clubbeitrag – für Mitglieder sichtbar ab ${threshold}`;
  }

  function syncProgress(raw, { fromTyping = false } = {}) {
    const max = unitMax();
    let v = Math.round(+raw || 0);
    let warn = '';
    if (v > max) { warn = kindle() ? 'Mehr als 100 % geht nicht.' : `Das Buch hat ${BOOK.pages} Seiten.`; v = max; }
    if (v < 0) v = 0;
    if (!fromTyping || warn) pInput.value = v;
    pRange.value = v;
    pRange.style.setProperty('--fill', `${(v / max) * 100}%`);
    $('#progress-comment-label').textContent = clubVisibility(fromUnit(v));
    $('#step-down').disabled = v <= 0;
    $('#step-up').disabled = v >= max;
    const end = v >= max;
    const left = kindle() ? `noch ${max - v} %` : `noch ${plural(max - v, 'Seite', 'Seiten')}`;
    pHint.className = `hint hint-center${warn ? ' is-warn' : end ? ' is-end' : ''}`;
    pHint.textContent = warn || (end ? 'Letzte Seite erreicht.' : left);
    $('#progress-submit').textContent = noteMode ? 'Notiz speichern' : end && !isDone() ? 'Weiter: Buch beenden' : 'Speichern';
    if (noteMode && !warn) { pHint.className = 'hint hint-center'; pHint.textContent = ''; }
  }

  let noteMode = false;
  function openProgress({ focusNote = false } = {}) {
    noteMode = focusNote;
    const max = unitMax();
    pInput.max = max; pRange.max = max;
    pInput.setAttribute('aria-label', kindle() ? 'Prozent gelesen' : 'Aktuelle Seite');
    $('#step-down').setAttribute('aria-label', kindle() ? 'Ein Prozent weniger' : 'Eine Seite zurück');
    $('#step-up').setAttribute('aria-label', kindle() ? 'Ein Prozent mehr' : 'Eine Seite weiter');
    $('#stepper-prefix').textContent = kindle() ? '' : 'S.';
    $('#stepper-suffix').textContent = kindle() ? '%' : `von ${BOOK.pages}`;
    $('#progress-sheet-title').textContent = focusNote ? 'Notiz hinzufügen' : 'Lesestand eintragen';
    $('#progress-sheet-sub').textContent = focusNote ? `Zu welcher ${kindle() ? 'Stelle' : 'Seite'}? Dein Lesestand bleibt unverändert.` : '';
    $('#progress-note').value = '';
    $('#progress-comment').value = '';
    syncProgress(toUnit(state.page));
    openSheet(progressSheet);
    // Tastatur nur dort automatisch öffnen, wo sie nichts verdeckt
    if (focusNote) $('#progress-note').focus();
    else if (matchMedia('(pointer: fine)').matches) { pInput.focus(); pInput.select(); }
    else $('.sheet-body', progressSheet).scrollTop = 0;
  }
  pInput.addEventListener('input', () => { if (pInput.value !== '') syncProgress(pInput.value, { fromTyping: true }); });
  pInput.addEventListener('blur', () => { if (pInput.value === '') syncProgress(0); });
  pRange.addEventListener('input', () => syncProgress(pRange.value));
  $$('[data-delta]', progressSheet).forEach((b) => b.addEventListener('click', () => syncProgress(+pInput.value + +b.dataset.delta)));

  $('#progress-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const before = snapshot();
    const v = Math.max(0, Math.min(unitMax(), Math.round(+pInput.value || 0)));
    const page = fromUnit(v);
    const note = $('#progress-note').value.trim();
    const comment = $('#progress-comment').value.trim();
    if (noteMode && !note && !comment) { $('#progress-note').focus(); pHint.className = 'hint hint-center is-warn'; pHint.textContent = 'Beide Felder sind noch leer. Schreib ein paar Worte oder brich ab.'; return; }
    closeSheet(progressSheet, 'save');
    const newPage = noteMode || isDone() ? state.page : page;
    if (newPage > state.page) revealFrom = state.page;
    state.page = newPage;
    if (!noteMode) state.updatedAt = new Date().toISOString();
    const now = Date.now();
    const added = [[note, 'private'], [comment, 'club']].filter(([t]) => t)
      .map(([text, visibility], i) => ({ id: `n${now + i}`, page, date: new Date().toISOString(), text, visibility }));
    state.notes.push(...added);
    save();
    render();
    if (!noteMode && page >= BOOK.pages && !isDone()) { openFinish(); return; }
    flash(noteMode && added.length ? document.getElementById(added[0].id) : $('#progress-value-row'));
    const what = noteMode ? `${added.length === 2 ? '2 Notizen' : 'Notiz'} zu ${posLabel(page)} gespeichert` : `Lesestand gespeichert · ${posLabel(page)}`;
    toast(what, { undo: () => { state = before; revealFrom = null; save(); render(); } });
  });

  // Sofortiges Feedback direkt am geänderten Element
  function flash(el) {
    if (!el) return;
    el.classList.remove('is-updated'); void el.offsetWidth; el.classList.add('is-updated');
  }

  /* ------------------------------------------------------------------
     Rückmeldung: Toast nur bei Speichern (mit Rückgängig) oder
     wenn die Wirkung nicht auf dem Bildschirm sichtbar ist.
     Er pausiert, solange Maus oder Fokus darauf liegen (Kontrolle).
     ------------------------------------------------------------------ */
  const toastEl = $('#toast');
  let toastTimer;
  let toastMs = 0;
  function toast(text, { undo } = {}) {
    clearTimeout(toastTimer);
    $('#toast-text').textContent = text;
    const btn = $('#toast-btn');
    btn.hidden = !undo;
    btn.onclick = () => { hideToast(); undo(); };
    toastEl.hidden = false;
    toastMs = undo ? 8000 : 4000;
    toastTimer = setTimeout(hideToast, toastMs);
  }
  function hideToast() { toastEl.hidden = true; }
  const pauseToast = () => clearTimeout(toastTimer);
  const resumeToast = () => { clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, 3000); };
  toastEl.addEventListener('pointerenter', pauseToast);
  toastEl.addEventListener('pointerleave', resumeToast);
  toastEl.addEventListener('focusin', pauseToast);
  toastEl.addEventListener('focusout', resumeToast);

  /* ------------------------------------------------------------------
     Darstellung
     ------------------------------------------------------------------ */
  function render() {
    const done = isDone();
    const page = done ? BOOK.pages : state.page;
    document.body.dataset.state = done ? 'done' : 'reading';

    $('#crumb-shelf').textContent = done ? 'Gelesen' : 'Gerade am Lesen';
    $('#status-text').textContent = done ? `Gelesen am ${fmtDate(state.entry.finishedAt)}` : '';

    // Lesestand
    $('#progress-title').textContent = done ? 'Lesestand im Club' : 'Dein Lesestand';
    $('#progress-value').textContent = posLabel(page);
    $('#progress-of').textContent = kindle() ? 'gelesen auf dem Kindle' : `von ${BOOK.pages}`;
    const days = Math.max(1, Math.round((new Date(done ? state.entry.finishedAt : Date.now()) - new Date(state.startedAt)) / DAY));
    $('#progress-since').textContent = done
      ? `Wo die Performative Classics Yappers stehen und was ihr unterwegs festgehalten habt.`
      : `Begonnen am ${fmtDate(state.startedAt)} · zuletzt eingetragen ${relDay(state.updatedAt)}`;
    if (done) $('#memory-span').textContent = `In ${days} Tagen gelesen · beendet am ${fmtDate(state.entry.finishedAt)}`;
    $$('input[name="edition"]').forEach((r) => { r.checked = r.value === state.edition; });

    renderTrail(page);
    renderMembers(page);
    renderPosts(page);
    renderNotes();
    renderMemory();
    renderGoal();

    const want = $('#want-btn');
    const wanted = state.stack.includes('bunny');
    want.setAttribute('aria-pressed', String(wanted));
    $('span', want).textContent = wanted ? 'Liegt auf deinem Stapel' : 'Auf meinen Stapel';
    $('use', want).setAttribute('href', wanted ? '#i-check' : '#i-plus');

    $$('input[name="rsvp"]').forEach((r) => { r.checked = r.value === state.rsvp; });
    const mp = meetingParts(D.CLUBS.pcy.meeting.date);
    $('#book-meeting-date').innerHTML = `<span>${mp.dow}</span><strong>${mp.day}</strong><span>${mp.mon}</span>`;
    $('#book-meeting-when').textContent = mp.when;
    updateCta();
  }

  // Kalenderblatt und Kurzform für Treffen, z. B. „Do, 26. Nov, 19:30“
  function meetingParts(iso) {
    const d = new Date(iso);
    const dow = d.toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '');
    const mon = d.toLocaleDateString('de-DE', { month: 'short' }).replace('.', '');
    const time = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    return { dow, day: d.getDate(), mon, time, when: `${dow}, ${d.getDate()}. ${mon}, ${time}` };
  }

  const memberPage = (m, myPage) => (m.me ? myPage : m.page);

  function renderTrail(myPage) {
    const myPct = pct(myPage);
    $('#trail-read').style.width = `${myPct}%`;
    const ahead = $('#trail-ahead');
    ahead.hidden = myPage >= BOOK.pages;
    ahead.style.left = `${myPct}%`;

    // Nahe beieinanderliegende Avatare werden gestapelt statt überdeckt
    const sorted = MEMBERS.map((m) => ({ m, x: pct(memberPage(m, myPage)) })).sort((a, b) => a.x - b.x || (a.m.me ? -1 : 1));
    let prev = -99, stack = 0, maxStack = 0;
    sorted.forEach((o) => { stack = o.x - prev < 7 ? stack + 1 : 0; o.stack = stack; prev = o.x; maxStack = Math.max(maxStack, stack); });
    const row = $('#trail-members');
    row.style.setProperty('--max-stack', maxStack);
    row.innerHTML = sorted.map(({ m, x, stack: s }) => `
      <span class="trail-member${m.me ? ' is-me' : ''}" data-link="m-${m.id}" style="--x:${x};--c:${m.color};--stack:${s}">
        ${avatar(m)}
      </span>`).join('');

    const marks = [
      ...state.notes.map((n) => ({ id: n.id, page: n.page, kind: 'note', label: `Deine Notiz ${posText(n.page)}` })),
      ...allPosts().filter((q) => q.page <= myPage && !q.mine).map((q) => ({ id: q.id, page: q.page, kind: 'post', label: `Kommentar von ${member(q.who).name} ${posText(q.page)}` })),
    ];
    $('#trail-marks').innerHTML = marks.map((k) => `<button type="button" class="mark" style="--x:${pct(k.page)}" data-link="${k.id}" aria-label="${esc(k.label)} anzeigen">${dot(k.kind)}</button>`).join('');
  }

  function renderMembers(myPage) {
    const list = [...MEMBERS].sort((a, b) => memberPage(b, myPage) - memberPage(a, myPage));
    $('#members').innerHTML = list.map((m) => {
      const page = memberPage(m, myPage);
      const done = page >= BOOK.pages;
      const where = done ? '✓ Durch' : posLabel(page);
      const details = [
        done && !m.me ? `fertig vor ${m.finishedDaysAgo} Tagen` : '',
        m.match ? `<span class="match">${m.match} % Match</span>` : '',
      ].filter(Boolean).join(' · ');
      return `
        <li><a class="member" href="${m.me ? '#/profil' : `#/person/${m.id}`}" data-link="m-${m.id}">
          ${avatar(m)}
          <div class="member-info">
            <p class="member-name">${esc(m.name)}${m.me ? ' <span class="sub">(du)</span>' : ''}</p>
            ${details ? `<p class="sub">${details}</p>` : ''}
          </div>
          <span class="member-state${done ? ' is-done' : ''}">${where}</span>
        </a></li>`;
    }).join('');
  }

  // Für den Club freigegebene Notizen sind zugleich Kommentare in der Diskussion
  function allPosts() {
    const shared = state.notes.filter((n) => n.visibility === 'club')
      .map((n) => ({ id: `c-${n.id}`, who: 'lea', page: n.page, date: n.date, text: n.text, mine: true }));
    const mine = state.entry?.comment
      ? [{ id: 'p-mine', who: 'lea', page: BOOK.pages, date: new Date(`${state.entry.finishedAt}T21:00`).toISOString(), text: state.entry.comment, mine: true }]
      : [];
    return [...POSTS, ...shared, ...mine].sort((a, b) => a.page - b.page || new Date(a.date) - new Date(b.date));
  }

  function renderPosts(myPage) {
    const posts = allPosts();
    const visible = posts.filter((q) => q.page <= myPage);
    const hidden = posts.filter((q) => q.page > myPage);
    $('#talk-sub').textContent = myPage >= BOOK.pages ? 'Du bist durch. Alle Kommentare sind offen.' : '';

    const fresh = revealFrom === null ? [] : visible.filter((q) => q.page > revealFrom && !q.mine).map((q) => q.id);
    revealFrom = null;
    let html = fresh.length
      ? `<li class="unlock entry is-new"><svg class="ic ic-sm" aria-hidden="true"><use href="#i-sparkle"/></svg>${plural(fresh.length, 'neuer Kommentar', 'neue Kommentare')} freigeschaltet</li>`
      : '';
    html += visible.map((q) => {
      const m = member(q.who);
      return `
        <li class="entry is-post${q.mine ? ' is-mine' : ''}${fresh.includes(q.id) || q.id === 'p-mine' ? ' is-new' : ''}" id="${q.id}" data-link="${q.id}">
          ${dot('post')}
          <p class="entry-meta">${avatar(m)}<strong>${q.mine ? 'Du' : esc(m.name)}</strong><span class="page-tag">${posLabel(q.page)}</span>${relDay(q.date)}</p>
          <p class="entry-text">${esc(q.text)}</p>
        </li>`;
    }).join('');
    if (hidden.length) {
      const from = hidden[0].page;
      html += `
        <li class="locked">
          <svg class="ic" aria-hidden="true"><use href="#i-lock"/></svg>
          <p>${plural(hidden.length, 'weiterer Kommentar', 'weitere Kommentare')} ab ${posLabel(from)}. Sie öffnen sich, sobald du dort bist: noch ${distance(myPage, from)}.</p>
        </li>`;
    }
    $('#posts').innerHTML = html;
  }

  function renderNotes() {
    const notes = [...state.notes].sort((a, b) => a.page - b.page);
    $('#notes').innerHTML = notes.length
      ? notes.map((n) => {
        const shared = n.visibility === 'club';
        return `
        <li class="entry is-note" id="${n.id}" data-link="${n.id}">
          ${dot('note')}
          <p class="entry-meta"><span class="page-tag">${posLabel(n.page)}</span>${relDay(n.date)}
            <button class="vis-tag${shared ? ' is-shared' : ''}" type="button" data-toggle-vis="${n.id}" aria-label="${shared ? 'Für die Performative Classics Yappers sichtbar' : 'Nur für dich sichtbar'}. Tippen zum Ändern."><svg class="ic" aria-hidden="true"><use href="#i-${shared ? 'users' : 'lock'}"/></svg>${shared ? 'Club' : 'Nur ich'}</button></p>
          <p class="entry-text">${esc(n.text)}</p>
          <div class="entry-actions"><button class="icon-btn" type="button" data-delete-note="${n.id}" aria-label="Notiz ${posText(n.page)} löschen"><svg class="ic" aria-hidden="true"><use href="#i-trash"/></svg></button></div>
        </li>`;
      }).join('')
      : '<li class="empty">Zu diesem Buch hast du noch keine Notizen.</li>';
  }

  // Löschen ohne Rückfrage, dafür mit Rückgängig (Fehler korrigieren statt bestrafen)
  $('#notes').addEventListener('click', (e) => {
    const vis = e.target.closest('[data-toggle-vis]');
    if (vis) {
      const before = snapshot();
      const n = state.notes.find((x) => x.id === vis.dataset.toggleVis);
      n.visibility = n.visibility === 'club' ? 'private' : 'club';
      save(); render();
      $(`[data-toggle-vis="${n.id}"]`)?.focus({ preventScroll: true });
      toast(n.visibility === 'club' ? clubVisibility(n.page) : `Notiz zu ${posLabel(n.page)} ist jetzt privat`, { undo: () => { state = before; save(); render(); } });
      return;
    }
    const btn = e.target.closest('[data-delete-note]');
    if (!btn) return;
    const before = snapshot();
    const n = state.notes.find((x) => x.id === btn.dataset.deleteNote);
    state.notes = state.notes.filter((x) => x !== n);
    save(); render();
    toast(`Notiz zu ${posLabel(n.page)} gelöscht`, { undo: () => { state = before; save(); render(); flash(document.getElementById(n.id)); } });
  });

  function renderMemory() {
    const e = state.entry;
    if (!isDone() || !e) return;

    const r = $('#memory-rating');
    r.hidden = !e.rating;
    r.innerHTML = e.rating ? `
      <span class="stars-static" role="img" aria-label="${dec(e.rating)} von 5 Sternen">
        <span class="stars-row stars-base">${starIcons()}</span><span class="stars-row stars-fill">${starIcons()}</span>
      </span>
      <span class="memory-score" aria-hidden="true">${dec(e.rating)}</span><span class="memory-word">${ratingWord(e.rating)}</span>` : '';
    if (e.rating) setStarFill($('.stars-static', r), e.rating);

    const names = { style: 'Schreibstil', plot: 'Handlung', characters: 'Figuren' };
    const subs = Object.entries(e.sub || {}).filter(([, v]) => v);
    $('#memory-sub').hidden = !subs.length;
    $('#memory-sub').innerHTML = subs.map(([k, v]) => `<li>${names[k]} <strong>${dec(v)}</strong></li>`).join('');

    $('#memory-moods').hidden = !(e.moods || []).length;
    $('#memory-moods').innerHTML = (e.moods || []).map((m) => `<li style="--m:${moodRgb(m)}">${esc(m)}</li>`).join('');

    const q = $('#memory-quote');
    q.hidden = !e.quote;
    q.innerHTML = e.quote ? `„${esc(e.quote)}“${e.quotePage ? `<cite>Seite ${e.quotePage}</cite>` : ''}` : '';

    const texts = [[e.note, 'lock', 'Nur für dich'], [e.comment, 'users', 'Mit dem Club geteilt']].filter(([t]) => t);
    $('#memory-notes').hidden = !texts.length;
    $('#memory-notes').innerHTML = texts.map(([t, ic, label]) => `
      <div class="memory-note"><p class="memory-note-vis"><svg class="ic ic-sm" aria-hidden="true"><use href="#i-${ic}"/></svg>${label}</p><p>${esc(t)}</p></div>`).join('');

    $('#memory-empty').hidden = hasContent({ ...e, sub: e.sub || {}, moods: e.moods || [] });
  }

  // Ein Buch zählt so viel, wie es Seiten hat (Gegenmittel zur unerwünschten Praktik „kurze Bücher für die Challenge“)
  // Gleiche Karte wie auf „Heute“ und im Profil, gebaut in core.js
  function renderGoal() {
    $('#goal').innerHTML = window.App?.goalInner?.() || '';
  }

  /* ------------------------------------------------------------------
     Linking & Brushing (Card 2007): Markierung auf der Lesespur
     ↔ Eintrag in der Liste, Avatar ↔ Mitglied
     ------------------------------------------------------------------ */
  const link = (id, on) => $$(`[data-link="${CSS.escape(id)}"]`).forEach((el) => el.classList.toggle('is-linked', on));
  const linkEvents = [['pointerover', true], ['focusin', true], ['pointerout', false], ['focusout', false]];
  linkEvents.forEach(([ev, on]) => document.addEventListener(ev, (e) => {
    const el = e.target.closest?.('[data-link]');
    if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) link(el.dataset.link, on);
  }));
  $('#trail-marks').addEventListener('click', (e) => {
    const mark = e.target.closest('.mark');
    const target = mark && document.getElementById(mark.dataset.link);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
    link(mark.dataset.link, true);
    setTimeout(() => link(mark.dataset.link, false), 1800);
  });

  /* ------------------------------------------------------------------
     Weitere Interaktionen
     ------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-action]');
    if (!a) return;
    if (a.dataset.action === 'finish') openFinish();
    if (a.dataset.action === 'progress') openProgress();
    if (a.dataset.action === 'note') openProgress({ focusNote: true });
  });

  // Direkte Manipulation: die Wirkung ist sofort sichtbar, daher kein Toast
  $$('input[name="edition"]').forEach((r) => r.addEventListener('change', () => { state.edition = r.value; save(); render(); }));
  $$('input[name="rsvp"]').forEach((r) => r.addEventListener('change', () => { state.rsvp = r.value; save(); }));
  $('#want-btn').addEventListener('click', () => { toggleStack('bunny'); });
  function toggleStack(id) {
    const on = state.stack.includes(id);
    state.stack = on ? state.stack.filter((x) => x !== id) : [id, ...state.stack];
    save(); render();
    return !on;
  }

  /* Mobil: Aktionsleiste in der Daumenzone nur, wenn die Aktionen der Karte nicht sichtbar sind (keine Dopplung) */
  const cta = $('#cta-bar');
  let actionsVisible = true;
  function updateCta() {
    const show = onBookView() && !isDone() && !actionsVisible;
    cta.classList.toggle('is-visible', show);
    cta.setAttribute('aria-hidden', String(!show));
    $$('button', cta).forEach((b) => { b.tabIndex = show ? 0 : -1; });
    document.body.classList.toggle('cta-on', show);
  }
  new IntersectionObserver(([en]) => { actionsVisible = en.isIntersecting; updateCta(); }, { rootMargin: '0px 0px -140px 0px' })
    .observe($('#progress-actions'));

  /* Desktop: ist die Seitenspalte höher als das Fenster, klebt ihr unteres Ende */
  const aside = $('.book-aside');
  const fitAside = () => aside.style.setProperty('--aside-top', `${Math.min(90, window.innerHeight - aside.offsetHeight - 24)}px`);
  window.addEventListener('resize', fitAside);
  new ResizeObserver(fitAside).observe(aside);

  /* Echte Cover: schlägt das Laden fehl (offline), bleibt das gezeichnete Ersatz-Cover sichtbar */
  $$('.cover-img').forEach((img) => {
    const drop = () => img.remove();
    const show = () => img.classList.add('is-loaded');
    if (img.complete) { if (img.naturalWidth) show(); else drop(); }
    else { img.addEventListener('load', show); img.addEventListener('error', drop); }
  });

  /* Graustufen-Probe für die Präsentation: index.html?grau */
  if (new URLSearchParams(location.search).has('grau')) document.documentElement.classList.add('is-gray');


  /* Gemeinsame Schnittstelle für die übrigen Screens */
  window.LM = {
    get state() { return state; },
    save, snapshot, toast, flash, render, updateCta, toggleStack, openProgress, openFinish, openSheet, closeSheet,
    restore(s) { state = s; save(); render(); },
    reset() { state = defaults(); finishDraft = null; revealFrom = null; save(); render(); },
    isDone, pct, posLabel, posText, distance, clubVisibility, allPosts, ratingWord, relDay, fmtDate, esc, dec, num, plural, moodRgb, starIcons, setStarFill, avatar, kindle, dot, meetingParts,
    GOAL,
  };

  render();
})();
