/* Agenda des réservations – interface inspirée de Google Agenda.
 * Pilotes : consultation seule (lien secret). Administrateur connecté : création / modification. */
(function () {
  var C = window.fvrCalendar;
  var root = document.getElementById('fvr-calendar');
  if (!root || !C) return;

  var DURATION = 60; // durée affichée d'un vol, en minutes
  var DAYS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var DAYS_LONG = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août',
    'septembre', 'octobre', 'novembre', 'décembre'];
  var MONTHS_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var VIEWS = { day: 'Jour', four: '4 jours', week: 'Semaine', month: 'Mois', list: 'Planning' };
  var VIEW_KEYS = { day: 'J', four: '4', week: 'S', month: 'M', list: 'P' };
  var ICON = {
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    back: '<path d="M20 12H5M11 5l-7 7 7 7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.4 3-5 6-5s5.4 1.6 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c2.6 0 4.4 1.4 5 4"/>',
    plane: '<path d="M3 13l18-7-6 15-3.5-6.5z"/><path d="M11.5 14.5L21 6"/>',
    phone: '<path d="M6.6 3.5l2.6.3 1.3 4-2 1.6a12 12 0 0 0 6.1 6.1l1.6-2 4 1.3.3 2.6c0 1.2-1 2.1-2.2 2.1C10.5 19.5 4.5 13.5 4.5 5.7c0-1.2.9-2.2 2.1-2.2z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    scale: '<path d="M5 20h14l-2-11H7z"/><circle cx="12" cy="6" r="2.2"/>',
    note: '<path d="M5 4h10l4 4v12H5z"/><path d="M8 11h8M8 15h6"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chevron: '<path d="M7 10l5 5 5-5"/>',
    more: '<circle cx="12" cy="5.5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="18.5" r="1.3"/>',
    pilot: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20c.8-4 3.6-6 7-6s6.2 2 7 6"/>',
    block: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
    open: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 12.5v5M9.5 15h5"/>',
    repeat: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 9M20 4v5h-5M20 12a8 8 0 0 1-13.7 5.6L4 15M4 20v-5h5"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    belloff: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/><path d="M4 4l16 16"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    sms: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01"/>',
    wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.3 2.3 2.2 4.2 4.5 4.5l1-1.2 2 .8-.3 1.6c-3.6.4-7.4-3.4-7-7L10.8 8l.8 2z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
  };
  function icon(name, cls) {
    return '<svg class="g-ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + '</svg>';
  }

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem('fvr_cal_' + key);
      localStorage.setItem('fvr_cal_' + key, value);
    } catch (e) { return null; }
  }

  var mq = window.matchMedia('(max-width: 760px)');
  var isPilot = !!C.me && !C.canEdit; // lien personnel d'un pilote
  var state = {
    view: store('view') || (mq.matches ? (C.canEdit ? 'list' : 'day') : 'week'),
    mine: !!C.me && (C.onlyMine || store('mine') !== '0'),
    anchor: C.start || C.today,
    pushOn: false,
    rev: null, sync: 'ok',
    showCancelled: store('cancelled') === '1',
    sidebar: !mq.matches && store('sidebar') !== '0',
    data: null,
    sheet: null,
    dragging: false,
    drag: null
  };
  if (!VIEWS[state.view]) state.view = 'week';

  // ---------- Dates (chaînes AAAA-MM-JJ) ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function toStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(s, n) { var d = toDate(s); d.setDate(d.getDate() + n); return toStr(d); }
  function startOfWeek(s) { var d = toDate(s); return addDays(s, -((d.getDay() + 6) % 7)); }
  function monthGrid(s) {
    var d = toDate(s);
    var first = toStr(new Date(d.getFullYear(), d.getMonth(), 1, 12));
    var last = toStr(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12));
    return [startOfWeek(first), addDays(startOfWeek(last), 6)];
  }
  function longDate(s) { var d = toDate(s); return DAYS_LONG[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function mins(t) { var p = String(t).split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function hhmm(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function nowMinutes() { var n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
  function todayStr() { return toStr(new Date()); }

  function range() {
    if (state.view === 'day') return [state.anchor, state.anchor];
    if (state.view === 'week') { var s = startOfWeek(state.anchor); return [s, addDays(s, 6)]; }
    if (state.view === 'four') return [state.anchor, addDays(state.anchor, 3)];
    if (state.view === 'list') return [state.anchor, addDays(state.anchor, 30)];
    return monthGrid(state.anchor);
  }

  function title() {
    var r = range(), a = toDate(r[0]), b = toDate(r[1]), m = toDate(state.anchor);
    if (state.view === 'month' || state.view === 'list') return MONTHS[m.getMonth()] + ' ' + m.getFullYear();
    if (state.view === 'day') {
      if (mq.matches) return DAYS[m.getDay()] + ' ' + m.getDate() + ' ' + MONTHS_SHORT[m.getMonth()];
      return DAYS_LONG[m.getDay()] + ' ' + m.getDate() + ' ' + MONTHS[m.getMonth()] + ' ' + m.getFullYear();
    }
    if (a.getMonth() === b.getMonth()) return MONTHS[a.getMonth()] + ' ' + a.getFullYear();
    return MONTHS_SHORT[a.getMonth()] + ' – ' + MONTHS_SHORT[b.getMonth()] + ' ' + b.getFullYear();
  }

  // ---------- Utilitaires ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function chf(n) { return 'CHF ' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "'"); }
  // Numéro international : 079… → +4179…, 0033… → +33…
  function intl(p) {
    var d = String(p || '').replace(/[^0-9+]/g, '');
    if (d.indexOf('00') === 0) return '+' + d.slice(2);
    if (d.charAt(0) === '0') return '+41' + d.slice(1);
    return d;
  }
  function shortName(n) {
    var parts = String(n || '').trim().split(/\s+/);
    return parts.length > 1 && parts[0].length > 2 ? parts[0] + ' ' + parts[parts.length - 1].charAt(0) + '.' : n;
  }

  function api(path, params, options) {
    var url = C.api + path;
    params = params || {};
    if (C.token) params.token = C.token;
    var qs = new URLSearchParams(params).toString();
    if (qs) url += (url.indexOf('?') === -1 ? '?' : '&') + qs;
    options = options || {};
    options.headers = options.headers || {};
    options.credentials = 'same-origin';
    // Avec un lien (jeton), pas de nonce WordPress : il expire après 24 h et bloquerait une page restée ouverte
    if (C.nonce && !C.token) options.headers['X-WP-Nonce'] = C.nonce;
    return fetch(url, options).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) throw new Error(data.message || 'Erreur ' + res.status);
        var rev = res.headers.get('X-FVR-Rev');
        // Ma propre modification : la page reste à jour si elle l'était
        if (rev && options.method && options.method !== 'GET' && state.sync === 'ok') state.rev = rev;
        if (data && typeof data === 'object') try { Object.defineProperty(data, '__rev', { value: rev }); } catch (e) {}
        return data;
      });
    });
  }

  function toast(msg, actionLabel, action) {
    document.querySelectorAll('.g-toast').forEach(function (x) { x.parentNode.removeChild(x); });
    var t = document.createElement('div');
    t.className = 'g-toast';
    t.textContent = msg;
    if (actionLabel) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = actionLabel;
      btn.addEventListener('click', function () { t.parentNode && t.parentNode.removeChild(t); action(); });
      t.appendChild(btn);
    }
    document.body.appendChild(t);
    var life = actionLabel ? 6000 : 2600;
    setTimeout(function () { t.classList.add('out'); }, life);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, life + 400);
  }

  // ---------- Données : cache par jour, affichage immédiat, mise à jour en arrière-plan ----------
  var db = { days: {}, bookings: {}, events: {}, blocked: {}, openings: {}, overrides: {}, slots: [], pilots: [], flights: [] };
  var inflight = {};
  var loadingCount = 0;

  function values(o) { return Object.keys(o).map(function (k) { return o[k]; }); }
  function rebuild() {
    state.data = {
      bookings: values(db.bookings), events: values(db.events),
      blocked: Object.keys(db.blocked).map(function (d) { return { date: d, reason: db.blocked[d] }; }),
      openings: values(db.openings), overrides: values(db.overrides), slots: db.slots, pilots: db.pilots, flights: db.flights
    };
  }
  function merge(data) {
    for (var d = data.from; d <= data.to; d = addDays(d, 1)) { db.days[d] = true; delete db.blocked[d]; }
    [db.bookings, db.events].forEach(function (coll) {
      Object.keys(coll).forEach(function (k) { if (coll[k].date >= data.from && coll[k].date <= data.to) delete coll[k]; });
    });
    data.bookings.forEach(function (b) { db.bookings[b.id] = b; });
    (data.events || []).forEach(function (e) { db.events[e.id] = e; });
    data.blocked.forEach(function (x) { db.blocked[x.date] = x.reason || 'Fermé'; });
    (data.openings || []).forEach(function (o) { db.openings[o.id] = o; });
    Object.keys(db.overrides).forEach(function (k) { if (db.overrides[k].date >= data.from && db.overrides[k].date <= data.to) delete db.overrides[k]; });
    (data.overrides || []).forEach(function (o) { db.overrides[o.date + '|' + o.time] = o; });
    db.slots = data.slots;
    db.pilots = data.pilots || [];
    if (data.flights) db.flights = data.flights;
    rebuild();
  }
  function neededRange() {
    var r = range(), from = r[0], to = r[1];
    // Le mini-calendrier affiche le mois : on charge aussi ce mois pour ses indicateurs
    if (state.sidebar) {
      var g = monthGrid(state.anchor);
      if (g[0] < from) from = g[0];
      if (g[1] > to) to = g[1];
    }
    return [from, to];
  }
  function covered(from, to) {
    for (var d = from; d <= to; d = addDays(d, 1)) if (!db.days[d]) return false;
    return true;
  }
  function setLoading(delta) {
    loadingCount = Math.max(0, loadingCount + delta);
    root.classList.toggle('is-loading', loadingCount > 0);
  }
  function fetchRange(from, to, silent) {
    var key = from + '|' + to;
    if (inflight[key]) return inflight[key];
    if (!silent) setLoading(1);
    inflight[key] = api('calendar', { from: from, to: to }).then(function (data) {
      if (state.rev === null && data.__rev) state.rev = data.__rev;
      var before = state.data ? JSON.stringify(sliceOf(from, to)) : null;
      merge(data);
      // Ne redessine que si la période affichée a réellement changé
      var r = neededRange();
      if (!(to < r[0] || from > r[1]) && JSON.stringify(sliceOf(from, to)) !== before) render();
      return data;
    }).finally(function () {
      delete inflight[key];
      if (!silent) setLoading(-1);
    });
    return inflight[key];
  }
  function sliceOf(from, to) {
    var inR = function (x) { return x.date >= from && x.date <= to; };
    return [state.data.bookings.filter(inR), state.data.events.filter(inR), state.data.blocked.filter(inR), state.data.slots, state.data.pilots];
  }
  function prefetch() {
    // Précharge la période précédente et suivante pour une navigation instantanée
    [-1, 1].forEach(function (n) {
      var saved = state.anchor;
      state.anchor = shiftedAnchor(n);
      var r = neededRange();
      state.anchor = saved;
      if (!covered(r[0], r[1])) fetchRange(r[0], r[1], true).catch(function () {});
    });
  }
  // Précharge les périodes voisines un peu plus tard, pour ne pas ralentir l'affichage
  var prefetchTimer;
  function prefetchLater() { clearTimeout(prefetchTimer); prefetchTimer = setTimeout(prefetch, 1500); }
  function load() {
    // Premier affichage : données déjà incluses dans la page
    if (C.initial) {
      merge(C.initial);
      state.rev = C.initialRev || null;
      C.initial = null;
    }
    var r = neededRange();
    if (state.data && covered(r[0], r[1])) {
      render();
      if (!load.first) load.first = true; else fetchRange(r[0], r[1], true).catch(function () {});
      prefetchLater();
      return Promise.resolve();
    }
    load.first = true;
    if (state.data) render(); // affiche déjà la nouvelle période (vide) avec la barre de chargement
    return fetchRange(r[0], r[1], false).then(function () { render(); prefetchLater(); }).catch(function (err) {
      if (!state.data) root.innerHTML = '<p class="g-error">Impossible de charger l\'agenda : ' + esc(err.message) + '</p>';
      else toast('Connexion impossible : ' + err.message);
    });
  }
  // Recharge silencieusement des jours précis (après une modification)
  function refreshDays(dates) {
    dates = dates.filter(Boolean).sort();
    if (!dates.length) return Promise.resolve();
    return fetchRange(dates[0], dates[dates.length - 1], true).then(function () { render(); });
  }

  function isMine(b) { return !!C.me && ((b.pilots || []).indexOf(C.me.id) !== -1 || b.requested_by === C.me.id); }
  function visible() {
    return state.data.bookings.filter(function (b) {
      return (state.showCancelled || b.status !== 'cancelled') && (!state.mine || isMine(b));
    });
  }
  function pilotsById() {
    var m = {};
    (state.data.pilots || []).forEach(function (p) { m[p.id] = p; });
    return m;
  }
  // « Tristan, Maël, à définir » ; « Toi » pour le pilote qui consulte son lien
  function pilotLabel(b) {
    var byId = pilotsById();
    var seats = b.pilots && b.pilots.length ? b.pilots : [];
    if (!seats.length || !(state.data.pilots || []).length) return '';
    return seats.map(function (id) {
      if (!id || !byId[id]) return '<em class="g-tbd">à définir</em>';
      return C.me && id === C.me.id ? '<strong>Toi</strong>' : esc(byId[id].name);
    }).join(', ');
  }
  function missingPilots(b) { return (b.pilots || []).some(function (id) { return !id; }) && (state.data.pilots || []).length > 0; }
  function byDate() {
    var m = {};
    visible().forEach(function (b) { (m[b.date] = m[b.date] || []).push(b); });
    return m;
  }
  function blockedMap() {
    var m = {};
    state.data.blocked.forEach(function (x) { m[x.date] = x.reason || 'Fermé'; });
    return m;
  }
  function activeSlots() { return state.data.slots.filter(function (s) { return s.active; }); }
  // Créneau ajouté (ponctuel ou récurrent) valable ce jour-là ? weekdays : 1 = lundi … 7 = dimanche
  function openingOn(o, date) {
    if (date < o.from || (o.to && date > o.to) || (o.skip || []).indexOf(date) !== -1) return false;
    if (!o.weekdays) return true;
    var dow = toDate(date).getDay() || 7;
    return o.weekdays.split(',').indexOf(String(dow)) !== -1;
  }
  // Horaires réservables d'un jour : habituels + créneaux ajoutés (places additionnées à la même heure)
  function slotsFor(ds, date) {
    var map = {};
    (ds.slots || []).forEach(function (s) {
      if (s.active && (!s.until || date <= s.until)) map[s.time] = { time: s.time, capacity: s.capacity, added: false };
    });
    (ds.openings || []).forEach(function (o) {
      if (!openingOn(o, date)) return;
      if (map[o.time]) { map[o.time].capacity += o.capacity; map[o.time].extra = true; }
      else map[o.time] = { time: o.time, capacity: o.capacity, added: true };
    });
    // Places modifiées pour ce jour uniquement (0 = fermé)
    (ds.overrides || []).forEach(function (ov) {
      if (ov.date !== date || !map[ov.time]) return;
      map[ov.time].base = map[ov.time].capacity;
      map[ov.time].capacity = ov.capacity;
      map[ov.time].override = true;
    });
    return Object.keys(map).sort().map(function (k) { return map[k]; });
  }
  function paxAt(list, time) {
    return (list || []).reduce(function (n, b) { return n + (b.time === time && b.status !== 'cancelled' ? b.passengers : 0); }, 0);
  }
  function findBooking(id) { return state.data.bookings.filter(function (b) { return b.id === id; })[0]; }

  // Plage horaire affichée : autour des créneaux et des réservations
  function hourRange() {
    var ms = activeSlots().map(function (s) { return mins(s.time); })
      .concat((state.data.openings || []).map(function (o) { return mins(o.time); }));
    visible().forEach(function (b) { ms.push(mins(b.time)); });
    var lo = Math.min.apply(null, ms.concat([8 * 60])), hi = Math.max.apply(null, ms.map(function (m) { return m + DURATION; }).concat([18 * 60]));
    return [Math.max(0, Math.floor(lo / 60)), Math.min(24, Math.ceil(hi / 60))];
  }

  // ---------- Rendu général ----------
  function render() {
    var scrollTop = null;
    var body = root.querySelector('.g-body');
    if (body) scrollTop = body.scrollTop;

    root.className = 'fvr-cal g-app' + (state.sidebar ? ' with-sidebar' : '') + (C.canEdit ? ' can-edit' : ' read-only') +
      (loadingCount > 0 ? ' is-loading' : '');
    root.innerHTML = topbar() +
      '<div class="g-main">' + sidebar() +
      '<div class="g-content' + (state.anim ? ' g-anim-' + state.anim : '') + '">' + filterBar() + content() + '</div></div>' +
      (C.canEdit ? '<button type="button" class="g-fab" data-create aria-label="Créer">' + icon('plus') + '</button>' : '') +
      (isPilot ? '<div class="g-fabs"><button type="button" class="g-fab g-fab-req" data-request>' + icon('plus') + '<span>Demande</span></button>' +
        '<button type="button" class="g-fab g-fab-abs" data-absence>' + icon('block') + '<span>Absence</span></button></div>' : '');

    state.anim = '';
    var nb = root.querySelector('.g-body');
    if (nb) {
      // Aligne les en-têtes de jours avec la grille quand une barre de défilement est visible
      root.querySelector('.g-grid').style.setProperty('--sbw', (nb.offsetWidth - nb.clientWidth) + 'px');
      if (scrollTop !== null) nb.scrollTop = scrollTop;
      else {
        var hr = hourRange(), first = activeSlots()[0];
        var target = first ? mins(first.time) / 60 : hr[0] + 1;
        nb.scrollTop = Math.max(0, (target - hr[0] - 0.5) * hourHeight());
      }
    }
  }

  function compactDay() { return mq.matches && state.view === 'day'; }

  function viewMenu(iconOnly) {
    return '<div class="g-menu-wrap"><button type="button" class="' + (iconOnly ? 'g-icon-btn' : 'g-view-btn') + '" data-menu aria-label="Affichage">' +
      (iconOnly ? icon('more') : VIEWS[state.view] + icon('chevron')) + '</button>' +
      '<div class="g-menu" hidden>' +
      Object.keys(VIEWS).map(function (v) {
        return '<button type="button" data-view="' + v + '"' + (v === state.view ? ' class="on"' : '') + '>' + VIEWS[v] + '<kbd>' + VIEW_KEYS[v] + '</kbd></button>';
      }).join('') +
      '<hr><label><input type="checkbox" data-cancelled' + (state.showCancelled ? ' checked' : '') + '> Afficher les annulées</label>' +
      (C.icsUrl ? '<a href="' + esc(C.icsUrl.replace(/^https?:/, 'webcal:')) + '">' + icon('cal') + ' Ajouter à mon agenda</a>' : '') +
      '</div></div>';
  }

  // ---------- Indicateur « à jour » : vert = à jour, rouge = modifié ailleurs ou hors connexion ; clic = actualiser ----------
  var SYNC_TXT = { ok: 'À jour', stale: 'Pas à jour', off: 'Hors connexion', busy: 'Actualisation…' };
  function syncBtn() {
    return '<button type="button" class="g-sync ' + state.sync + '" data-sync title="' + SYNC_TXT[state.sync] + ' – toucher pour actualiser" aria-label="' + SYNC_TXT[state.sync] + ', actualiser">' +
      '<span class="g-sync-dot"></span>' + icon('repeat') + '<span class="g-sync-txt">' + SYNC_TXT[state.sync] + '</span></button>';
  }
  function setSync(st) {
    state.sync = st;
    root.querySelectorAll('.g-sync').forEach(function (b) {
      b.className = 'g-sync ' + st;
      b.title = SYNC_TXT[st] + ' – toucher pour actualiser';
      b.setAttribute('aria-label', SYNC_TXT[st] + ', actualiser');
      b.querySelector('.g-sync-txt').textContent = SYNC_TXT[st];
    });
  }
  // Recharge tout : oublie le cache des autres périodes et relit la période affichée
  function refreshAll(manual) {
    if (state.sync === 'busy') return;
    setSync('busy');
    var r = neededRange();
    Object.keys(inflight).forEach(function (k) { delete inflight[k]; });
    db.days = {};
    return fetchRange(r[0], r[1], !manual).then(function (data) {
      state.rev = data.__rev || state.rev;
      setSync('ok');
      render();
      prefetch();
      if (manual) toast('Agenda à jour');
    }).catch(function () {
      setSync('off');
      if (manual) toast('Pas de connexion : agenda non actualisé');
    });
  }
  // Vérifie (requête très légère) si quelque chose a changé ailleurs
  var lastCheck = 0;
  function checkRev() {
    if (document.hidden || state.sync === 'busy' || !state.data || Date.now() - lastCheck < 5000) return;
    lastCheck = Date.now();
    api('rev').then(function (d) {
      if (state.rev === null) state.rev = d.rev;
      if (d.rev === state.rev) { if (state.sync !== 'ok') setSync('ok'); return; }
      setSync('stale');
      // Mise à jour automatique si rien n'est en cours de saisie
      if (!state.sheet && !state.dragging) refreshAll(false);
    }).catch(function () { setSync('off'); });
  }

  function topbar() {
    if (compactDay()) {
      return '<header class="g-top g-top-day"><div class="g-progress"></div>' +
        '<button type="button" class="g-icon-btn" data-nav="-1" aria-label="Jour précédent">' + icon('prev') + '</button>' +
        '<label class="g-datepick' + (state.anchor === C.today ? ' is-today' : '') + '"><span>' + esc(title()) + '</span>' +
        '<input type="date" data-datepick value="' + esc(state.anchor) + '" aria-label="Choisir une date"></label>' +
        '<button type="button" class="g-icon-btn" data-nav="1" aria-label="Jour suivant">' + icon('next') + '</button>' +
        '<span class="g-spacer"></span>' +
        (state.anchor !== C.today ? '<button type="button" class="g-today" data-nav="0" aria-label="Aujourd\'hui"><span class="g-today-short">' + toDate(C.today).getDate() + '</span></button>' : '') +
        syncBtn() +
        (C.canEdit ? '<button type="button" class="g-icon-btn" data-search aria-label="Rechercher">' + icon('search') + '</button>' : '') +
        (C.push ? '<button type="button" class="g-icon-btn g-bell' + (state.pushOn ? ' on' : '') + '" data-push aria-label="Notifications">' + icon(state.pushOn ? 'bell' : 'belloff') + '</button>' : '') +
        viewMenu(true) + '</header>';
    }
    return '<header class="g-top"><div class="g-progress"></div>' +
      '<button type="button" class="g-icon-btn" data-toggle-sidebar aria-label="Menu">' + icon('menu') + '</button>' +
      '<div class="g-brand">' + icon('cal', 'g-brand-ic') + '<span>' + esc(C.site || 'Planning') + '</span></div>' +
      '<button type="button" class="g-today" data-nav="0" aria-label="Aujourd\'hui"><span class="g-today-full">Aujourd\'hui</span><span class="g-today-short">' + toDate(C.today).getDate() + '</span></button>' +
      '<div class="g-arrows"><button type="button" class="g-icon-btn" data-nav="-1" aria-label="Précédent">' + icon('prev') + '</button>' +
      '<button type="button" class="g-icon-btn" data-nav="1" aria-label="Suivant">' + icon('next') + '</button></div>' +
      '<h1 class="g-title">' + esc(title()) + '</h1>' +
      '<span class="g-spacer"></span>' +
      (C.canEdit ? '' : '<span class="g-ro">Lecture seule</span>') +
      syncBtn() +
      (C.canEdit || !mq.matches ? '<button type="button" class="g-icon-btn" data-search aria-label="Rechercher">' + icon('search') + '</button>' : '') +
      (C.push ? '<button type="button" class="g-icon-btn g-bell' + (state.pushOn ? ' on' : '') + '" data-push aria-label="Notifications">' + icon(state.pushOn ? 'bell' : 'belloff') + '</button>' : '') +
      viewMenu(false) + '</header>';
  }

  function sidebar() {
    return '<aside class="g-side">' +
      (C.canEdit ? '<button type="button" class="g-create" data-create>' + icon('plus') + '<span>Créer</span></button>' : '') +
      (C.canEdit ? '<button type="button" class="g-side-btn" data-openings>' + icon('open') + '<span>Créneaux disponibles</span></button>' : '') +
      (isPilot ? '<button type="button" class="g-create" data-request>' + icon('plus') + '<span>Demande de réservation</span></button>' +
        '<button type="button" class="g-create" data-absence>' + icon('block') + '<span>Déclarer une absence</span></button>' : '') +
      miniMonth() +
      '<div class="g-legend"><h3>Statuts</h3>' + Object.keys(C.statuses).map(function (k) {
        return '<div><span class="g-dot st-' + k + '"></span>' + esc(C.statuses[k]) + '</div>';
      }).join('') + '</div>' +
      '<label class="g-side-check"><input type="checkbox" data-cancelled' + (state.showCancelled ? ' checked' : '') + '> Afficher les annulées</label>' +
      (C.icsUrl ? '<a class="g-side-link" href="' + esc(C.icsUrl.replace(/^https?:/, 'webcal:')) + '">' + icon('cal') + ' Ajouter à mon agenda</a>' : '') +
      '</aside><div class="g-scrim" data-toggle-sidebar></div>';
  }

  function miniMonth() {
    var g = monthGrid(state.anchor), m = toDate(state.anchor), per = byDate();
    var r = range();
    var h = '<div class="g-mini"><div class="g-mini-head"><span>' + MONTHS[m.getMonth()] + ' ' + m.getFullYear() + '</span>' +
      '<button type="button" class="g-icon-btn sm" data-mini="-1" aria-label="Mois précédent">' + icon('prev') + '</button>' +
      '<button type="button" class="g-icon-btn sm" data-mini="1" aria-label="Mois suivant">' + icon('next') + '</button></div>' +
      '<div class="g-mini-grid">' + ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(function (d) { return '<span class="g-mini-dow">' + d + '</span>'; }).join('');
    for (var d = g[0]; d <= g[1]; d = addDays(d, 1)) {
      var dt = toDate(d);
      var cls = (dt.getMonth() !== m.getMonth() ? ' other' : '') + (d === C.today ? ' today' : '') +
        (d === state.anchor ? ' sel' : '') + (d >= r[0] && d <= r[1] && state.view !== 'month' ? ' inrange' : '') + (per[d] ? ' has' : '');
      h += '<button type="button" class="g-mini-day' + cls + '" data-goto="' + d + '">' + dt.getDate() + '</button>';
    }
    return h + '</div></div>';
  }

  function filterBar() {
    if (!C.me || C.onlyMine) return '';
    return '<div class="g-filter" role="tablist">' +
      '<button type="button" data-mine="1"' + (state.mine ? ' class="on"' : '') + '>' + icon('pilot') + 'Mes vols</button>' +
      '<button type="button" data-mine="0"' + (!state.mine ? ' class="on"' : '') + '>Tous les vols</button></div>';
  }

  function content() {
    if (state.view === 'month') return renderMonth();
    if (state.view === 'list') return renderList();
    var r = range(), days = [];
    for (var d = r[0]; d <= r[1]; d = addDays(d, 1)) days.push(d);
    return renderGrid(days);
  }

  function hourHeight() { return state.view === 'four' ? 88 : state.view === 'day' ? 64 : 52; }

  // ---------- Vue jour / semaine : grille horaire ----------
  // ---------- Événements et places libres ----------
  function eventsOn(ds, date) {
    return (ds.events || []).filter(function (e) { return e.date === date; })
      .sort(function (a, b) { return b.all_day - a.all_day || (a.start < b.start ? -1 : a.start > b.start ? 1 : 0); });
  }
  // Places bloquées par les événements sur un créneau (Infinity = tout est bloqué)
  function eventBlocked(ds, date, time) {
    var s = mins(time), e = s + DURATION, total = 0, evs = eventsOn(ds, date);
    for (var i = 0; i < evs.length; i++) {
      var ev = evs[i];
      if (!ev.all_day && !(mins(ev.start) < e && mins(ev.end) > s)) continue;
      if (ev.blocks <= 0) return Infinity;
      total += ev.blocks;
    }
    return total;
  }
  function slotFree(ds, date, time, cap, excludeId) {
    var slotTimes = slotsFor(ds, date).map(function (s) { return s.time; }), t = mins(time);
    var taken = ds.bookings.reduce(function (n, x) {
      if (x.date !== date || x.status === 'cancelled' || x.id === excludeId) return n;
      // Même heure, ou vol à une autre heure (ex. 11:00) qui chevauche ce créneau (un vol dure 1 h)
      var hit = x.time === time || (slotTimes.indexOf(x.time) === -1 && Math.abs(mins(x.time) - t) < DURATION);
      // La place « je vole aussi » d'une demande de pilote ne prend pas de place du créneau
      return n + (hit ? x.passengers - (x.extra_seats || 0) : 0);
    }, 0);
    var blocked = eventBlocked(ds, date, time);
    return { taken: taken, blocked: blocked, free: blocked === Infinity ? 0 : Math.max(0, cap - taken - blocked) };
  }
  function isFuture(date, time) { return date > C.today || (date === C.today && mins(time) > nowMinutes()); }
  // Créneau ouvert à la réservation ce jour-là (date limite du créneau et période de réservation en ligne)
  function slotOpen(s, date) { return (!s.until || date <= s.until) && (!C.lastDay || date <= C.lastDay); }
  // Créneaux encore réservables d'un jour : [{time, free}]
  function freeSlots(date) {
    if (blockedMap()[date]) return [];
    return slotsFor(state.data, date).filter(function (s) { return isFuture(date, s.time) && slotOpen(s, date); }).map(function (s) {
      return { time: s.time, free: slotFree(state.data, date, s.time, s.capacity).free };
    }).filter(function (x) { return x.free > 0; });
  }
  function blocksLabel(ev) { return ev.blocks > 0 ? ev.blocks + ' place' + (ev.blocks > 1 ? 's' : '') + ' bloquée' + (ev.blocks > 1 ? 's' : '') : 'toutes les places bloquées'; }
  function eventTime(ev) { return ev.all_day ? 'Toute la journée' : ev.start + ' – ' + ev.end; }
  function findEvent(id) { return state.data.events.filter(function (e) { return e.id === id; })[0]; }

  // ---------- Vue jour / semaine : grille horaire ----------
  function layout(items) {
    // Répartit en colonnes les éléments qui se chevauchent (comme Google Agenda)
    var evs = items.slice().sort(function (x, y) { return x.s - y.s || x.order - y.order; });
    var clusters = [], cur = null;
    evs.forEach(function (ev) {
      if (!cur || ev.s >= cur.end) { cur = { items: [], end: 0, cols: [] }; clusters.push(cur); }
      var col = 0;
      while (cur.cols[col] !== undefined && cur.cols[col] > ev.s) col++;
      cur.cols[col] = ev.e;
      ev.col = col;
      cur.items.push(ev);
      cur.end = Math.max(cur.end, ev.e);
    });
    clusters.forEach(function (c) { c.items.forEach(function (ev) { ev.n = c.cols.length; }); });
    return evs;
  }

  function renderGrid(days) {
    var hr = hourRange(), H = hourHeight(), per = byDate(), blocked = blockedMap(), slots = activeSlots();
    var h = '<div class="g-grid' + (days.length === 1 ? ' g-oneday' : '') + (state.view === 'four' ? ' g-four' : '') + '" style="--hour-h:' + H + 'px;--days:' + days.length + '">';
    h += '<div class="g-grid-head"><div class="g-gutter"></div>';
    days.forEach(function (d) {
      var dt = toDate(d), list = per[d] || [];
      var pax = list.reduce(function (n, b) { return n + (b.status === 'cancelled' ? 0 : b.passengers); }, 0);
      h += '<div class="g-dayhead' + (d === C.today ? ' today' : '') + (d < C.today ? ' past' : '') + '">' +
        '<span class="g-dow">' + DAYS[dt.getDay()].replace('.', '') + '</span>' +
        '<button type="button" class="g-dnum" data-goto="' + d + '" data-to-day>' + dt.getDate() + '</button>' +
        (blocked[d] ? '<span class="g-closed">' + esc(blocked[d]) + '</span>' : pax ? '<span class="g-daypax">' + pax + ' pax</span>' : '<span class="g-daypax">&nbsp;</span>') +
        '</div>';
    });
    h += '</div>';
    // Événements « toute la journée »
    var allDay = days.map(function (d) { return eventsOn(state.data, d).filter(function (e) { return e.all_day; }); });
    if (allDay.some(function (l) { return l.length; })) {
      h += '<div class="g-allday"><div class="g-gutter"></div>' + allDay.map(function (l) {
        return '<div class="g-allday-cell">' + l.map(function (e) {
          return '<div class="g-evt-chip" data-event="' + e.id + '" tabindex="0" role="button" title="' + esc(e.title + ' – ' + blocksLabel(e)) + '">⛔ ' + esc(e.title) + '</div>';
        }).join('') + '</div>';
      }).join('') + '</div>';
    }
    h += '<div class="g-body"><div class="g-body-in" style="height:' + ((hr[1] - hr[0]) * H) + 'px">';
    h += '<div class="g-gutter">';
    for (var i = hr[0]; i < hr[1]; i++) h += '<span' + (i === hr[0] ? ' class="first"' : '') + ' style="top:' + ((i - hr[0]) * H) + 'px">' + pad(i) + ':00</span>';
    h += '</div><div class="g-cols">';
    days.forEach(function (d) {
      var list = per[d] || [];
      h += '<div class="g-col' + (blocked[d] ? ' blocked' : '') + (d < C.today ? ' past' : '') + '" data-date="' + d + '">';
      var items = list.map(function (b) { return { kind: 'b', b: b, s: mins(b.time), e: mins(b.time) + DURATION, order: 1 - b.passengers / 100 }; });
      eventsOn(state.data, d).filter(function (e) { return !e.all_day; }).forEach(function (e) {
        items.push({ kind: 'e', ev: e, s: mins(e.start), e: Math.max(mins(e.end), mins(e.start) + 15), order: 0 });
      });
      slotsFor(state.data, d).forEach(function (s) {
        var st = slotFree(state.data, d, s.time, s.capacity);
        // Places libres (administrateur) : bloc cliquable pour réserver
        var manage = C.canEdit && !blocked[d] && isFuture(d, s.time) && slotOpen(s, d);
        if (manage && st.free > 0) {
          items.push({ kind: 'f', time: s.time, free: st.free, added: s.added || s.extra, s: mins(s.time), e: mins(s.time) + DURATION, order: 2 });
        } else if (manage && s.capacity === 0 && s.override) {
          items.push({ kind: 'f', time: s.time, free: 0, closed: true, s: mins(s.time), e: mins(s.time) + DURATION, order: 2 });
        } else if (manage && st.blocked !== Infinity && st.taken > 0) {
          items.push({ kind: 'f', time: s.time, free: 0, full: true, s: mins(s.time), e: mins(s.time) + DURATION, order: 2 });
        }
        if (C.canEdit && st.blocked !== Infinity && st.taken > s.capacity) {
          h += '<div class="g-slot over" style="top:' + ((mins(s.time) / 60 - hr[0]) * H) + 'px;height:' + (DURATION / 60 * H) + 'px"><span>' + st.taken + '/' + s.capacity + '</span></div>';
        }
      });
      // Places libres : colonne entière si le créneau est vide, sinon pastille étroite à droite
      var main = items.filter(function (it) { return it.kind !== 'f'; });
      var ghosts = items.filter(function (it) { return it.kind === 'f'; });
      layout(main);
      var narrow = state.view === 'four' && mq.matches;
      ghosts = ghosts.filter(function (g) {
        g.side = main.some(function (m) { return m.s < g.e && m.e > g.s; });
        return !(narrow && g.side); // 4 jours sur téléphone : pas de pastille latérale, place aux vols
      });
      ghosts.forEach(function (g) {
        if (g.side) main.forEach(function (m) { if (m.s < g.e && m.e > g.s) m.reserve = true; });
      });
      main.concat(ghosts).forEach(function (it) {
        var top = (it.s / 60 - hr[0]) * H, height = Math.max(22, (it.e - it.s) / 60 * H - 3);
        var pos;
        if (it.kind === 'f') {
          pos = ' style="top:' + top + 'px;height:' + height + 'px;' + (it.side ? 'right:2px;width:34px' : 'left:1px;width:calc(100% - 4px)') + '"';
          var label = it.closed ? '<b>' + (it.side ? '×' : 'Fermé') + '</b>' + (it.side ? '' : '<span>ce jour-là</span>')
            : it.full ? '<b>' + (it.side ? '✓' : 'Complet') + '</b>'
            : '<b>+' + (it.side ? '' : ' ') + it.free + '</b>' + (it.side ? '' : '<span>libre' + (it.free > 1 ? 's' : '') + '</span>');
          h += '<button type="button" class="g-ghost' + (it.side ? ' side' : '') + (it.added ? ' added' : '') + (it.closed ? ' closed' : '') + (it.full ? ' full' : '') +
            '" data-free-date="' + d + '" data-free-time="' + it.time + '"' + pos +
            ' title="' + (it.closed ? 'Créneau fermé ce jour-là' : it.full ? 'Complet' : it.free + ' place' + (it.free > 1 ? 's' : '') + ' libre' + (it.free > 1 ? 's' : '')) +
            ' à ' + it.time + ' – réserver, modifier les places, fermer…">' + label + '</button>';
          return;
        }
        var R = !it.reserve ? '0px' : state.view === 'four' ? (mq.matches ? '30px' : '48px') : '38px', w = 1 / it.n;
        pos = ' style="top:' + top + 'px;height:' + height + 'px;left:calc((100% - ' + R + ') * ' + (it.col * w) + ' + 1px);width:calc((100% - ' + R + ') * ' + w + ' - 4px)"';
        if (it.kind === 'e') {
          var e = it.ev;
          h += '<div class="g-evt' + (e.pilot_id ? ' abs' : '') + (C.me && e.pilot_id === C.me.id ? ' mine' : '') + '" data-event="' + e.id + '" tabindex="0" role="button"' + pos + '>' +
            '<b>⛔ ' + esc(e.title) + '</b><span>' + esc(eventTime(e)) + ' · ' + blocksLabel(e) + '</span></div>';
          return;
        }
        var b = it.b;
        h += '<div class="g-ev st-' + esc(b.status) + (height < 40 ? ' short' : '') + (C.me && !isMine(b) ? ' other' : '') + (C.me && isMine(b) ? ' mine' : '') + '" data-id="' + b.id + '"' +
          (C.canEdit ? ' draggable="true"' : '') + ' tabindex="0" role="button"' + pos + '>' +
          '<b>' + esc(b.name) + '</b>' +
          '<span>' + esc(b.time) + ' · ' + b.passengers + ' pax' + (b.weights ? ' · ' + esc(b.weights) + ' kg' : '') + '</span>' +
          (pilotLabel(b) ? '<span class="g-ev-pilots">' + icon('pilot') + pilotLabel(b) + '</span>' : '') +
          '<span class="g-ev-flight">' + esc(b.flight_name) + '</span></div>';
      });
      if (d === todayStr()) {
        var nm = nowMinutes();
        if (nm / 60 > hr[0] && nm / 60 < hr[1]) h += '<div class="g-now" style="top:' + ((nm / 60 - hr[0]) * H) + 'px"></div>';
      }
      h += '</div>';
    });
    return h + '</div></div></div></div>';
  }

  // ---------- Vue mois ----------
  function renderMonth() {
    var g = monthGrid(state.anchor), m = toDate(state.anchor).getMonth(), per = byDate(), blocked = blockedMap();
    var weeks = 0;
    var h = '<div class="g-month"><div class="g-month-head">' + ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'].map(function (d) {
      return '<span>' + d + '</span>';
    }).join('') + '</div><div class="g-month-grid">';
    for (var d = g[0]; d <= g[1]; d = addDays(d, 1)) {
      var dt = toDate(d), list = (per[d] || []).slice().sort(function (a, b) { return a.time < b.time ? -1 : 1; });
      var evs = eventsOn(state.data, d);
      var free = C.canEdit ? freeSlots(d).reduce(function (n, x) { return n + x.free; }, 0) : 0;
      var room = Math.max(1, 3 - evs.length);
      if (dt.getDay() === 1) weeks++;
      h += '<div class="g-mday' + (dt.getMonth() !== m ? ' other' : '') + (blocked[d] ? ' blocked' : '') + '" data-date="' + d + '">' +
        '<button type="button" class="g-mnum' + (d === C.today ? ' today' : '') + '" data-goto="' + d + '" data-to-day>' + dt.getDate() + '</button>' +
        (blocked[d] ? '<span class="g-closed">' + esc(blocked[d]) + '</span>' : '') +
        evs.map(function (e) {
          return '<div class="g-mevt" data-event="' + e.id + '" tabindex="0" role="button">⛔ ' + (e.all_day ? '' : esc(e.start) + ' ') + esc(e.title) + '</div>';
        }).join('') +
        list.slice(0, room).map(function (b) {
          return '<div class="g-mev st-' + esc(b.status) + '" data-id="' + b.id + '" tabindex="0" role="button"><i></i>' +
            '<span class="t">' + esc(b.time) + '</span> <span class="n">' + esc(shortName(b.name)) + '</span> <span class="p">' + b.passengers + '</span></div>';
        }).join('') +
        (list.length > room ? '<button type="button" class="g-more" data-goto="' + d + '" data-to-day>' + (list.length - room) + ' autre' + (list.length - room > 1 ? 's' : '') + '</button>' : '') +
        (free ? '<span class="g-mfree">' + free + ' libre' + (free > 1 ? 's' : '') + '</span>' : '') +
        '</div>';
    }
    return h.replace('g-month-grid">', 'g-month-grid" style="--weeks:' + weeks + '">') + '</div></div>';
  }

  // ---------- Vue planning (liste) ----------
  function renderList() {
    var per = byDate(), blocked = blockedMap(), r = range(), any = false;
    var h = '<div class="g-list">';
    for (var d = r[0]; d <= r[1]; d = addDays(d, 1)) {
      var list = (per[d] || []).slice().sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : a.id - b.id; });
      var evs = eventsOn(state.data, d), free = C.canEdit ? freeSlots(d) : [];
      if (!list.length && !blocked[d] && !evs.length && !free.length && d !== C.today) continue;
      any = true;
      var dt = toDate(d);
      h += '<section class="g-lday' + (d === C.today ? ' today' : '') + '"><button type="button" class="g-ldate" data-goto="' + d + '" data-to-day>' +
        '<b>' + dt.getDate() + '</b><span>' + MONTHS_SHORT[dt.getMonth()] + ', ' + DAYS[dt.getDay()] + '</span></button><div class="g-litems">';
      if (blocked[d]) h += '<div class="g-litem closed">' + (blocked[d] === 'Fermé' ? 'Fermé' : 'Fermé · ' + esc(blocked[d])) + '</div>';
      evs.forEach(function (e) {
        h += '<div class="g-litem g-levt" data-event="' + e.id + '" tabindex="0" role="button"><span class="g-ltime">' + (e.all_day ? 'Jour' : esc(e.start)) + '</span>' +
          '<span class="g-lmain"><b>⛔ ' + esc(e.title) + '</b><small>' + esc(eventTime(e)) + ' · ' + blocksLabel(e) + '</small></span></div>';
      });
      if (!list.length && !blocked[d] && !evs.length && !free.length) h += '<div class="g-litem empty">Aucun vol aujourd\'hui</div>';
      list.forEach(function (b) {
        h += '<div class="g-litem st-' + esc(b.status) + '" data-id="' + b.id + '" tabindex="0" role="button">' +
          '<i class="g-dot st-' + esc(b.status) + '"></i><span class="g-ltime">' + esc(b.time) + '</span>' +
          '<span class="g-lmain"><b>' + esc(b.name) + '</b><small>' + b.passengers + ' pax · ' + esc(b.flight_name) +
          (b.weights ? ' · ' + esc(b.weights) + ' kg' : '') + (b.status !== 'confirmed' ? ' · ' + esc(C.statuses[b.status] || b.status) : '') + '</small>' +
          (pilotLabel(b) ? '<small class="g-lpilots">' + icon('pilot') + pilotLabel(b) + '</small>' : '') + '</span>' +
          (b.phone ? '<a class="g-lcall" href="tel:' + esc(intl(b.phone)) + '" aria-label="Appeler ' + esc(b.name) + '">' + icon('phone') + '</a>' : '') +
          '</div>';
      });
      // Places encore libres : un tap pour réserver
      if (free.length) {
        h += '<div class="g-lfree"><span>Libre</span>' + free.map(function (x) {
          return '<button type="button" data-free-date="' + d + '" data-free-time="' + x.time + '">' + x.time + ' <b>' + x.free + '</b></button>';
        }).join('') + '</div>';
      }
      h += '</div></section>';
    }
    if (!any) h += '<p class="g-empty">Aucune réservation sur les 30 prochains jours.</p>';
    return h + '<button type="button" class="g-list-more" data-list-more>Afficher les 30 jours suivants</button></div>';
  }

  // ---------- Feuille (détail / modification) ----------
  function openSheet(html, cls) {
    closeSheet(true);
    var bg = document.createElement('div');
    bg.className = 'g-sheet-bg fvr-cal';
    bg.innerHTML = '<div class="g-sheet ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(bg);
    document.documentElement.classList.add('g-noscroll');
    state.sheet = { el: bg, dirty: false };
    bg.addEventListener('click', function (e) {
      if (e.target === bg || e.target.closest('[data-close]')) closeSheet();
    });
    requestAnimationFrame(function () { bg.classList.add('in'); });
    return bg;
  }

  function closeSheet(force) {
    if (!state.sheet) return;
    if (!force && state.sheet.dirty && !confirm('Fermer sans enregistrer les modifications ?')) return;
    var el = state.sheet.el;
    el.parentNode.removeChild(el);
    state.sheet = null;
    document.documentElement.classList.remove('g-noscroll');
    // Des changements faits ailleurs attendaient la fermeture de la fiche
    if (state.sync === 'stale') setTimeout(function () { if (!state.sheet) refreshAll(false); }, 300);
  }

  function row(ic, html) { return html ? '<div class="g-row">' + icon(ic) + '<div>' + html + '</div></div>' : ''; }

  function contactButtons(phone, email) {
    var p = intl(phone), h = '';
    if (phone) {
      h += '<a class="g-chipbtn" href="tel:' + esc(p) + '">' + icon('phone') + 'Appeler</a>' +
        '<a class="g-chipbtn" href="sms:' + esc(p) + '">' + icon('sms') + 'SMS</a>' +
        '<a class="g-chipbtn" href="https://wa.me/' + esc(p.replace(/\D/g, '')) + '" target="_blank" rel="noopener">' + icon('wa') + 'WhatsApp</a>';
    }
    if (email) h += '<a class="g-chipbtn" href="mailto:' + esc(email) + '">' + icon('mail') + 'E-mail</a>';
    return h ? '<div class="g-contact">' + h + '</div>' : '';
  }

  function showDetails(b) {
    openSheet('<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button></div>' +
      '<div class="g-sheet-body g-details">' +
      '<div class="g-dtitle"><span class="g-square st-' + esc(b.status) + '"></span><div><h2>' + esc(b.name) + '</h2>' +
      '<p>' + esc(longDate(b.date)) + ' · ' + esc(b.time) + ' – ' + hhmm(mins(b.time) + DURATION) + '</p></div></div>' +
      requestInfo(b) +
      row('tag', esc(C.statuses[b.status] || b.status) + ' · réf. ' + esc(b.reference)) +
      row('people', b.passengers + ' passager' + (b.passengers > 1 ? 's' : '') + (b.weights ? ' · ' + esc(b.weights) + ' kg' : '')) +
      row('plane', esc(b.flight_name)) +
      row('pilot', pilotLabel(b)) +
      row('phone', b.phone ? '<a href="tel:' + esc(intl(b.phone)) + '">' + esc(b.phone) + '</a>' : '') +
      row('chat', esc(b.message)) +
      row('note', esc(b.admin_notes)) +
      contactButtons(b.phone, '') +
      (C.me && b.requested_by === C.me.id && b.status === 'request' ? '<button type="button" class="g-delete" data-req-cancel>' + icon('trash') + 'Retirer ma demande</button>' : '') +
      '</div>', 'g-sheet-details');
    var rc = state.sheet && state.sheet.el.querySelector('[data-req-cancel]');
    if (rc) rc.addEventListener('click', function () {
      if (!confirm('Retirer cette demande ? Les places seront libérées.')) return;
      rc.disabled = true;
      api('pilot/request/' + b.id, null, { method: 'DELETE' }).then(function () {
        closeSheet(true); toast('Demande retirée'); refreshDays([b.date]);
      }).catch(function (err) { rc.disabled = false; toast(err.message); });
    });
  }

  // Horaires proposés : de 8h à 18h, tous les quarts d'heure (+ l'heure actuelle si elle sort de cette plage)
  function timeOptions(current) {
    var list = [];
    for (var m = 8 * 60; m <= 18 * 60; m += 15) list.push(hhmm(m));
    if (current && list.indexOf(current) === -1) { list.push(current); list.sort(); }
    return list.map(function (t) { return '<option' + (t === current ? ' selected' : '') + '>' + t + '</option>'; }).join('');
  }

  function editBooking(b) {
    var isNew = !b.id;
    var flights = state.data.flights || [];
    if (isNew && !b.flight_id && flights.length) {
      var def = flights.filter(function (f) { return f.active; })[0] || flights[0];
      b.flight_id = def.id;
      b.price = def.price * (b.passengers || 1);
    }
    var flightOptions = flights.map(function (f) {
      return '<option value="' + f.id + '" data-price="' + f.price + '"' + (f.id === b.flight_id ? ' selected' : '') + '>' +
        esc(f.name) + ' · ' + chf(f.price) + (f.active ? '' : ' (inactif)') + '</option>';
    }).join('');
    if (!flights.some(function (f) { return f.id === b.flight_id; })) {
      flightOptions = '<option value="0" selected>' + esc(b.flight_name || 'Vol') + '</option>' + flightOptions;
    }

    var bg = openSheet(
      '<form class="g-form" novalidate>' +
      '<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button>' +
      '<span class="g-sheet-title">' + (isNew ? 'Nouvelle réservation' : 'Réservation ' + esc(b.reference)) + '</span>' +
      '<button type="submit" class="g-save">Enregistrer</button></div>' +
      '<div class="g-sheet-body">' +
      (b.requested_by ? requestInfo(b) + (b.status === 'request' ? '<div class="g-reqact"><button type="button" class="g-req-ok" data-req-accept>' + icon('check') + 'Accepter</button>' +
        '<button type="button" class="g-chipbtn g-req-no" data-req-refuse>' + icon('close') + 'Refuser</button>' +
        '<small class="g-muted">Déplacer : changez la date ou l\'heure ci-dessous, puis Enregistrer (le pilote est prévenu).</small></div>' : '') : '') +
      '<input class="g-name" name="name" placeholder="Nom du client" autocomplete="off" value="' + esc(b.name) + '" required>' +
      '<div class="g-status">' + Object.keys(C.statuses).map(function (k) {
        return '<label class="st-' + k + '"><input type="radio" name="status" value="' + k + '"' + (k === (b.status || 'confirmed') ? ' checked' : '') + '><span>' + esc(C.statuses[k]) + '</span></label>';
      }).join('') + '</div>' +

      '<div class="g-frow">' + icon('clock') + '<div class="g-fcol">' +
      '<div class="g-inline"><input type="date" name="date" value="' + esc(b.date) + '" required>' +
      '<select name="time" class="g-timesel" required>' + timeOptions(b.time) + '</select></div>' +
      '<div class="g-slots" aria-label="Horaires"></div></div></div>' +

      '<div class="g-frow">' + icon('people') + '<div class="g-fcol g-inline">' +
      '<div class="g-stepper"><button type="button" data-step="-1" aria-label="Moins">−</button>' +
      '<input type="number" name="passengers" min="1" max="30" value="' + (b.passengers || 1) + '" inputmode="numeric">' +
      '<button type="button" data-step="1" aria-label="Plus">+</button></div><span class="g-muted">passager(s)</span></div></div>' +

      ((state.data.pilots || []).length ? '<div class="g-frow">' + icon('pilot') + '<div class="g-fcol g-seats"></div></div>' : '') +
      '<div class="g-frow">' + icon('plane') + '<div class="g-fcol"><select name="flight_id">' + flightOptions + '</select></div></div>' +
      '<div class="g-frow">' + icon('money') + '<div class="g-fcol g-inline"><input type="number" name="price" step="0.01" inputmode="decimal" value="' + (b.price || 0) + '"><span class="g-muted">CHF total</span></div></div>' +

      '<div class="g-frow">' + icon('phone') + '<div class="g-fcol"><input type="tel" name="phone" placeholder="Téléphone" value="' + esc(b.phone) + '"></div></div>' +
      '<div class="g-frow">' + icon('mail') + '<div class="g-fcol"><input type="email" name="email" placeholder="E-mail" value="' + esc(b.email) + '"></div></div>' +
      '<div class="g-contact-slot"></div>' +
      (isNew ? '' : '<div class="g-share-slot"></div>') +
      '<div class="g-frow">' + icon('scale') + '<div class="g-fcol"><input type="text" name="weights" placeholder="Poids des passagers (kg)" value="' + esc(b.weights) + '"></div></div>' +
      '<div class="g-frow">' + icon('chat') + '<div class="g-fcol"><textarea name="message" rows="2" placeholder="Message du client">' + esc(b.message) + '</textarea></div></div>' +
      '<div class="g-frow">' + icon('note') + '<div class="g-fcol"><textarea name="admin_notes" rows="2" placeholder="Notes internes (paiement, matériel…) – visibles par les pilotes">' + esc(b.admin_notes) + '</textarea></div></div>' +
      '<p class="g-error" hidden></p>' +
      (isNew ? '' : '<button type="button" class="g-delete" data-delete>' + icon('trash') + 'Supprimer la réservation</button>') +
      '</div></form>', 'g-sheet-edit');

    var form = bg.querySelector('form');
    var errEl = form.querySelector('.g-error');
    var slotsEl = form.querySelector('.g-slots');
    var contactEl = form.querySelector('.g-contact-slot');

    function markDirty() { if (state.sheet) state.sheet.dirty = true; }
    function recalc() {
      var opt = form.flight_id.selectedOptions[0];
      if (opt && opt.dataset.price) form.price.value = (parseFloat(opt.dataset.price) || 0) * (parseInt(form.passengers.value, 10) || 0);
    }
    function refreshContact() { contactEl.innerHTML = contactButtons(form.phone.value, form.email.value); }
    // Lien de la réservation à envoyer au client (préparé dès l'ouverture : le lien WhatsApp s'ouvre au toucher)
    var shareEl = form.querySelector('.g-share-slot');
    if (shareEl) loadShare(b.id, shareEl);

    // Horaires du jour choisi avec places libres (en excluant cette réservation)
    // ----- Pilotes : un sélecteur par passager, proposition automatique selon l'ordre par défaut
    var seatsEl = form.querySelector('.g-seats');
    var seats = (b.pilots || []).slice();
    var manual = [];                       // places choisies à la main (non recalculées)
    var initialSeats = isNew ? 0 : seats.length;
    var dayData = null;
    function busyPilots() {
      var t = form.time.value, busy = {};
      if (!dayData) return busy;
      dayData.bookings.forEach(function (x) {
        if (x.time === t && x.status !== 'cancelled' && x.id !== b.id) (x.pilots || []).forEach(function (id) { if (id) busy[id] = 'en vol avec ' + x.name; });
      });
      var s0 = mins(t), e0 = s0 + DURATION;
      (dayData.events || []).forEach(function (ev) {
        if (ev.pilot_id && (ev.all_day || (mins(ev.start) < e0 && mins(ev.end) > s0))) busy[ev.pilot_id] = 'absent';
      });
      return busy;
    }
    function suggestSeats() {
      var pax = Math.max(1, parseInt(form.passengers.value, 10) || 1), busy = busyPilots();
      seats.length = Math.min(seats.length, pax);
      var defaults = (state.data.pilots || []).filter(function (p) { return p.active && p.rank > 0; })
        .sort(function (a, c) { return a.rank - c.rank; });
      for (var i = 0; i < pax; i++) {
        var auto = !manual[i] && (isNew || i >= initialSeats);
        if (!auto) { if (seats[i] === undefined) seats[i] = 0; continue; }
        seats[i] = 0;
      }
      for (i = 0; i < pax; i++) {
        if (manual[i] || !(isNew || i >= initialSeats)) continue;
        for (var k = 0; k < defaults.length; k++) {
          var id = defaults[k].id;
          if (!busy[id] && seats.indexOf(id) === -1) { seats[i] = id; break; }
        }
      }
      renderSeats();
    }
    function renderSeats() {
      if (!seatsEl) return;
      var busy = busyPilots(), pilots = state.data.pilots || [];
      seatsEl.innerHTML = seats.map(function (sel, i) {
        return '<label class="g-seat"><span>' + (seats.length > 1 ? 'Pilote ' + (i + 1) : 'Pilote') + '</span><select data-seat="' + i + '"' + (sel ? '' : ' class="tbd"') + '>' +
          '<option value="0">— À définir —</option>' +
          pilots.filter(function (p) { return p.active || p.id === sel; }).map(function (p) {
            var other = seats.indexOf(p.id) !== -1 && p.id !== sel;
            return '<option value="' + p.id + '"' + (p.id === sel ? ' selected' : '') + (other ? ' disabled' : '') + '>' + esc(p.name) +
              (p.rank ? ' (n°' + p.rank + ')' : '') + (busy[p.id] ? ' · ' + esc(busy[p.id]) : '') + '</option>';
          }).join('') + '</select></label>';
      }).join('');
    }
    if (seatsEl) seatsEl.addEventListener('change', function (e) {
      var i = +e.target.getAttribute('data-seat');
      seats[i] = +e.target.value;
      manual[i] = true;
      renderSeats();
    });

    var slotReq = 0;
    function refreshSlots() {
      var date = form.date.value, req = ++slotReq;
      if (!date) { slotsEl.innerHTML = ''; return; }
      slotsEl.innerHTML = '<span class="g-muted">Chargement des horaires…</span>';
      api('calendar', { from: date, to: date }).then(function (data) {
        if (req !== slotReq) return;
        var pax = parseInt(form.passengers.value, 10) || 1;
        var closed = (data.blocked.length ? '<div class="g-warn">Jour fermé : ' + esc(data.blocked[0].reason || 'fermé') + '</div>' : '') +
          (data.events || []).map(function (ev) { return '<div class="g-warn">⛔ ' + esc(ev.title) + ' · ' + esc(eventTime(ev)) + ' · ' + blocksLabel(ev) + '</div>'; }).join('');
        var chips = slotsFor(data, date).filter(function (s) { return s.capacity > 0; }).map(function (s) {
          var st = slotFree(data, date, s.time, s.capacity, b.id);
          var free = st.free;
          var cls = free < pax ? ' full' : '';
          return '<button type="button" class="g-slotchip' + cls + (s.time === form.time.value ? ' on' : '') + '" data-time="' + s.time + '">' +
            '<b>' + s.time + '</b><small>' + (free <= 0 ? 'complet' : free + ' libre' + (free > 1 ? 's' : '')) + '</small></button>';
        }).join('');
        slotsEl.innerHTML = closed + chips;
        dayData = data;
        suggestSeats();
      }).catch(function () { slotsEl.innerHTML = ''; });
    }
    function highlightSlot() {
      slotsEl.querySelectorAll('.g-slotchip').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-time') === form.time.value); });
      suggestSeats();
    }

    form.addEventListener('input', markDirty);
    form.addEventListener('change', markDirty);
    form.flight_id.addEventListener('change', recalc);
    form.passengers.addEventListener('input', function () { recalc(); refreshSlots(); });
    form.date.addEventListener('change', refreshSlots);
    form.time.addEventListener('change', highlightSlot);
    form.phone.addEventListener('input', refreshContact);
    form.email.addEventListener('input', refreshContact);
    form.addEventListener('click', function (e) {
      var step = e.target.closest('[data-step]');
      if (step) {
        form.passengers.value = Math.max(1, (parseInt(form.passengers.value, 10) || 1) + (+step.getAttribute('data-step')));
        recalc(); refreshSlots(); markDirty();
      }
      var chip = e.target.closest('.g-slotchip');
      if (chip) { form.time.value = chip.getAttribute('data-time'); highlightSlot(); markDirty(); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errEl.hidden = true;
      if (!form.name.value.trim()) { errEl.textContent = 'Indiquez le nom du client.'; errEl.hidden = false; form.name.focus(); return; }
      var payload = { id: b.id || 0, flight_name: b.flight_name || '' };
      new FormData(form).forEach(function (v, k) { payload[k] = v; });
      if (seatsEl) payload.pilots = seats.slice(0, Math.max(1, parseInt(form.passengers.value, 10) || 1));
      var btn = form.querySelector('.g-save');
      btn.disabled = true;
      btn.textContent = 'Enregistrement…';
      save(payload).then(function (res) {
        closeSheet(true);
        if (isNew && res && res.id) openShareSheet(res.id, payload.name);
        else toast('Réservation enregistrée');
        if (payload.date < range()[0] || payload.date > range()[1]) { state.anchor = payload.date; load(); }
        refreshDays([b.date, payload.date]);
      }).catch(function (err) { errEl.textContent = err.message; errEl.hidden = false; btn.disabled = false; btn.textContent = 'Enregistrer'; });
    });
    // Demande de pilote : accepter / refuser
    var acc = form.querySelector('[data-req-accept]'), ref = form.querySelector('[data-req-refuse]');
    if (acc) acc.addEventListener('click', function () {
      acc.disabled = true;
      api('admin/request/' + b.id + '/accept', null, { method: 'POST' }).then(function () {
        closeSheet(true); toast('Demande acceptée — le pilote est prévenu'); refreshDays([b.date]);
      }).catch(function (err) { acc.disabled = false; errEl.textContent = err.message; errEl.hidden = false; });
    });
    if (ref) ref.addEventListener('click', function () {
      var reason = window.prompt('Refuser la demande ? Message pour le pilote (facultatif) :', '');
      if (reason === null) return;
      ref.disabled = true;
      api('admin/request/' + b.id + '/refuse', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason: reason }) }).then(function () {
        closeSheet(true); toast('Demande refusée — places libérées'); refreshDays([b.date]);
      }).catch(function (err) { ref.disabled = false; errEl.textContent = err.message; errEl.hidden = false; });
    });
    var del = form.querySelector('[data-delete]');
    if (del) del.addEventListener('click', function () {
      if (!confirm('Supprimer définitivement la réservation de ' + b.name + ' ?')) return;
      api('admin/booking/' + b.id, null, { method: 'DELETE' }).then(function () {
        closeSheet(true);
        delete db.bookings[b.id]; rebuild(); render();
        toast('Réservation supprimée');
        refreshDays([b.date]);
      }).catch(function (err) { errEl.textContent = err.message; errEl.hidden = false; });
    });

    refreshContact();
    refreshSlots();
    if (isNew) setTimeout(function () { form.name.focus(); }, 50);
  }

  // ---------- Envoyer la réservation au client (WhatsApp, SMS, lien) ----------
  function shareHtml(sh) {
    return '<div class="g-share"><div class="g-share-title">' + icon('wa') + 'Envoyer la réservation au client</div><div class="g-share-btns">' +
      (sh.phone ? '<a class="g-share-wa" href="' + esc(sh.whatsapp) + '" target="_blank" rel="noopener">' + icon('wa') + 'WhatsApp</a>' : '') +
      (sh.sms ? '<a class="g-chipbtn" href="' + esc(sh.sms) + '">' + icon('sms') + 'SMS</a>' : '') +
      '<button type="button" class="g-chipbtn" data-copy-link="' + esc(sh.link) + '">' + icon('link') + 'Copier le lien</button>' +
      '<a class="g-chipbtn" href="' + esc(sh.link) + '" target="_blank" rel="noopener">' + icon('ext') + 'Voir la page</a>' +
      '</div>' + (sh.phone ? '' : '<p class="g-muted">Ajoutez le téléphone du client pour l\'envoyer par WhatsApp.</p>') + '</div>';
  }
  function bindShare(el) {
    el.addEventListener('click', function (e) {
      var c = e.target.closest('[data-copy-link]');
      if (!c) return;
      var l = c.getAttribute('data-copy-link');
      (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(function () { toast('Lien copié'); })
        .catch(function () { window.prompt('Copiez le lien :', l); });
    });
  }
  function loadShare(id, el) {
    el.innerHTML = '<p class="g-muted g-share-wait">Préparation du lien client…</p>';
    bindShare(el);
    api('admin/booking/' + id + '/share').then(function (sh) { el.innerHTML = shareHtml(sh); })
      .catch(function () { el.innerHTML = ''; });
  }
  function openShareSheet(id, name) {
    var bg = openSheet('<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button>' +
      '<span class="g-sheet-title">Réservation créée ✓</span></div><div class="g-sheet-body"><p><b>' + esc(name || '') + '</b></p>' +
      '<div class="g-share-slot"></div><button type="button" class="g-save g-share-done" data-close>Terminé</button></div>', 'g-sheet-details');
    loadShare(id, bg.querySelector('.g-share-slot'));
  }

  function save(payload) {
    return api('admin/booking', null, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  }

  function openBooking(b) {
    if (!b) return;
    if (C.canEdit) editBooking(Object.assign({}, b)); else showDetails(b);
  }

  function newBooking(date, time) {
    var s = activeSlots()[0];
    editBooking({ date: date || (state.view === 'day' ? state.anchor : C.today), time: time || (s ? s.time : '10:00'), status: 'confirmed', passengers: 1 });
  }

  // ---------- Créneaux disponibles ajoutés (ponctuels / récurrents) ----------
  var WD = ['', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  function openingLabel(o) {
    var when = o.weekdays
      ? 'Chaque ' + o.weekdays.split(',').map(function (d) { return WD[+d].toLowerCase() + '.'; }).join(', ') +
        ' · dès le ' + shortDate(o.from) + (o.to ? ' jusqu\'au ' + shortDate(o.to) : ' (sans fin)')
      : longDate(o.from);
    return { title: o.time + ' · ' + o.capacity + ' place' + (o.capacity > 1 ? 's' : ''), when: when };
  }
  function shortDate(s) { var d = toDate(s); return d.getDate() + ' ' + MONTHS_SHORT[d.getMonth()]; }
  function timeOptionsRange(fromH, toH, current) {
    var list = [];
    for (var m = fromH * 60; m <= toH * 60; m += 15) list.push(hhmm(m));
    if (current && list.indexOf(current) === -1) { list.push(current); list.sort(); }
    return list.map(function (t) { return '<option' + (t === current ? ' selected' : '') + '>' + t + '</option>'; }).join('');
  }

  function openOpenings() {
    var bg = openSheet('<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button>' +
      '<span class="g-sheet-title">Créneaux disponibles ajoutés</span></div><div class="g-sheet-body">' +
      '<button type="button" class="g-save g-add-opening" data-new-opening>' + icon('plus') + ' Ouvrir un créneau</button>' +
      '<p class="g-muted g-op-help">Ces créneaux s\'ajoutent à vos horaires habituels (Paramètres) et sont proposés aux clients sur le site.</p>' +
      '<div class="g-op-list"><p class="g-muted">Chargement…</p></div></div>', 'g-sheet-edit');
    var list = bg.querySelector('.g-op-list');
    api('admin/openings').then(function (data) {
      state.openingsList = data.openings;
      list.innerHTML = data.openings.length ? data.openings.map(function (o, i) {
        var l = openingLabel(o);
        return '<div class="g-op-row"><button type="button" class="g-op-item" data-op="' + i + '">' + icon(o.weekdays ? 'repeat' : 'open') +
          '<span><b>' + esc(l.title) + '</b><small>' + esc(l.when) + (o.note ? ' · ' + esc(o.note) : '') +
          (o.skip && o.skip.length ? ' · sauf ' + o.skip.map(shortDate).join(', ') : '') + '</small></span></button>' +
          '<button type="button" class="g-icon-btn g-op-del" data-op-del="' + i + '" aria-label="Supprimer ce créneau">' + icon('trash') + '</button></div>';
      }).join('') : '<p class="g-muted">Aucun créneau ajouté pour le moment.</p>';
    }).catch(function (err) { list.innerHTML = '<p class="g-error">' + esc(err.message) + '</p>'; });
    bg.addEventListener('click', function (e) {
      if (e.target.closest('[data-new-opening]')) { closeSheet(true); return editOpening({ time: '17:00', from: state.anchor >= C.today ? state.anchor : C.today, capacity: 0 }); }
      var del = e.target.closest('[data-op-del]');
      if (del) {
        var o = state.openingsList[+del.getAttribute('data-op-del')];
        if (!confirm('Supprimer le créneau ' + o.time + (o.weekdays ? ' (toute la série)' : ' du ' + longDate(o.from)) + ' ?\nLes réservations déjà prises restent.')) return;
        return deleteOpening(o, function () { del.closest('.g-op-row').remove(); });
      }
      var it = e.target.closest('[data-op]');
      if (it) { closeSheet(true); editOpening(Object.assign({}, state.openingsList[+it.getAttribute('data-op')])); }
    });
  }

  function deleteOpening(o, done) {
    return api('admin/opening/' + o.id, null, { method: 'DELETE' }).then(function () {
      delete db.openings[o.id]; rebuild(); render();
      toast('Créneau supprimé');
      if (done) done();
    }).catch(function (err) { toast('Suppression impossible : ' + err.message); });
  }

  // Menu d'un créneau dans l'agenda : réserver, places ce jour-là / tous les jours, fermer, supprimer, série…
  function stepperHtml(name, value) {
    return '<div class="g-stepper g-sm-stepper"><button type="button" data-st="' + name + '" data-d="-1" aria-label="Moins">−</button>' +
      '<input type="number" min="0" max="50" name="' + name + '" value="' + value + '" inputmode="numeric">' +
      '<button type="button" data-st="' + name + '" data-d="1" aria-label="Plus">+</button></div>';
  }

  function openSlotMenu(date, time) {
    var ops = state.data.openings.filter(function (o) { return o.time === time && openingOn(o, date); });
    var slot = slotsFor(state.data, date).filter(function (x) { return x.time === time; })[0] || { capacity: 0 };
    var base = activeSlots().filter(function (x) { return x.time === time && (!x.until || date <= x.until); })[0];
    var st = slotFree(state.data, date, time, slot.capacity);
    var normal = slot.override ? slot.base : slot.capacity;
    var info = slot.capacity === 0 && slot.override ? '<b>Fermé ce jour-là</b> (habituellement ' + normal + ' places)'
      : '<b>' + st.free + ' libre' + (st.free > 1 ? 's' : '') + '</b> · ' + st.taken + ' réservée' + (st.taken > 1 ? 's' : '') + ' · ' + slot.capacity + ' place' + (slot.capacity > 1 ? 's' : '') +
        (slot.override ? ' (habituellement ' + normal + ')' : '') + (st.blocked && st.blocked !== Infinity ? ' · ' + st.blocked + ' bloquée' + (st.blocked > 1 ? 's' : '') + ' par un événement' : '');
    var h = '<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button>' +
      '<span class="g-sheet-title">' + esc(time) + ' · ' + esc(longDate(date)) + '</span></div><div class="g-sheet-body g-choices g-slotmenu">' +
      '<p class="g-sm-info">' + info + '</p>' +
      '<button type="button" data-sm="book">' + icon('people') + '<span><b>Nouvelle réservation</b><small>Réserver à ' + esc(time) + '</small></span></button>' +
      '<div class="g-sm-box">' + icon('open') + '<span><b>Places ce jour-là</b><small>Uniquement le ' + esc(longDate(date)) + '</small></span>' +
        stepperHtml('day', slot.capacity) + '<button type="button" class="g-save g-sm-save" data-sm="day">OK</button></div>' +
      (slot.override ? '<button type="button" data-sm="reset">' + icon('repeat') + '<span><b>' + (slot.capacity === 0 ? 'Rouvrir ce créneau' : 'Rétablir les places habituelles') + '</b><small>' + normal + ' place' + (normal > 1 ? 's' : '') + ' ce jour-là</small></span></button>' : '') +
      (slot.capacity > 0 ? '<button type="button" data-sm="close">' + icon('block') + '<span><b>Fermer ce créneau ce jour-là</b><small>Plus réservable en ligne le ' + esc(longDate(date)) + ' — les réservations prises restent</small></span></button>' : '');
    if (base) {
      h += '<div class="g-sm-box">' + icon('repeat') + '<span><b>Places tous les jours</b><small>Créneau habituel de ' + esc(time) + '</small></span>' +
        stepperHtml('base', base.capacity) + '<button type="button" class="g-save g-sm-save" data-sm="base">OK</button></div>' +
        '<button type="button" data-sm="delbase" class="g-danger-choice">' + icon('trash') + '<span><b>Supprimer ce créneau habituel</b><small>Tous les jours (réactivable dans Paramètres → Créneaux horaires)</small></span></button>';
    }
    ops.forEach(function (o, i) {
      var l = openingLabel(o);
      if (o.weekdays) {
        h += '<button type="button" data-sm="skip" data-i="' + i + '">' + icon('trash') + '<span><b>Retirer le créneau ajouté ce jour-là</b><small>' + esc(l.title) + ' — la série continue (' + esc(l.when) + ')</small></span></button>' +
          '<button type="button" data-sm="series" data-i="' + i + '" class="g-danger-choice">' + icon('trash') + '<span><b>Supprimer toute la série</b><small>' + esc(l.title) + ' · ' + esc(l.when) + '</small></span></button>';
      } else {
        h += '<button type="button" data-sm="series" data-i="' + i + '" class="g-danger-choice">' + icon('trash') + '<span><b>Supprimer le créneau ajouté</b><small>' + esc(l.title) + ' · ' + esc(l.when) + '</small></span></button>';
      }
      h += '<button type="button" data-sm="edit" data-i="' + i + '">' + icon(o.weekdays ? 'repeat' : 'open') + '<span><b>Modifier' + (o.weekdays ? ' la série' : ' le créneau ajouté') + '</b><small>Heure, places, jours, dates</small></span></button>';
    });
    var bg = openSheet(h + '</div>', 'g-sheet-choice');

    function post(path, body, msg) {
      closeSheet(true);
      return api(path, null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function () {
        toast(msg);
        var r = neededRange();
        return fetchRange(r[0], r[1], true).then(render);
      }).catch(function (err) { toast('Impossible : ' + err.message); });
    }
    bg.addEventListener('click', function (e) {
      var stb = e.target.closest('[data-st]');
      if (stb) {
        var inp = bg.querySelector('input[name=' + stb.getAttribute('data-st') + ']');
        inp.value = Math.max(0, Math.min(50, (parseInt(inp.value, 10) || 0) + (+stb.getAttribute('data-d'))));
        return;
      }
      var b = e.target.closest('[data-sm]');
      if (!b) return;
      var o = ops[+b.getAttribute('data-i')], what = b.getAttribute('data-sm');
      if (what === 'book') { closeSheet(true); return newBooking(date, time); }
      if (what === 'edit') { closeSheet(true); return editOpening(Object.assign({}, o)); }
      if (what === 'day') {
        var n = parseInt(bg.querySelector('input[name=day]').value, 10) || 0;
        if (n === normal && slot.override) return post('admin/slot-day', { date: date, time: time, capacity: null }, 'Places habituelles rétablies');
        if (n < st.taken && !confirm(st.taken + ' places sont déjà réservées : le créneau sera en surréservation. Continuer ?')) return;
        return post('admin/slot-day', { date: date, time: time, capacity: n }, n === 0 ? 'Créneau fermé le ' + longDate(date) : time + ' : ' + n + ' place' + (n > 1 ? 's' : '') + ' le ' + longDate(date));
      }
      if (what === 'reset') return post('admin/slot-day', { date: date, time: time, capacity: null }, 'Places habituelles rétablies');
      if (what === 'close') return post('admin/slot-day', { date: date, time: time, capacity: 0 }, 'Créneau de ' + time + ' fermé le ' + longDate(date));
      if (what === 'base') {
        var nb = parseInt(bg.querySelector('input[name=base]').value, 10) || 0;
        return post('admin/slot-base', { time: time, capacity: nb }, 'Créneau de ' + time + ' : ' + nb + ' place' + (nb > 1 ? 's' : '') + ' tous les jours');
      }
      if (what === 'delbase') {
        if (!confirm('Supprimer le créneau habituel de ' + time + ' pour TOUS les jours ?\nLes réservations déjà prises restent. Réactivable dans Paramètres.')) return;
        return post('admin/slot-base', { time: time, active: 0 }, 'Créneau habituel de ' + time + ' supprimé');
      }
      if (what === 'series') {
        if (o.weekdays && !confirm('Supprimer toute la série « ' + openingLabel(o).when + ' » ?\nLes réservations déjà prises restent.')) return;
        closeSheet(true);
        return deleteOpening(o);
      }
      // Créneau ajouté récurrent : ce jour-là seulement
      closeSheet(true);
      o.skip = (o.skip || []).concat([date]);
      rebuild(); render();
      api('admin/opening/' + o.id + '/skip', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: date }) })
        .then(function () { toast('Créneau de ' + time + ' retiré le ' + longDate(date)); })
        .catch(function (err) { o.skip = o.skip.filter(function (d) { return d !== date; }); rebuild(); render(); toast('Impossible : ' + err.message); });
    });
  }

  function editOpening(o) {
    var isNew = !o.id;
    var recurring = !!o.weekdays;
    var days = o.weekdays ? o.weekdays.split(',') : [String(toDate(o.from).getDay() || 7)];
    var cap = o.capacity || (activeSlots()[0] ? activeSlots()[0].capacity : 4);
    var bg = openSheet(
      '<form class="g-form" novalidate>' +
      '<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button>' +
      '<span class="g-sheet-title">' + (isNew ? 'Ouvrir un créneau' : 'Créneau disponible') + '</span>' +
      '<button type="submit" class="g-save">Enregistrer</button></div><div class="g-sheet-body">' +
      '<div class="g-blockmode g-op-mode"><label><input type="radio" name="mode" value="once"' + (recurring ? '' : ' checked') + '><span>' + icon('open') + ' Ponctuel</span></label>' +
      '<label><input type="radio" name="mode" value="weekly"' + (recurring ? ' checked' : '') + '><span>' + icon('repeat') + ' Récurrent (chaque semaine)</span></label></div>' +
      '<div class="g-frow">' + icon('clock') + '<div class="g-fcol g-inline"><label class="g-lbl">Heure<select name="time" class="g-timesel">' + timeOptionsRange(6, 21, o.time) + '</select></label>' +
      '<label class="g-lbl">Places<div class="g-stepper"><button type="button" data-cstep="-1" aria-label="Moins">−</button>' +
      '<input type="number" name="capacity" min="1" max="50" value="' + cap + '" inputmode="numeric"><button type="button" data-cstep="1" aria-label="Plus">+</button></div></label></div></div>' +
      '<div class="g-frow g-op-once">' + icon('cal') + '<div class="g-fcol"><label class="g-lbl">Date<input type="date" name="date" value="' + esc(o.from) + '"></label></div></div>' +
      '<div class="g-op-weekly">' +
      '<div class="g-frow">' + icon('repeat') + '<div class="g-fcol"><div class="g-days">' + [1, 2, 3, 4, 5, 6, 7].map(function (d) {
        return '<label><input type="checkbox" name="wd" value="' + d + '"' + (days.indexOf(String(d)) !== -1 ? ' checked' : '') + '><span>' + WD[d] + '</span></label>';
      }).join('') + '</div></div></div>' +
      '<div class="g-frow">' + icon('cal') + '<div class="g-fcol g-inline"><label class="g-lbl">À partir du<input type="date" name="from" value="' + esc(o.from) + '"></label>' +
      '<label class="g-lbl">Jusqu\'au (facultatif)<input type="date" name="to" value="' + esc(o.to || '') + '"></label></div></div></div>' +
      '<div class="g-frow">' + icon('note') + '<div class="g-fcol"><input type="text" name="note" placeholder="Note (facultatif, ex. renfort Julie)" value="' + esc(o.note || '') + '"></div></div>' +
      '<p class="g-op-info">' + icon('open') + '<span>Ces places sont proposées aux clients sur le site, sauf jours fermés, événements, et après la fermeture des réservations en ligne. À la même heure qu\'un créneau habituel, les places s\'additionnent.</span></p>' +
      '<p class="g-op-warn" hidden></p>' +
      '<p class="g-error" hidden></p>' +
      (isNew ? '' : '<button type="button" class="g-delete" data-delete>' + icon('trash') + 'Supprimer ce créneau</button>') +
      '</div></form>', 'g-sheet-edit');
    var form = bg.querySelector('form'), errEl = form.querySelector('.g-error');
    // Date de début après la fin de la réservation en ligne : le créneau ne serait proposé à personne
    function lateStart() {
      var weekly = form.querySelector('input[name=mode]:checked').value === 'weekly';
      var start = weekly ? form.from.value : form.date.value;
      return C.lastDay && start && start > C.lastDay;
    }
    function sync() {
      var weekly = form.querySelector('input[name=mode]:checked').value === 'weekly';
      form.querySelector('.g-op-once').hidden = weekly;
      form.querySelector('.g-op-weekly').hidden = !weekly;
      var warn = form.querySelector('.g-op-warn');
      warn.hidden = !lateStart();
      warn.textContent = 'Attention : la réservation en ligne est fermée après le ' + longDate(C.lastDay) +
        '. Ce créneau sera enregistré mais pas proposé aux clients. Pour l\'ouvrir, prolongez la date dans ' +
        'Réservations → Paramètres → Période de réservation en ligne.';
    }
    sync();
    form.addEventListener('change', function (e) {
      if (state.sheet) state.sheet.dirty = true;
      if (e.target.name === 'mode') {
        // Passage en récurrent : reprend la date choisie comme date de début
        if (e.target.value === 'weekly' && form.date.value) form.from.value = form.date.value;
        if (e.target.value === 'once' && form.from.value) form.date.value = form.from.value;
      }
      sync();
    });
    form.addEventListener('click', function (e) {
      var st = e.target.closest('[data-cstep]');
      if (st) form.capacity.value = Math.max(1, Math.min(50, (parseInt(form.capacity.value, 10) || 1) + (+st.getAttribute('data-cstep'))));
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errEl.hidden = true;
      var weekly = form.querySelector('input[name=mode]:checked').value === 'weekly';
      var payload = {
        id: o.id || 0, time: form.time.value, capacity: parseInt(form.capacity.value, 10) || 0, note: form.note.value,
        recurring: weekly ? 1 : 0, from: weekly ? form.from.value : form.date.value, to: weekly ? form.to.value : '',
        weekdays: [].slice.call(form.querySelectorAll('input[name=wd]:checked')).map(function (x) { return +x.value; })
      };
      if (!payload.from) { errEl.textContent = 'Choisissez une date.'; errEl.hidden = false; return; }
      if (weekly && !payload.weekdays.length) { errEl.textContent = 'Choisissez au moins un jour.'; errEl.hidden = false; return; }
      var btn = form.querySelector('.g-save');
      btn.disabled = true; btn.textContent = 'Enregistrement…';
      api('admin/opening', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(function () {
        closeSheet(true);
        if (o.id) delete db.openings[o.id];
        toast(lateStart() ? 'Créneau enregistré — pas encore réservable (réservation en ligne fermée après le ' + longDate(C.lastDay) + ')'
          : isNew ? 'Créneau ouvert à la réservation' : 'Créneau enregistré');
        var r = neededRange();
        fetchRange(r[0], r[1], true).then(render);
      }).catch(function (err) { errEl.textContent = err.message; errEl.hidden = false; btn.disabled = false; btn.textContent = 'Enregistrer'; });
    });
    var del = form.querySelector('[data-delete]');
    if (del) del.addEventListener('click', function () {
      if (!confirm('Supprimer ce créneau ? Les réservations déjà prises restent.')) return;
      api('admin/opening/' + o.id, null, { method: 'DELETE' }).then(function () {
        closeSheet(true); delete db.openings[o.id]; rebuild(); render(); toast('Créneau supprimé');
      }).catch(function (err) { errEl.textContent = err.message; errEl.hidden = false; });
    });
  }

  // ---------- Événements : détail, création, modification ----------
  function openCreate(date, time, exactTime) {
    var bg = openSheet('<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button>' +
      '<span class="g-sheet-title">Créer' + (date ? ' · ' + esc(longDate(date)) + (exactTime ? ' ' + esc(exactTime) : '') : '') + '</span></div><div class="g-sheet-body g-choices">' +
      '<button type="button" data-choice="booking">' + icon('people') + '<span><b>Réservation</b><small>Un client, un ou plusieurs passagers</small></span></button>' +
      '<button type="button" data-choice="opening">' + icon('open') + '<span><b>Créneau disponible</b><small>Ouvre des places à la réservation en ligne, ponctuellement ou chaque semaine</small></span></button>' +
      '<button type="button" data-choice="event">' + icon('block') + '<span><b>Événement / blocage</b><small>Météo, compétition, pilote absent, groupe privé… Bloque les places libres</small></span></button>' +
      '</div>', 'g-sheet-choice');
    bg.addEventListener('click', function (e) {
      var c = e.target.closest('[data-choice]');
      if (!c) return;
      closeSheet(true);
      var choice = c.getAttribute('data-choice');
      if (choice === 'booking') newBooking(date, time);
      else if (choice === 'opening') editOpening({ time: exactTime || time || '17:00', from: date || C.today, capacity: 0 });
      else newEvent(date, exactTime || time);
    });
  }

  function newEvent(date, time) {
    var start = time || '08:00';
    var end = hhmm(Math.min(18 * 60, mins(start) + 120));
    if (end <= start) end = hhmm(mins(start) + 15);
    editEvent({ date: date || (state.view === 'day' ? state.anchor : C.today), all_day: time ? 0 : 1, start: start, end: end, title: '', note: '', blocks: 0 });
  }

  function showEvent(ev) {
    openSheet('<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button></div>' +
      '<div class="g-sheet-body g-details"><div class="g-dtitle"><span class="g-square g-square-evt"></span><div><h2>' + esc(ev.title) + '</h2>' +
      '<p>' + esc(longDate(ev.date)) + ' · ' + esc(eventTime(ev)) + '</p></div></div>' +
      row('block', esc(blocksLabel(ev))) + row('note', esc(ev.note)) + '</div>', 'g-sheet-details');
  }

  function openEvent(ev) {
    if (!ev) return;
    if (C.canEdit) editEvent(Object.assign({}, ev));
    else if (isPilot && ev.pilot_id === C.me.id) showMyAbsence(ev);
    else showEvent(ev);
  }

  // ---------- Absences (lien personnel d'un pilote) ----------
  function showMyAbsence(ev) {
    var bg = openSheet('<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button></div>' +
      '<div class="g-sheet-body g-details"><div class="g-dtitle"><span class="g-square g-square-abs"></span><div><h2>Ton absence</h2>' +
      '<p>' + esc(longDate(ev.date)) + ' · ' + esc(eventTime(ev)) + '</p></div></div>' +
      row('note', esc(ev.note)) +
      '<p class="g-error" hidden></p>' +
      '<button type="button" class="g-delete" data-del-abs>' + icon('trash') + 'Supprimer cette absence</button></div>', 'g-sheet-details');
    bg.querySelector('[data-del-abs]').addEventListener('click', function () {
      if (!confirm('Supprimer ton absence du ' + longDate(ev.date) + ' ?')) return;
      api('pilot/absence/' + ev.id, null, { method: 'DELETE' }).then(function () {
        closeSheet(true); delete db.events[ev.id]; rebuild(); render();
        toast('Absence supprimée');
        refreshDays([ev.date]);
      }).catch(function (err) { var e = bg.querySelector('.g-error'); e.textContent = err.message; e.hidden = false; });
    });
  }

  function declareAbsence(date) {
    date = date && date >= C.today ? date : (state.anchor >= C.today ? state.anchor : C.today);
    var bg = openSheet(
      '<form class="g-form" novalidate>' +
      '<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button>' +
      '<span class="g-sheet-title">Déclarer une absence</span>' +
      '<button type="submit" class="g-save">Enregistrer</button></div>' +
      '<div class="g-sheet-body">' +
      '<p class="g-abs-intro">' + icon('block') + '<span>Tu ne seras plus proposé sur des vols pendant ton absence, et l\'administrateur est prévenu automatiquement.</span></p>' +
      '<div class="g-frow">' + icon('cal') + '<div class="g-fcol g-inline"><label class="g-lbl">Du<input type="date" name="date" min="' + C.today + '" value="' + date + '" required></label>' +
      '<label class="g-lbl">Au<input type="date" name="to" min="' + C.today + '" value="' + date + '" required></label></div></div>' +
      '<div class="g-frow">' + icon('clock') + '<div class="g-fcol">' +
      '<label class="g-switch"><input type="checkbox" name="all_day" checked><span>Toute la journée</span></label>' +
      '<div class="g-inline g-times" hidden><select name="start" class="g-timesel">' + timeOptions('08:00') + '</select>' +
      '<span class="g-muted">à</span><select name="end" class="g-timesel">' + timeOptions('12:00') + '</select></div></div></div>' +
      '<div class="g-frow">' + icon('note') + '<div class="g-fcol"><textarea name="note" rows="2" placeholder="Motif (facultatif)"></textarea></div></div>' +
      '<p class="g-error" hidden></p></div></form>', 'g-sheet-edit g-sheet-abs');
    var form = bg.querySelector('form'), errEl = form.querySelector('.g-error');
    form.addEventListener('change', function (e) {
      if (state.sheet) state.sheet.dirty = true;
      form.querySelector('.g-times').hidden = form.all_day.checked;
      if (e.target.name === 'date' && form.to.value < form.date.value) form.to.value = form.date.value;
      if (e.target.name === 'start' && form.end.value <= form.start.value) form.end.value = hhmm(Math.min(18 * 60, mins(form.start.value) + 60));
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errEl.hidden = true;
      var payload = { date: form.date.value, to: form.to.value || form.date.value, all_day: form.all_day.checked ? 1 : 0,
        start: form.start.value, end: form.end.value, note: form.note.value };
      if (!payload.date) { errEl.textContent = 'Choisis une date.'; errEl.hidden = false; return; }
      if (payload.to < payload.date) { errEl.textContent = 'La date de fin doit être après la date de début.'; errEl.hidden = false; return; }
      if (!payload.all_day && payload.end <= payload.start) { errEl.textContent = "L'heure de fin doit être après l'heure de début."; errEl.hidden = false; return; }
      var btn = form.querySelector('.g-save');
      btn.disabled = true; btn.textContent = 'Envoi…';
      api('pilot/absence', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(function (res) {
        closeSheet(true);
        refreshDays([payload.date, payload.to]);
        if (res.conflicts && res.conflicts.length) {
          openSheet('<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button>' +
            '<span class="g-sheet-title">Absence enregistrée</span></div><div class="g-sheet-body"><div class="g-kept"><b>Attention, tu es prévu sur ' +
            (res.conflicts.length > 1 ? 'ces vols' : 'ce vol') + ' :</b>' + res.conflicts.map(function (c) {
              return '<span>' + esc(longDate(c.date)) + ' à ' + esc(c.time) + ' · ' + esc(c.name) + ' (' + c.passengers + ' pax)</span>';
            }).join('') + '<small>L\'administrateur a été prévenu et va te remplacer.</small></div></div>', 'g-sheet-details');
        } else {
          toast('Absence enregistrée — l\'administrateur est prévenu');
        }
      }).catch(function (err) { errEl.textContent = err.message; errEl.hidden = false; btn.disabled = false; btn.textContent = 'Enregistrer'; });
    });
  }

  // ---------- Demande de réservation d'un pilote (pour ses clients) ----------
  function requestBooking(date) {
    date = date && date >= C.today ? date : C.today;
    var slots = [], custom = [], sel = null;
    var bg = openSheet(
      '<form class="g-form" novalidate>' +
      '<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button>' +
      '<span class="g-sheet-title">Demande de réservation</span>' +
      '<button type="submit" class="g-save">Envoyer</button></div>' +
      '<div class="g-sheet-body">' +
      '<p class="g-abs-intro g-req-intro">' + icon('plus') + '<span>Tes clients volent avec nos pilotes. Les places sont bloquées jusqu\'à la réponse de l\'administrateur.</span></p>' +
      '<input class="g-name" name="name" placeholder="Nom du client ou du groupe" autocomplete="off" required>' +
      '<div class="g-frow">' + icon('cal') + '<div class="g-fcol"><input type="date" name="date" min="' + C.today + '" value="' + date + '" required>' +
      '<div class="g-slots g-req-slots"><span class="g-muted">Chargement des horaires…</span></div>' +
      '<label class="g-lbl g-req-other">Ou une autre heure<select name="other"><option value="">Choisir une heure…</option></select></label></div></div>' +
      '<div class="g-frow">' + icon('people') + '<div class="g-fcol"><label class="g-lbl">Passagers pour nos pilotes</label>' +
      '<div class="g-stepper"><button type="button" data-rstep="-1" aria-label="Moins">−</button><input type="number" name="passengers" value="1" min="1" max="20" inputmode="numeric"><button type="button" data-rstep="1" aria-label="Plus">+</button></div>' +
      '<label class="g-switch g-req-extra"><input type="checkbox" name="extra"><span>Je vole aussi</span></label></div></div>' +
      '<div class="g-frow">' + icon('plane') + '<div class="g-fcol"><select name="flight_id"><option value="0">Type de vol…</option></select></div></div>' +
      '<div class="g-frow">' + icon('phone') + '<div class="g-fcol"><input type="tel" name="phone" placeholder="Téléphone du client (facultatif)"></div></div>' +
      '<div class="g-frow">' + icon('scale') + '<div class="g-fcol"><input type="text" name="weights" placeholder="Poids des passagers (kg, facultatif)"></div></div>' +
      '<div class="g-frow">' + icon('chat') + '<div class="g-fcol"><textarea name="message" rows="2" placeholder="Message pour l\'administrateur (facultatif)"></textarea></div></div>' +
      '<div class="g-req-sum"></div>' +
      '<p class="g-error" hidden></p></div></form>', 'g-sheet-edit g-sheet-req');
    var form = bg.querySelector('form'), errEl = form.querySelector('.g-error'), slotsEl = form.querySelector('.g-req-slots'), sumEl = form.querySelector('.g-req-sum');
    function n() { return Math.max(1, parseInt(form.passengers.value, 10) || 1); }
    function summary() {
      var x = n(), ex = form.extra.checked ? 1 : 0;
      sumEl.innerHTML = '<b>' + x + ' passager' + (x > 1 ? 's' : '') + ' avec nos pilotes</b>' + (ex ? ' + 1 avec toi' : '') +
        '<span>Total : ' + (x + ex) + ' passager' + (x + ex > 1 ? 's' : '') + '</span>';
    }
    function renderOther() {
      var o = form.other, cur = slots.some(function (s) { return s.time === sel; }) ? '' : (sel || '');
      o.innerHTML = '<option value="">' + (custom.length ? 'Choisir une heure…' : 'Aucune autre heure possible') + '</option>' + custom.map(function (c) {
        var ok = c.free >= n();
        return '<option value="' + c.time + '"' + (ok ? '' : ' disabled') + (c.time === cur ? ' selected' : '') + '>' + c.time +
          (c.free === 0 ? ' — occupé' : ok ? ' — ' + c.free + ' pilote' + (c.free > 1 ? 's' : '') + ' libre' + (c.free > 1 ? 's' : '') : ' — pas assez de pilotes') + '</option>';
      }).join('');
    }
    function renderSlots() {
      if (sel && !slots.concat(custom).some(function (s) { return s.time === sel && s.free >= n(); })) sel = null;
      renderOther();
      if (!slots.length) { slotsEl.innerHTML = '<span class="g-muted">Aucun créneau ouvert ce jour-là.</span>'; summary(); return; }
      slotsEl.innerHTML = slots.map(function (s) {
        var ok = s.free >= n();
        return '<button type="button" class="g-slotchip' + (s.time === sel ? ' on' : '') + (ok ? '' : ' full') + '" data-rtime="' + s.time + '"' + (ok ? '' : ' disabled') + '>' +
          '<b>' + s.time + '</b><small>' + (s.free ? s.free + ' libre' + (s.free > 1 ? 's' : '') : 'complet') + '</small></button>';
      }).join('');
      summary();
    }
    function loadSlots() {
      slotsEl.innerHTML = '<span class="g-muted">Chargement des horaires…</span>';
      api('pilot/request-slots', { date: form.date.value }).then(function (res) {
        slots = res.slots || [];
        custom = res.custom || [];
        var fs = form.flight_id;
        if (fs.options.length === 1) (res.flights || []).forEach(function (f) { var o = document.createElement('option'); o.value = f.id; o.textContent = f.name; fs.appendChild(o); });
        if (fs.options.length > 1 && fs.value === '0') fs.selectedIndex = 1;
        renderSlots();
      }).catch(function (err) { slotsEl.innerHTML = '<span class="g-error">' + esc(err.message) + '</span>'; });
    }
    form.addEventListener('click', function (e) {
      var st = e.target.closest('[data-rstep]');
      if (st) { form.passengers.value = Math.min(20, Math.max(1, n() + parseInt(st.getAttribute('data-rstep'), 10))); renderSlots(); return; }
      var chip = e.target.closest('[data-rtime]');
      if (chip && !chip.disabled) { sel = chip.getAttribute('data-rtime'); renderSlots(); }
    });
    form.addEventListener('change', function (e) {
      if (state.sheet) state.sheet.dirty = true;
      if (e.target.name === 'date') { sel = null; loadSlots(); }
      if (e.target.name === 'other') { sel = form.other.value || null; renderSlots(); }
      if (e.target.name === 'passengers' || e.target.name === 'extra') renderSlots();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errEl.hidden = true;
      var fail = function (m) { errEl.textContent = m; errEl.hidden = false; };
      if (!form.name.value.trim()) { form.name.focus(); return fail('Indique le nom du client ou du groupe.'); }
      if (!sel) return fail('Choisis un horaire.');
      var payload = { name: form.name.value, date: form.date.value, time: sel, passengers: n(), extra: form.extra.checked ? 1 : 0,
        flight_id: form.flight_id.value, phone: form.phone.value, weights: form.weights.value, message: form.message.value };
      var btn = form.querySelector('.g-save');
      btn.disabled = true; btn.textContent = 'Envoi…';
      api('pilot/request', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(function () {
        closeSheet(true);
        refreshDays([payload.date]);
        toast('Demande envoyée — tu seras prévenu de la réponse');
      }).catch(function (err) { fail(err.message); btn.disabled = false; btn.textContent = 'Envoyer'; loadSlots(); });
    });
    summary();
    loadSlots();
  }

  // Encadré « Demande de pilote » : qui l'a faite et combien de passagers
  function requestInfo(b) {
    if (!b.requested_by) return '';
    var p = pilotsById()[b.requested_by], who = p ? p.name : 'un pilote';
    var ours = b.passengers - (b.extra_seats || 0);
    return '<div class="g-reqbox' + (b.status === 'request' ? ' pending' : '') + '"><b>' + icon('plus') + (b.status === 'request' ? 'Demande en attente' : 'Demande acceptée') + ' · ' + esc(who) + '</b>' +
      '<span>' + ours + ' passager' + (ours > 1 ? 's' : '') + ' avec nos pilotes' + (b.extra_seats ? ' + ' + esc(who) + ' vole aussi' : '') + '</span></div>';
  }

  var PRESETS = ['Météo', 'Compétition', 'Pilote absent', 'Groupe privé', 'Fermeture'];

  function editEvent(ev) {
    var isNew = !ev.id;
    var bg = openSheet(
      '<form class="g-form" novalidate>' +
      '<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button>' +
      '<span class="g-sheet-title">' + (isNew ? 'Nouvel événement' : 'Événement') + '</span>' +
      '<button type="submit" class="g-save">Enregistrer</button></div>' +
      '<div class="g-sheet-body">' +
      '<input class="g-name" name="title" placeholder="Titre (ex. Météo, Compétition)" autocomplete="off" value="' + esc(ev.title) + '" required>' +
      '<div class="g-presets">' + PRESETS.map(function (t) { return '<button type="button" data-preset="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
      '<div class="g-frow">' + icon('clock') + '<div class="g-fcol">' +
      '<div class="g-inline"><input type="date" name="date" value="' + esc(ev.date) + '" required>' +
      '<label class="g-switch"><input type="checkbox" name="all_day"' + (ev.all_day ? ' checked' : '') + '><span>Toute la journée</span></label></div>' +
      '<div class="g-inline g-times"' + (ev.all_day ? ' hidden' : '') + '><select name="start" class="g-timesel">' + timeOptions(ev.start) + '</select>' +
      '<span class="g-muted">à</span><select name="end" class="g-timesel">' + timeOptions(ev.end) + '</select></div></div></div>' +
      '<div class="g-frow">' + icon('block') + '<div class="g-fcol">' +
      '<div class="g-blockmode"><label><input type="radio" name="mode" value="all"' + (ev.blocks > 0 ? '' : ' checked') + '><span>Toutes les places libres</span></label>' +
      '<label><input type="radio" name="mode" value="some"' + (ev.blocks > 0 ? ' checked' : '') + '><span>Un nombre de places</span></label></div>' +
      '<div class="g-inline g-blockcount"' + (ev.blocks > 0 ? '' : ' hidden') + '><div class="g-stepper"><button type="button" data-bstep="-1" aria-label="Moins">−</button>' +
      '<input type="number" name="blocks" min="1" max="30" value="' + (ev.blocks > 0 ? ev.blocks : 1) + '" inputmode="numeric">' +
      '<button type="button" data-bstep="1" aria-label="Plus">+</button></div><span class="g-muted">place(s) par créneau (ex. pilotes absents)</span></div></div></div>' +
      ((state.data.pilots || []).length ? '<div class="g-frow">' + icon('pilot') + '<div class="g-fcol"><select name="pilot_id"><option value="0">— Aucun pilote (événement général)</option>' +
        state.data.pilots.map(function (p) {
          return '<option value="' + p.id + '"' + (p.id === ev.pilot_id ? ' selected' : '') + '>Absence de ' + esc(p.name) + '</option>';
        }).join('') + '</select></div></div>' : '') +
      '<div class="g-frow">' + icon('note') + '<div class="g-fcol"><textarea name="note" rows="2" placeholder="Note (visible par les pilotes)">' + esc(ev.note) + '</textarea></div></div>' +
      '<div class="g-impact"></div>' +
      '<p class="g-error" hidden></p>' +
      (isNew ? '' : '<button type="button" class="g-delete" data-delete>' + icon('trash') + 'Supprimer l\'événement</button>') +
      '</div></form>', 'g-sheet-edit');

    var form = bg.querySelector('form'), errEl = form.querySelector('.g-error'), impactEl = form.querySelector('.g-impact');
    var dayData = null, req = 0;
    function current() {
      var some = form.querySelector('input[name=mode]:checked').value === 'some';
      return {
        id: ev.id || 0, title: form.title.value.trim(), date: form.date.value, all_day: form.all_day.checked ? 1 : 0,
        start: form.start.value, end: form.end.value, note: form.note.value, blocks: some ? Math.max(1, parseInt(form.blocks.value, 10) || 1) : 0,
        pilot_id: form.pilot_id ? +form.pilot_id.value : (ev.pilot_id || 0)
      };
    }
    // Aperçu : créneaux concernés et réservations maintenues
    function impact() {
      if (!dayData) { impactEl.innerHTML = ''; return; }
      var cur = current();
      var others = Object.assign({}, dayData, { events: (dayData.events || []).filter(function (x) { return x.id !== ev.id; }) });
      var withThis = Object.assign({}, others, { events: others.events.concat([cur]) });
      var rows = [], kept = [];
      slotsFor(dayData, cur.date).forEach(function (s) {
        var before = slotFree(others, cur.date, s.time, s.capacity), after = slotFree(withThis, cur.date, s.time, s.capacity);
        if (after.free !== before.free || after.blocked !== before.blocked) {
          rows.push('<li><b>' + s.time + '</b> ' + before.free + ' libre' + (before.free > 1 ? 's' : '') + ' → <b>' + after.free + '</b></li>');
          dayData.bookings.forEach(function (x) { if (x.time === s.time && x.status !== 'cancelled') kept.push(x); });
        }
      });
      impactEl.innerHTML = rows.length ? '<h4>Effet sur les réservations en ligne</h4><ul>' + rows.join('') + '</ul>' +
        (kept.length ? '<div class="g-kept"><b>Réservations déjà prises, maintenues :</b>' + kept.map(function (x) {
          return '<button type="button" data-open-booking="' + x.id + '">' + esc(x.time) + ' · ' + esc(x.name) + ' · ' + x.passengers + ' pax</button>';
        }).join('') + '<small>À déplacer ou annuler si nécessaire.</small></div>' : '') : '<p class="g-muted">Aucun créneau réservable concerné.</p>';
    }
    function loadDay() {
      var date = form.date.value, my = ++req;
      if (!date) return;
      api('calendar', { from: date, to: date }).then(function (data) { if (my === req) { dayData = data; impact(); } }).catch(function () {});
    }
    function markDirty() { if (state.sheet) state.sheet.dirty = true; }
    form.addEventListener('input', function () { markDirty(); impact(); });
    form.addEventListener('change', function (e) {
      markDirty();
      if (e.target.name === 'date') loadDay();
      form.querySelector('.g-times').hidden = form.all_day.checked;
      form.querySelector('.g-blockcount').hidden = form.querySelector('input[name=mode]:checked').value !== 'some';
      if (e.target.name === 'start' && form.end.value <= form.start.value) form.end.value = hhmm(Math.min(18 * 60, mins(form.start.value) + 60));
      impact();
    });
    form.addEventListener('click', function (e) {
      var pr = e.target.closest('[data-preset]');
      if (pr) { form.title.value = pr.getAttribute('data-preset'); markDirty(); }
      var st = e.target.closest('[data-bstep]');
      if (st) { form.blocks.value = Math.max(1, (parseInt(form.blocks.value, 10) || 1) + (+st.getAttribute('data-bstep'))); markDirty(); impact(); }
      var ob = e.target.closest('[data-open-booking]');
      if (ob && dayData) {
        var bk = dayData.bookings.filter(function (x) { return x.id === +ob.getAttribute('data-open-booking'); })[0];
        if (bk && (!state.sheet.dirty || confirm('Quitter sans enregistrer l\'événement ?'))) { closeSheet(true); openBooking(bk); }
      }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var cur = current();
      errEl.hidden = true;
      if (!cur.title) { errEl.textContent = 'Indiquez un titre.'; errEl.hidden = false; form.title.focus(); return; }
      if (!cur.all_day && cur.end <= cur.start) { errEl.textContent = "L'heure de fin doit être après l'heure de début."; errEl.hidden = false; return; }
      var btn = form.querySelector('.g-save');
      btn.disabled = true; btn.textContent = 'Enregistrement…';
      api('admin/event', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cur) }).then(function () {
        closeSheet(true);
        toast(isNew ? 'Événement créé — places bloquées' : 'Événement enregistré');
        if (cur.date < range()[0] || cur.date > range()[1]) { state.anchor = cur.date; load(); }
        refreshDays([ev.date, cur.date]);
      }).catch(function (err) { errEl.textContent = err.message; errEl.hidden = false; btn.disabled = false; btn.textContent = 'Enregistrer'; });
    });
    var del = form.querySelector('[data-delete]');
    if (del) del.addEventListener('click', function () {
      if (!confirm('Supprimer l\'événement « ' + ev.title + ' » ? Les places redeviennent réservables.')) return;
      api('admin/event/' + ev.id, null, { method: 'DELETE' }).then(function () {
        closeSheet(true); delete db.events[ev.id]; rebuild(); render();
        toast('Événement supprimé — places à nouveau libres');
        refreshDays([ev.date]);
      }).catch(function (err) { errEl.textContent = err.message; errEl.hidden = false; });
    });
    loadDay();
    if (isNew) setTimeout(function () { form.title.focus(); }, 50);
  }

  // ---------- Notifications sur le téléphone (pilotes) ----------
  function b64ToBytes(b64) {
    var s = atob(b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4));
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function isStandalone() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
  function getRegistration() {
    return navigator.serviceWorker.getRegistration(C.push.scope).then(function (reg) {
      return reg || navigator.serviceWorker.register(C.push.sw, { scope: C.push.scope });
    });
  }
  function activeRegistration() {
    return getRegistration().then(function (reg) {
      if (reg.active) return reg;
      return new Promise(function (resolve) {
        var w = reg.installing || reg.waiting;
        if (!w) return resolve(reg);
        w.addEventListener('statechange', function () { if (w.state === 'activated') resolve(reg); });
      });
    });
  }
  function currentSubscription() {
    if (!C.push || !pushSupported()) return Promise.resolve(null);
    return navigator.serviceWorker.getRegistration(C.push.scope).then(function (reg) {
      return reg ? reg.pushManager.getSubscription() : null;
    }).catch(function () { return null; });
  }
  function subscribePush() {
    return Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') throw new Error('Autorisation refusée. Active les notifications pour ce site dans les réglages du téléphone.');
      return activeRegistration();
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(C.push.key) });
      });
    }).then(function (sub) {
      pushPref('on');
      return savePushSub(sub);
    });
  }
  // Envoie l'abonnement au site et donne au service worker l'adresse pour se réabonner seul
  function savePushSub(sub) {
    var url = C.api + 'pilot/push' + (C.api.indexOf('?') === -1 ? '?' : '&') + 'token=' + encodeURIComponent(C.token);
    if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage({ type: 'fvr-push-url', url: url, key: C.push.key });
    else navigator.serviceWorker.getRegistration(C.push.scope).then(function (reg) {
      var w = reg && (reg.active || reg.waiting || reg.installing);
      if (w) w.postMessage({ type: 'fvr-push-url', url: url, key: C.push.key });
    });
    return api('pilot/push', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sub.toJSON()) });
  }
  // Le pilote a-t-il désactivé lui-même les notifications ? ('off' = oui ; sinon on les garde actives)
  function pushPref(v) {
    try { if (v === undefined) return localStorage.getItem('fvr_push_pref'); if (v === null) localStorage.removeItem('fvr_push_pref'); else localStorage.setItem('fvr_push_pref', v); } catch (e) { return null; }
  }
  // Notifications toujours actives : à chaque ouverture du planning, l'abonnement est vérifié et
  // recréé sans rien demander s'il a été perdu (iPhone qui l'annule, données effacées…).
  // Si le téléphone exige un toucher, une bannière « Réactiver » s'affiche.
  var pushChecking = false, pushChecked = 0;
  function ensurePush() {
    if (!C.push || !pushSupported() || pushChecking || pushPref() === 'off') return;
    // Administrateur : seulement s'il a déjà activé les notifications sur cet appareil
    if (!C.me && pushPref() !== 'on') return;
    if (Date.now() - pushChecked < 60000) return;
    pushChecking = true;
    pushChecked = Date.now();
    var hadSub = false;
    var step = Notification.permission !== 'granted' ? Promise.reject(new Error('perm')) : activeRegistration().then(function (reg) {
      return reg.pushManager.getSubscription().then(function (sub) {
        hadSub = !!sub;
        return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(C.push.key) });
      });
    });
    // Sécurité : on n'attend pas plus de 20 s une réponse du service de notifications
    step = Promise.race([step, new Promise(function (_, no) { setTimeout(function () { no(new Error('timeout')); }, 20000); })]);
    step.then(function (sub) {
      return savePushSub(sub).then(function () {
        setPushOn(true);
        pushWarn(false);
        if (!hadSub) toast('Notifications réactivées sur ce téléphone');
      });
    }).catch(function () {
      currentSubscription().then(function (sub) {
        setPushOn(!!sub);
        pushWarn(!sub && Notification.permission !== 'denied' ? 'off' : (Notification.permission === 'denied' ? 'denied' : false));
      });
    }).then(function () { pushChecking = false; }, function () { pushChecking = false; });
  }
  function setPushOn(on) { if (on !== state.pushOn) { state.pushOn = on; if (state.data) render(); } }
  var warnEl = null;
  function pushWarn(kind) {
    if (!kind) { if (warnEl) { warnEl.remove(); warnEl = null; } return; }
    if (!warnEl) {
      warnEl = document.createElement('div');
      warnEl.className = 'g-pushwarn';
      document.body.appendChild(warnEl);
      warnEl.addEventListener('click', function (e) {
        if (e.target.closest('[data-pw-close]')) { pushWarn(false); return; }
        if (!e.target.closest('[data-pw-on]')) return;
        if (Notification.permission === 'denied') { openPush(); return; }
        subscribePush().then(function () { pushWarn(false); setPushOn(true); toast('Notifications réactivées'); })
          .catch(function () { openPush(); });
      });
    }
    warnEl.innerHTML = icon('belloff') + '<span>' + (kind === 'denied' ? 'Notifications bloquées sur ce téléphone' : 'Notifications coupées sur ce téléphone') + '</span>' +
      '<button type="button" data-pw-on>' + (kind === 'denied' ? 'Aide' : 'Réactiver') + '</button>' +
      '<button type="button" class="g-pw-x" data-pw-close aria-label="Fermer">' + icon('close') + '</button>';
  }
  function unsubscribePush() {
    pushPref('off');
    return currentSubscription().then(function (sub) {
      if (!sub) return;
      var endpoint = sub.endpoint;
      return sub.unsubscribe().then(function () {
        return api('pilot/push', null, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: endpoint }) });
      });
    });
  }

  function openPush() {
    var head = '<div class="g-sheet-bar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('close') + '</button>' +
      '<span class="g-sheet-title">Notifications</span></div><div class="g-sheet-body g-push">';
    var what = isPilot || C.me
      ? '<p class="g-muted">Tu reçois une notification sur ce téléphone quand un vol t\'est <b>attribué</b>, <b>retiré</b>, <b>déplacé</b> ou <b>annulé</b>.</p>'
      : '<p class="g-muted">Vous recevez une notification sur cet appareil à chaque <b>nouvelle réservation en ligne</b>, à chaque <b>demande d\'un pilote</b> et quand un pilote <b>déclare</b> ou <b>retire une absence</b>.</p>' +
        (C.token ? '' : '<p class="g-muted">Sur iPhone : ouvrez l\'agenda avec votre lien administrateur, ajoutez-le à l\'écran d\'accueil, puis activez ici.</p>');
    if (!pushSupported()) {
      var help = isIOS() && !isStandalone()
        ? '<ol class="g-steps"><li>Touche le bouton <b>Partager</b> (carré avec une flèche) de Safari.</li><li>Choisis <b>« Sur l\'écran d\'accueil »</b>.</li>' +
          '<li>Ouvre le planning depuis la nouvelle icône, puis touche 🔔 à nouveau.</li></ol><p class="g-muted">Sur iPhone, les notifications fonctionnent quand le planning est ajouté à l\'écran d\'accueil (iOS 16.4 ou plus récent).</p>'
        : '<p>Ce navigateur ne permet pas les notifications. Utilise Chrome, Firefox, Edge ou Safari à jour.</p>';
      return openSheet(head + what + help + '</div>', 'g-sheet-details');
    }
    var bg = openSheet(head + what + '<div class="g-push-state"><p class="g-muted">Vérification…</p></div><p class="g-error" hidden></p></div>', 'g-sheet-details');
    var box = bg.querySelector('.g-push-state'), errEl = bg.querySelector('.g-error');
    function fail(err) { errEl.textContent = err.message || String(err); errEl.hidden = false; }
    function show() {
      currentSubscription().then(function (sub) {
        state.pushOn = !!sub;
        render();
        if (Notification.permission === 'denied') {
          box.innerHTML = '<p>Les notifications sont <b>bloquées</b> pour ce site. Réactive-les dans les réglages du navigateur ou du téléphone, puis reviens ici.</p>';
        } else if (sub) {
          box.innerHTML = '<p class="g-push-ok">' + icon('bell') + ' Activées sur ce téléphone</p>' +
            '<div class="g-push-actions"><button type="button" class="g-save" data-push-test>Envoyer un test</button>' +
            '<button type="button" class="g-chipbtn" data-push-off>Désactiver</button></div>';
        } else {
          box.innerHTML = '<button type="button" class="g-save g-push-on" data-push-on>' + icon('bell') + ' Activer les notifications</button>';
        }
      });
    }
    bg.addEventListener('click', function (e) {
      var b = e.target.closest('[data-push-on], [data-push-off], [data-push-test]');
      if (!b) return;
      errEl.hidden = true;
      b.disabled = true;
      if (b.hasAttribute('data-push-on')) {
        subscribePush().then(function () {
          show();
          return api('pilot/push-test', null, { method: 'POST' }).catch(function () {});
        }).catch(function (err) { b.disabled = false; fail(err); });
      } else if (b.hasAttribute('data-push-off')) {
        unsubscribePush().then(function () { show(); toast('Notifications désactivées'); }).catch(function (err) { b.disabled = false; fail(err); });
      } else {
        api('pilot/push-test', null, { method: 'POST' }).then(function () { b.disabled = false; toast('Notification de test envoyée'); })
          .catch(function (err) { b.disabled = false; fail(err); });
      }
    });
    show();
  }

  // ---------- Recherche ----------
  function openSearch() {
    var bg = openSheet('<div class="g-sheet-bar g-searchbar"><button type="button" class="g-icon-btn" data-close aria-label="Fermer">' + icon('back') + '</button>' +
      '<input type="search" class="g-search-input" placeholder="Nom, téléphone ou référence" autocomplete="off" enterkeyhint="search"></div>' +
      '<div class="g-sheet-body g-results"><p class="g-muted">Tapez au moins 2 caractères.</p></div>', 'g-sheet-search');
    var input = bg.querySelector('input'), out = bg.querySelector('.g-results'), timer, req = 0;
    input.focus();
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var q = input.value.trim(), my = ++req;
        if (q.length < 2) { out.innerHTML = '<p class="g-muted">Tapez au moins 2 caractères.</p>'; return; }
        api('search', { q: q }).then(function (data) {
          if (my !== req) return;
          if (!data.bookings.length) { out.innerHTML = '<p class="g-muted">Aucune réservation trouvée.</p>'; return; }
          state.searchResults = data.bookings;
          out.innerHTML = data.bookings.map(function (b, i) {
            return '<button type="button" class="g-result" data-result="' + i + '"><i class="g-dot st-' + esc(b.status) + '"></i>' +
              '<span><b>' + esc(b.name) + '</b><small>' + esc(longDate(b.date)) + ' · ' + esc(b.time) + ' · ' + b.passengers + ' pax · ' + esc(b.phone) + '</small></span></button>';
          }).join('');
        }).catch(function (err) { out.innerHTML = '<p class="g-error">' + esc(err.message) + '</p>'; });
      }, 250);
    });
    out.addEventListener('click', function (e) {
      var r = e.target.closest('[data-result]');
      if (!r) return;
      var b = state.searchResults[+r.getAttribute('data-result')];
      closeSheet(true);
      state.anchor = b.date;
      load().then(function () { openBooking(findBooking(b.id) || b); });
    });
  }

  // ---------- Navigation ----------
  function shiftedAnchor(n) {
    if (n === 0) return C.today;
    if (state.view === 'day') return addDays(state.anchor, n);
    if (state.view === 'week') return addDays(state.anchor, 7 * n);
    if (state.view === 'four') return addDays(state.anchor, 4 * n);
    if (state.view === 'list') return addDays(state.anchor, 30 * n);
    var d = toDate(state.anchor);
    return toStr(new Date(d.getFullYear(), d.getMonth() + n, 1, 12));
  }
  function shift(n) {
    var next = shiftedAnchor(n);
    state.anim = next > state.anchor ? 'next' : next < state.anchor ? 'prev' : '';
    state.anchor = next;
    load();
  }
  function setView(v) { state.view = v; store('view', v); load(); }
  function closeMenus() { root.querySelectorAll('.g-menu').forEach(function (m) { m.hidden = true; }); }

  root.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest('.g-menu-wrap')) closeMenus();
    var el;
    if ((el = t.closest('[data-menu]'))) { var m = el.nextElementSibling; m.hidden = !m.hidden; return; }
    if ((el = t.closest('[data-view]'))) { closeMenus(); return setView(el.getAttribute('data-view')); }
    if ((el = t.closest('[data-nav]'))) return shift(+el.getAttribute('data-nav'));
    if ((el = t.closest('[data-mine]')) && !C.onlyMine) { state.mine = el.getAttribute('data-mine') === '1'; store('mine', state.mine ? '1' : '0'); return render(); }
    if ((el = t.closest('[data-mini]'))) {
      var d = toDate(state.anchor);
      state.anchor = toStr(new Date(d.getFullYear(), d.getMonth() + (+el.getAttribute('data-mini')), 1, 12));
      return load();
    }
    if (t.closest('[data-toggle-sidebar]')) {
      state.sidebar = !state.sidebar;
      if (!mq.matches) store('sidebar', state.sidebar ? '1' : '0');
      return state.sidebar ? load() : render();
    }
    if (t.closest('[data-sync]')) return refreshAll(true);
    if (t.closest('[data-search]')) return openSearch();
    if (t.closest('[data-new]')) return newBooking();
    if (t.closest('[data-create]')) return openCreate();
    if (t.closest('[data-openings]')) return openOpenings();
    if (t.closest('[data-push]')) return openPush();
    if (t.closest('[data-absence]')) return declareAbsence(state.view === 'day' || state.view === 'four' ? state.anchor : C.today);
    if (t.closest('[data-request]')) return requestBooking(state.view === 'day' || state.view === 'four' ? state.anchor : C.today);
    if ((el = t.closest('[data-free-time]'))) {
      // Tout créneau (vert, bleu, complet, fermé) : menu réserver / places / fermer / supprimer
      return openSlotMenu(el.getAttribute('data-free-date'), el.getAttribute('data-free-time'));
    }
    if ((el = t.closest('[data-event]'))) return openEvent(findEvent(+el.getAttribute('data-event')));
    if (t.closest('[data-list-more]')) { state.anchor = addDays(state.anchor, 30); return load(); }
    if ((el = t.closest('[data-goto]'))) {
      state.anchor = el.getAttribute('data-goto');
      if (el.hasAttribute('data-to-day')) { state.view = 'day'; store('view', 'day'); }
      if (mq.matches) state.sidebar = false;
      return load();
    }
    if ((el = t.closest('[data-id]')) && !t.closest('a')) return openBooking(findBooking(+el.getAttribute('data-id')));
    // Clic dans une zone vide de la grille : nouvelle réservation à cette heure
    if (C.canEdit && (el = t.closest('.g-col'))) return openCreate(el.getAttribute('data-date'), timeAt(el, e.clientY), quarterAt(el, e.clientY));
    if ((el = t.closest('.g-mday'))) {
      if (C.canEdit) return newBooking(el.getAttribute('data-date'));
      state.anchor = el.getAttribute('data-date'); state.view = 'day'; store('view', 'day'); return load();
    }
  });

  root.addEventListener('keydown', function (e) {
    var el = e.target.closest && e.target.closest('[data-id], [data-event]');
    if (el && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      if (el.hasAttribute('data-event')) openEvent(findEvent(+el.getAttribute('data-event')));
      else openBooking(findBooking(+el.getAttribute('data-id')));
    }
  });

  root.addEventListener('change', function (e) {
    if (e.target.hasAttribute('data-datepick') && e.target.value) { state.anchor = e.target.value; return load(); }
    if (e.target.hasAttribute('data-cancelled')) {
      state.showCancelled = e.target.checked;
      store('cancelled', state.showCancelled ? '1' : '0');
      render();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.sheet) return closeSheet();
    if (state.sheet || /INPUT|TEXTAREA|SELECT/.test((e.target.tagName || '')) || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key.toLowerCase();
    if (k === 'j') setView('day');
    else if (k === '4' || k === 'x') setView('four');
    else if (k === 's') setView('week');
    else if (k === 'm') setView('month');
    else if (k === 'p') setView('list');
    else if (k === 't') shift(0);
    else if (k === 'arrowleft') shift(-1);
    else if (k === 'arrowright') shift(1);
    else if (k === '/') { e.preventDefault(); openSearch(); }
    else if (k === 'c' && C.canEdit) newBooking();
    else if (k === 'e' && C.canEdit) newEvent();
  });

  // Déplacement immédiat à l'écran, enregistrement en arrière-plan, avec « Annuler »
  function moveBooking(b, date, time) {
    var old = { date: b.date, time: b.time };
    b.date = date; b.time = time; render();
    save(Object.assign({}, b)).then(function () {
      toast(b.name + ' → ' + longDate(date) + ' à ' + time, 'Annuler', function () {
        b.date = old.date; b.time = old.time; render();
        save(Object.assign({}, b)).then(function () { refreshDays([old.date, date]); });
      });
      refreshDays([old.date, date]);
    }).catch(function (err) {
      b.date = old.date; b.time = old.time; render();
      toast('Déplacement impossible : ' + err.message);
    });
  }

  // Heure exacte (au quart d'heure) d'une position verticale
  function quarterAt(col, clientY) {
    var hr = hourRange(), y = clientY - col.getBoundingClientRect().top;
    var m = Math.floor((hr[0] + y / hourHeight()) * 60 / 15) * 15;
    return hhmm(Math.max(0, Math.min(23 * 60 + 45, m)));
  }

  // Heure correspondant à une position verticale, arrondie au créneau le plus proche
  function timeAt(col, clientY, offset) {
    var hr = hourRange(), H = hourHeight();
    var y = clientY - col.getBoundingClientRect().top - (offset || 0);
    var m = Math.round((hr[0] + y / H) * 60);
    var slots = slotsFor(state.data, col.getAttribute('data-date'));
    if (slots.length) {
      var best = slots[0].time;
      slots.forEach(function (s) { if (Math.abs(mins(s.time) - m) < Math.abs(mins(best) - m)) best = s.time; });
      return best;
    }
    return hhmm(Math.max(0, Math.min(23 * 60 + 45, Math.round(m / 15) * 15)));
  }

  // ---------- Glisser-déposer (administrateur, ordinateur) ----------
  if (C.canEdit) {
    root.addEventListener('dragstart', function (e) {
      var el = e.target.closest && e.target.closest('.g-ev[draggable]');
      if (!el) return;
      state.dragging = true;
      state.drag = { id: +el.getAttribute('data-id'), offset: e.clientY - el.getBoundingClientRect().top };
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', el.getAttribute('data-id'));
      setTimeout(function () { el.classList.add('dragging'); }, 0);
    });
    root.addEventListener('dragend', function () {
      state.dragging = false;
      root.querySelectorAll('.dragging, .drop-hint').forEach(function (x) {
        if (x.classList.contains('drop-hint')) x.parentNode.removeChild(x); else x.classList.remove('dragging');
      });
    });
    root.addEventListener('dragover', function (e) {
      var col = e.target.closest && e.target.closest('.g-col');
      if (!col || !state.drag) return;
      e.preventDefault();
      var time = timeAt(col, e.clientY, state.drag.offset), hr = hourRange();
      var hint = root.querySelector('.drop-hint');
      if (!hint) { hint = document.createElement('div'); hint.className = 'drop-hint'; }
      if (hint.parentNode !== col) col.appendChild(hint);
      hint.style.top = ((mins(time) / 60 - hr[0]) * hourHeight()) + 'px';
      hint.style.height = (DURATION / 60 * hourHeight() - 3) + 'px';
      hint.textContent = time;
    });
    root.addEventListener('drop', function (e) {
      var col = e.target.closest && e.target.closest('.g-col');
      if (!col || !state.drag) return;
      e.preventDefault();
      var b = findBooking(state.drag.id), date = col.getAttribute('data-date'), time = timeAt(col, e.clientY, state.drag.offset);
      state.dragging = false;
      state.drag = null;
      if (!b || (b.date === date && b.time === time)) return render();
      moveBooking(b, date, time);
    });
  }

  // Balayage horizontal (téléphone) : jour / semaine / mois précédent ou suivant
  var touch = null;
  root.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1 || !e.target.closest('.g-content')) { touch = null; return; }
    touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  root.addEventListener('touchend', function (e) {
    if (!touch || state.sheet) return;
    var dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y;
    var fast = Date.now() - touch.t < 600;
    touch = null;
    if (fast && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && state.view !== 'list') shift(dx < 0 ? 1 : -1);
  }, { passive: true });

  // Ligne « maintenant » et nouvelles réservations : actualisation régulière
  setInterval(checkRev, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkRev(); });
  window.addEventListener('focus', checkRev);
  window.addEventListener('offline', function () { setSync('off'); });
  window.addEventListener('online', checkRev);
  mq.addEventListener && mq.addEventListener('change', function () { state.sidebar = !mq.matches && store('sidebar') !== '0'; render(); });

  load();
  if (C.push) {
    currentSubscription().then(function (sub) { setPushOn(!!sub); });
    setTimeout(ensurePush, 2500);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) ensurePush(); });
  }
})();
