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
      pickDate: 'Choisissez une date pour voir les horaires disponibles.', step3: 'Vos coordonnées', name: 'Nom et prénom',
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
      pickDate: 'Choose a date to see the available times.', step3: 'Your details', name: 'Full name',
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
        slotsEl.parentNode.insertBefore(deadlineEl, slotsEl);
      }
      deadlineEl.textContent = t('deadline').replace('{rule}', rule);
    }
    if (!submitBtn.disabled) submitBtn.textContent = t('submit');
    renderFlights();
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
    if (!dateEl.value) return;
    if (state.slotsError) {
      slotsEl.innerHTML = '<p class="fvr-error">' + esc(state.slotsError) + '</p>';
      return;
    }
    if (state.slots === null) {
      slotsEl.innerHTML = '<p class="fvr-muted">' + esc(t('loadingSlots')) + '</p>';
      return;
    }
    if (!state.slots.length) {
      slotsEl.innerHTML = '<p class="fvr-muted">' + esc(t('noSlots')) + '</p>';
      state.time = null;
      updateSummary();
      return;
    }
    var stillValid = false;
    slotsEl.innerHTML = state.slots.map(function (s) {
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
    renderSlots();
    fetch(api('availability', { date: dateEl.value }), { cache: 'no-store' })
      .then(getJSON)
      .then(function (data) {
        state.slots = data.slots || [];
        renderSlots();
      })
      .catch(function (err) {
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
    var d = new Date(dateEl.value + 'T12:00:00');
    var dateTxt = d.toLocaleDateString(t('locale'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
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
  dateEl.addEventListener('change', loadSlots);
  paxEl.addEventListener('change', renderSlots);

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

  // Dates possibles : d'aujourd'hui (heure suisse du site) à +maxDays jours
  // Fermeture des réservations (la veille à une heure donnée, ou X h avant) : pas de date plus proche
  dateEl.min = fvrConfig.minDate && fvrConfig.minDate > fvrConfig.today ? fvrConfig.minDate : fvrConfig.today;
  var max = new Date(fvrConfig.today + 'T12:00:00');
  max.setDate(max.getDate() + fvrConfig.maxDays);
  dateEl.max = max.toISOString().slice(0, 10);
  if (fvrConfig.maxDate && fvrConfig.maxDate < dateEl.max) dateEl.max = fvrConfig.maxDate;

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
