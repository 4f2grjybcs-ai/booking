(function () {
  var root = document.querySelector('.fvr-booking');
  if (!root || !window.fvrConfig) return;

  var form = root.querySelector('.fvr-form');
  var flightsEl = root.querySelector('.fvr-flights');
  var slotsEl = root.querySelector('.fvr-slots');
  var dateEl = root.querySelector('.fvr-date');
  var paxEl = root.querySelector('.fvr-pax');
  var summaryEl = root.querySelector('.fvr-summary');
  var errorEl = root.querySelector('.fvr-error');
  var submitBtn = root.querySelector('.fvr-submit');

  var flights = [];
  var state = { flight: null, time: null, slots: null, slotsError: '', flightsError: false };

  // ---------- Langue : bouton FR | EN, mémorisé ; par défaut la langue du téléphone ----------
  var TEXT = {
    fr: {
      step1: 'Type de vol', loading: 'Chargement…', step2: 'Date, heure et passagers', date: 'Date', pax: 'Nombre de passagers',
      pickDate: 'Choisissez une date pour voir les horaires disponibles.',
      calHint: 'Les jours en vert ont encore des places : touchez un jour pour voir les horaires.',
      calErr: 'Impossible de charger les disponibilités.', prevMonth: 'Mois précédent', nextMonth: 'Mois suivant',
      legendFree: 'places libres', legendNone: 'complet / pas de vol', noMonth: 'Plus de place ce mois-ci, voyez le mois suivant.',
      timesFor: 'Horaires du', plShort: 'pl.', step3: 'Vos coordonnées', name: 'Nom et prénom',
      phone: 'Téléphone', email: 'E-mail', weights: 'Poids des passagers (kg)', weightsPh: 'ex. 75, 62', message: 'Message (facultatif)',
      messagePh: 'Occasion spéciale, bon cadeau, questions…',
      accept: 'Je confirme que les passagers sont en bonne santé et j\'accepte que le vol puisse être déplacé ou annulé en raison de la météo.',
      terms1: 'J\'ai lu et j\'accepte les', terms2: 'conditions générales', termsTitle: 'Conditions générales', iAccept: 'J\'accepte',
      close: 'Fermer', submit: 'Envoyer ma réservation', sending: 'Envoi en cours…', thanks: 'Merci !', yourRef: 'Votre référence :',
      noFlights: 'Aucun vol disponible pour le moment.', flightsErr: 'Impossible de charger les vols.', perPerson: '/ pers.',
      noSlots: 'Aucun vol possible ce jour-là. Merci de choisir une autre date.', loadingSlots: 'Chargement des horaires…',
      slotsErr: 'Impossible de charger les horaires.', full: 'complet', place: 'place', places: 'places',
      passenger: 'passager', passengers: 'passagers', at: 'à', total: 'Total :',
      deadline: 'Réservation en ligne {rule}. Pour un vol plus proche, appelez-nous.',
      errFlight: 'Veuillez choisir un type de vol.', errDate: 'Veuillez choisir une date.', errTime: 'Veuillez choisir un horaire.',
      errGeneric: 'Une erreur est survenue.', booked: 'Votre vol est réservé !', locale: 'fr-CH'
    },
    en: {
      step1: 'Flight type', loading: 'Loading…', step2: 'Date, time and passengers', date: 'Date', pax: 'Number of passengers',
      pickDate: 'Choose a date to see the available times.',
      calHint: 'Green days still have places: tap a day to see the times.',
      calErr: 'Unable to load availability.', prevMonth: 'Previous month', nextMonth: 'Next month',
      legendFree: 'places available', legendNone: 'full / no flights', noMonth: 'No places left this month, see next month.',
      timesFor: 'Times on', plShort: 'pl.', step3: 'Your details', name: 'Full name',
      phone: 'Phone', email: 'E-mail', weights: 'Passengers\' weight (kg)', weightsPh: 'e.g. 75, 62', message: 'Message (optional)',
      messagePh: 'Special occasion, gift voucher, questions…',
      accept: 'I confirm that the passengers are in good health and I accept that the flight may be moved or cancelled due to the weather.',
      terms1: 'I have read and accept the', terms2: 'terms and conditions', termsTitle: 'Terms and conditions', iAccept: 'I accept',
      close: 'Close', submit: 'Send my booking', sending: 'Sending…', thanks: 'Thank you!', yourRef: 'Your reference:',
      noFlights: 'No flights available at the moment.', flightsErr: 'Unable to load the flights.', perPerson: '/ person',
      noSlots: 'No flights possible on this day. Please choose another date.', loadingSlots: 'Loading times…',
      slotsErr: 'Unable to load the times.', full: 'full', place: 'place', places: 'places',
      passenger: 'passenger', passengers: 'passengers', at: 'at', total: 'Total:',
      deadline: 'Online booking {rule}. For an earlier flight, please call us.',
      errFlight: 'Please choose a flight type.', errDate: 'Please choose a date.', errTime: 'Please choose a time.',
      errGeneric: 'An error occurred.', booked: 'Your flight is booked!', locale: 'en-GB'
    }
  };
  function store(v) {
    try { if (v === undefined) return localStorage.getItem('fvr_lang'); localStorage.setItem('fvr_lang', v); } catch (e) { return null; }
  }
  var lang = store() || ((navigator.language || 'fr').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en');
  if (!TEXT[lang]) lang = 'fr';
  function t(key) { return TEXT[lang][key]; }

  var deadlineEl = null;
  function applyLang() {
    root.setAttribute('lang', lang);
    root.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    root.querySelectorAll('[data-tp]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-tp')); });
    root.querySelectorAll('[data-lang-only]').forEach(function (el) { el.hidden = el.getAttribute('data-lang-only') !== lang; });
    root.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    var close = root.querySelector('.fvr-terms-close');
    if (close) close.setAttribute('aria-label', t('close'));
    var rule = fvrConfig.deadline && fvrConfig.deadline[lang];
    if (rule) {
      if (!deadlineEl) {
        deadlineEl = document.createElement('p');
        deadlineEl.className = 'fvr-muted fvr-deadline';
        var hint = root.querySelector('.fvr-cal-hint');
        hint.parentNode.insertBefore(deadlineEl, hint);
      }
      deadlineEl.textContent = t('deadline').replace('{rule}', rule);
    }
    if (!submitBtn.disabled) submitBtn.textContent = t('submit');
    renderFlights();
    renderCal();
    renderSlots();
    if (errorEl.textContent && !errorEl.hidden) errorEl.hidden = true;
  }
  root.querySelector('.fvr-lang').addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]');
    if (!b || b.getAttribute('data-lang') === lang) return;
    lang = b.getAttribute('data-lang');
    store(lang);
    applyLang();
  });

  // Fonctionne avec ou sans permaliens (…/wp-json/fvr/v1/ ou …/?rest_route=/fvr/v1/)
  function api(path, params) {
    var url = fvrConfig.api + path;
    var qs = params ? new URLSearchParams(params).toString() : '';
    if (qs) url += (url.indexOf('?') === -1 ? '?' : '&') + qs;
    return url;
  }

  function getJSON(res) {
    return res.json().then(function (data) {
      if (!res.ok) throw new Error(data.message || data.error || t('errGeneric'));
      return data;
    });
  }

  function chf(n) {
    return 'CHF ' + Math.round(Number(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  }

  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s == null ? '' : String(s);
    return d.innerHTML;
  }

  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = !msg;
  }

  // Texte du vol dans la langue choisie (version anglaise si renseignée)
  function tr(f, key) { return lang === 'en' && f[key + '_en'] ? f[key + '_en'] : f[key]; }

  function renderFlights() {
    if (state.flightsError) {
      flightsEl.innerHTML = '<p class="fvr-error">' + esc(t('flightsErr')) + '</p>';
      return;
    }
    if (!flights.length) {
      if (state.flightsLoaded) flightsEl.innerHTML = '<p class="fvr-muted">' + esc(t('noFlights')) + '</p>';
      return;
    }
    var checked = state.flight ? String(state.flight.id) : '';
    flightsEl.innerHTML = flights.map(function (f) {
      return '<label class="fvr-card">' +
        '<input type="radio" name="flight_id" value="' + esc(f.id) + '"' + (String(f.id) === checked ? ' checked' : '') + '>' +
        '<span class="fvr-card-body">' +
        '<span class="fvr-card-title">' + esc(tr(f, 'name')) + '</span>' +
        (tr(f, 'duration') ? '<span class="fvr-card-meta">' + esc(tr(f, 'duration')) + '</span>' : '') +
        (tr(f, 'description') ? '<span class="fvr-card-desc">' + esc(tr(f, 'description')) + '</span>' : '') +
        '<span class="fvr-card-price">' + chf(f.price) + ' <small>' + esc(t('perPerson')) + '</small></span>' +
        '</span></label>';
    }).join('');
  }

  function renderSlots() {
    var pax = parseInt(paxEl.value, 10);
    slotsEl.hidden = !dateEl.value;
    if (!dateEl.value) return;
    var head = '<p class="fvr-slots-head">' + esc(t('timesFor')) + ' ' + esc(longDate(dateEl.value)) + '</p>';
    if (state.slotsError) {
      slotsEl.innerHTML = head + '<p class="fvr-error">' + esc(state.slotsError) + '</p>';
      return;
    }
    if (state.slots === null) {
      slotsEl.innerHTML = head + '<p class="fvr-muted">' + esc(t('loadingSlots')) + '</p>';
      return;
    }
    if (!state.slots.length) {
      slotsEl.innerHTML = head + '<p class="fvr-muted">' + esc(t('noSlots')) + '</p>';
      state.time = null;
      updateSummary();
      return;
    }
    var stillValid = false;
    slotsEl.innerHTML = head + state.slots.map(function (s) {
      var ok = s.remaining >= pax;
      if (ok && s.time === state.time) stillValid = true;
      var label = s.remaining === 0 ? t('full') : s.remaining + ' ' + (s.remaining > 1 ? t('places') : t('place'));
      return '<label class="fvr-slot' + (ok ? '' : ' fvr-disabled') + '">' +
        '<input type="radio" name="time" value="' + esc(s.time) + '"' + (ok ? '' : ' disabled') +
        (ok && s.time === state.time ? ' checked' : '') + '>' +
        '<span><strong>' + esc(s.time) + '</strong><small>' + label + '</small></span></label>';
    }).join('');
    if (!stillValid) state.time = null;
    updateSummary();
  }

  function loadSlots() {
    state.time = null;
    state.slots = null;
    state.slotsError = '';
    updateSummary();
    if (!dateEl.value) return;
    var date = dateEl.value;
    if (cal.days[date]) state.slots = cal.days[date];
    renderSlots();
    // Rafraîchit le jour choisi (les places ont pu changer depuis l'affichage du calendrier)
    fetch(api('availability', { date: date }), { cache: 'no-store' })
      .then(getJSON)
      .then(function (data) {
        cal.days[date] = data.slots || [];
        renderCal();
        if (dateEl.value !== date) return;
        state.slots = cal.days[date];
        renderSlots();
      })
      .catch(function (err) {
        if (dateEl.value !== date || state.slots) return;
        state.slotsError = err.message || t('slotsErr');
        renderSlots();
      });
  }

  function updateSummary() {
    var pax = parseInt(paxEl.value, 10);
    if (!state.flight || !state.time || !dateEl.value) {
      summaryEl.hidden = true;
      return;
    }
    var dateTxt = longDate(dateEl.value);
    summaryEl.innerHTML = '<strong>' + esc(tr(state.flight, 'name')) + '</strong> · ' + esc(dateTxt) + ' ' + t('at') + ' ' + esc(state.time) +
      ' · ' + pax + ' ' + (pax > 1 ? t('passengers') : t('passenger')) +
      '<span class="fvr-total">' + t('total') + ' ' + chf(state.flight.price * pax) + '</span>';
    summaryEl.hidden = false;
  }

  flightsEl.addEventListener('change', function (e) {
    if (e.target.name === 'flight_id') {
      state.flight = flights.find(function (f) { return String(f.id) === e.target.value; });
      updateSummary();
    }
  });
  slotsEl.addEventListener('change', function (e) {
    if (e.target.name === 'time') {
      state.time = e.target.value;
      updateSummary();
    }
  });
  paxEl.addEventListener('change', function () { renderCal(); renderSlots(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    showError('');
    if (!state.flight) return showError(t('errFlight'));
    if (!dateEl.value) return showError(t('errDate'));
    if (!state.time) return showError(t('errTime'));
    if (!form.reportValidity()) return;

    var payload = { lang: lang };
    new FormData(form).forEach(function (v, k) { payload[k] = v; });

    submitBtn.disabled = true;
    submitBtn.textContent = t('sending');
    fetch(api('book'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(getJSON)
      .then(function (data) {
        root.querySelector('.fvr-done-ref').textContent = data.reference;
        root.querySelector('.fvr-done-msg').textContent = data.message || t('booked');
        form.hidden = true;
        root.querySelector('.fvr-done').hidden = false;
        root.scrollIntoView({ behavior: 'smooth' });
      })
      .catch(function (err) {
        showError(err.message || t('errGeneric'));
        cal.loaded = {};
        renderCal();
        loadSlots();
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = t('submit');
      });
  });

  // Conditions générales : lecture dans une fenêtre, « J'accepte » coche la case
  var dlg = root.querySelector('.fvr-terms-dialog');
  if (dlg) {
    var open = function (e) { e.preventDefault(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); };
    var close = function () { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
    root.querySelector('.fvr-terms-link').addEventListener('click', open);
    dlg.querySelector('.fvr-terms-close').addEventListener('click', close);
    dlg.querySelector('.fvr-terms-accept').addEventListener('click', function () { form.terms.checked = true; close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  }

  // ---------- Calendrier : les jours avec des places libres sont visibles directement ----------
  // Dates possibles : d'aujourd'hui (heure suisse du site) à +maxDays jours, après la fermeture des réservations
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addDays(s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); }
  function longDate(s) {
    return new Date(s + 'T12:00:00').toLocaleDateString(t('locale'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  var calEl = root.querySelector('.fvr-cal');
  var minDate = fvrConfig.minDate && fvrConfig.minDate > fvrConfig.today ? fvrConfig.minDate : fvrConfig.today;
  var maxDate = addDays(fvrConfig.today, fvrConfig.maxDays);
  if (fvrConfig.maxDate && fvrConfig.maxDate < maxDate) maxDate = fvrConfig.maxDate;
  var cal = { month: minDate.slice(0, 7), days: {}, loaded: {}, loading: {}, error: false, auto: true };

  function monthBounds(m) {
    var d = new Date(m + '-01T12:00:00');
    var last = new Date(d.getFullYear(), d.getMonth() + 1, 0, 12);
    return { first: m + '-01', last: iso(last), start: d };
  }
  function shiftMonth(m, n) { var d = new Date(m + '-01T12:00:00'); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7); }
  function freeFor(date) {
    var pax = parseInt(paxEl.value, 10), best = 0, ok = false;
    (cal.days[date] || []).forEach(function (s) { if (s.remaining > best) best = s.remaining; if (s.remaining >= pax) ok = true; });
    return { ok: ok, best: best };
  }

  function loadMonth(m) {
    if (cal.loaded[m] || cal.loading[m]) return;
    var b = monthBounds(m);
    var from = b.first < minDate ? minDate : b.first, to = b.last > maxDate ? maxDate : b.last;
    if (from > to) { cal.loaded[m] = true; return; }
    cal.loading[m] = true;
    fetch(api('availability-range', { from: from, to: to }), { cache: 'no-store' })
      .then(getJSON)
      .then(function (data) {
        Object.keys(data.days || {}).forEach(function (d) { cal.days[d] = data.days[d]; });
        cal.loaded[m] = true;
        cal.error = false;
        // Au premier affichage : passe au mois suivant s'il n'y a plus de place ce mois-ci
        if (cal.auto && m === cal.month) {
          var any = Object.keys(data.days || {}).some(function (d) { return freeFor(d).ok; });
          var next = shiftMonth(m, 1);
          if (!any && next + '-01' <= maxDate && next <= shiftMonth(minDate.slice(0, 7), 3)) { cal.month = next; loadMonth(next); }
          else cal.auto = false;
        }
      })
      .catch(function () { cal.error = true; cal.loaded[m] = true; cal.auto = false; })
      .finally(function () { cal.loading[m] = false; renderCal(); });
  }

  function renderCal() {
    var m = cal.month, b = monthBounds(m);
    var title = b.start.toLocaleDateString(t('locale'), { month: 'long', year: 'numeric' });
    var canPrev = m > minDate.slice(0, 7), canNext = shiftMonth(m, 1) + '-01' <= maxDate;
    var html = '<div class="fvr-cal-head">' +
      '<button type="button" class="fvr-cal-nav" data-nav="-1" aria-label="' + esc(t('prevMonth')) + '"' + (canPrev ? '' : ' disabled') + '>‹</button>' +
      '<strong>' + esc(title.charAt(0).toUpperCase() + title.slice(1)) + '</strong>' +
      '<button type="button" class="fvr-cal-nav" data-nav="1" aria-label="' + esc(t('nextMonth')) + '"' + (canNext ? '' : ' disabled') + '>›</button></div>';
    html += '<div class="fvr-cal-grid">';
    // En-têtes lundi → dimanche
    for (var w = 0; w < 7; w++) {
      var wd = new Date(2024, 0, 1 + w, 12); // 1er janvier 2024 = lundi
      html += '<span class="fvr-cal-wd">' + esc(wd.toLocaleDateString(t('locale'), { weekday: 'short' }).replace('.', '')) + '</span>';
    }
    var lead = (b.start.getDay() + 6) % 7;
    for (var i = 0; i < lead; i++) html += '<span></span>';
    var loading = !cal.loaded[m], anyFree = false;
    for (var d = b.first; d <= b.last; d = addDays(d, 1)) {
      var num = parseInt(d.slice(8), 10);
      var inRange = d >= minDate && d <= maxDate;
      var f = freeFor(d), cls = 'fvr-day', extra = '';
      if (!inRange) cls += ' fvr-day-out';
      else if (loading) cls += ' fvr-day-wait';
      else if (f.ok) { cls += ' fvr-day-free'; anyFree = true; extra = '<small>' + f.best + ' ' + esc(t('plShort')) + '</small>'; }
      else cls += ' fvr-day-none';
      if (d === dateEl.value) cls += ' fvr-day-sel';
      var clickable = inRange && !loading && f.ok;
      html += '<button type="button" class="' + cls + '" data-day="' + d + '"' + (clickable ? '' : ' disabled') +
        (d === dateEl.value ? ' aria-pressed="true"' : '') + '><span>' + num + '</span>' + extra + '</button>';
    }
    html += '</div>';
    html += '<div class="fvr-cal-legend"><span><i class="fvr-dot-free"></i>' + esc(t('legendFree')) + '</span>' +
      '<span><i class="fvr-dot-none"></i>' + esc(t('legendNone')) + '</span></div>';
    if (cal.error) html += '<p class="fvr-error">' + esc(t('calErr')) + '</p>';
    else if (!loading && !anyFree && canNext) html += '<p class="fvr-muted fvr-cal-note">' + esc(t('noMonth')) + '</p>';
    calEl.innerHTML = html;
    loadMonth(m);
  }

  calEl.addEventListener('click', function (e) {
    var nav = e.target.closest('[data-nav]');
    if (nav && !nav.disabled) {
      cal.auto = false;
      cal.month = shiftMonth(cal.month, parseInt(nav.getAttribute('data-nav'), 10));
      renderCal();
      return;
    }
    var day = e.target.closest('[data-day]');
    if (!day || day.disabled) return;
    dateEl.value = day.getAttribute('data-day');
    renderCal();
    loadSlots();
    if (slotsEl.getBoundingClientRect().top > window.innerHeight - 80) slotsEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  applyLang();

  fetch(api('flights'))
    .then(getJSON)
    .then(function (data) {
      flights = data.flights || [];
      state.flightsLoaded = true;
      renderFlights();
    })
    .catch(function () {
      state.flightsError = true;
      renderFlights();
    });
})();
