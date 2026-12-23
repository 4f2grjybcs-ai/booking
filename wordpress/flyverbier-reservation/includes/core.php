<?php
// Logique commune : réglages, disponibilités, création des réservations, e-mails.

if (!defined('ABSPATH')) {
    exit;
}

function fvr_cap(): string
{
    // Rôle requis pour gérer les réservations (administrateur par défaut)
    return apply_filters('fvr_capability', 'manage_options');
}

function fvr_default_settings(): array
{
    return [
        'admin_email'       => get_option('admin_email'),
        'send_client_email' => 1,
        'ref_prefix'        => 'FV',
        'max_days_ahead'    => 365,
        'booking_until'     => '',
        'close_mode'        => 'eve',   // 'eve' = fermé la veille à close_time ; 'hours' = min_hours_before heures avant
        'close_time'        => '18:00',
        'min_hours_before'  => 24,
        'contact_phone'     => '',
        'pilot_flight_price' => 100,
    ] + fvr_mail_defaults();
}

function fvr_settings(): array
{
    return array_merge(fvr_default_settings(), (array) get_option('fvr_settings', []));
}

function fvr_status_labels(): array
{
    return [
        'pending'   => 'En attente',
        'confirmed' => 'Confirmée',
        'done'      => 'Effectuée',
        'cancelled' => 'Annulée',
        'request'   => 'Demande pilote',
    ];
}

function fvr_valid_date($d): bool
{
    if (!is_string($d)) {
        return false;
    }
    $dt = DateTime::createFromFormat('Y-m-d', $d);
    return $dt && $dt->format('Y-m-d') === $d;
}

function fvr_today(): string
{
    return current_time('Y-m-d');
}

function fvr_now(): string
{
    return current_time('mysql');
}

function fvr_active_flights(): array
{
    global $wpdb;
    return $wpdb->get_results('SELECT id, name, description, duration, name_en, description_en, duration_en, price FROM ' . fvr_table('flights')
        . ' WHERE active = 1 ORDER BY sort_order, id', ARRAY_A);
}

/**
 * Dernier jour réservable en ligne : « X jours à l'avance », limité par la date de fin choisie.
 */
function fvr_booking_last_day(): string
{
    $s = fvr_settings();
    $last = wp_date('Y-m-d', strtotime('+' . (int) $s['max_days_ahead'] . ' days'));
    if (fvr_valid_date($s['booking_until'] ?? '') && $s['booking_until'] < $last) {
        $last = $s['booking_until'];
    }
    return $last;
}

/**
 * Premier moment réservable en ligne, au format « Y-m-d H:i » (heure du site).
 * Mode « veille » : le jour J ferme la veille à l'heure choisie (ex. 18:00) ;
 * mode « heures » : au plus tard X heures avant le vol.
 */
function fvr_booking_cutoff(): string
{
    $s = fvr_settings();
    if ($s['close_mode'] === 'eve') {
        $today = fvr_today();
        $days = current_time('H:i') < $s['close_time'] ? 1 : 2;
        return gmdate('Y-m-d', strtotime($today . ' 12:00:00 +' . $days . ' days')) . ' 00:00';
    }
    return wp_date('Y-m-d H:i', time() + max(0, (int) $s['min_hours_before']) * HOUR_IN_SECONDS);
}

// Règle de fermeture en clair : « jusqu'à la veille à 18h00 », « jusqu'à 24 h avant le vol »…
function fvr_booking_rule_text(string $lang = 'fr'): string
{
    $s = fvr_settings();
    if ($s['close_mode'] === 'eve') {
        return $lang === 'en' ? 'until ' . $s['close_time'] . ' the day before'
            : 'jusqu\'à la veille à ' . str_replace(':', 'h', $s['close_time']);
    }
    $h = (int) $s['min_hours_before'];
    if (!$h) {
        return '';
    }
    return $lang === 'en' ? 'up to ' . $h . ' hours before the flight' : 'jusqu\'à ' . $h . ' h avant le vol';
}

// Langue du client (page de réservation et e-mails) : 'fr' ou 'en'
function fvr_lang($lang): string
{
    return $lang === 'en' ? 'en' : 'fr';
}

// Texte selon la langue du client
function fvr_t(string $lang, string $fr, string $en): string
{
    return $lang === 'en' ? $en : $fr;
}

// Réservations actives d'un jour : [['time' => …, 'pax' => places prises (sans les places « je vole aussi »)]]
function fvr_day_bookings(string $date, int $excludeId = 0): array
{
    global $wpdb;
    return array_map(function ($r) {
        return ['time' => $r['time'], 'pax' => (int) $r['pax']];
    }, $wpdb->get_results($wpdb->prepare('SELECT time, passengers - extra_seats AS pax FROM ' . fvr_table('bookings')
        . " WHERE date = %s AND status <> 'cancelled' AND id <> %d", $date, $excludeId), ARRAY_A) ?: []);
}

/**
 * Places prises sur un créneau : réservations à cette heure + réservations à une heure « libre »
 * (hors créneaux, ex. 11:00) qui chevauchent ce créneau (un vol dure 1 h).
 */
function fvr_slot_taken(array $rows, string $time, array $slotTimes): int
{
    $t = fvr_minutes($time);
    $n = 0;
    foreach ($rows as $r) {
        if ($r['time'] === $time || (!in_array($r['time'], $slotTimes, true) && abs(fvr_minutes($r['time']) - $t) < FVR_SLOT_MINUTES)) {
            $n += $r['pax'];
        }
    }
    return $n;
}

/**
 * Places restantes par créneau pour une date. [] si la date est fermée ou hors période.
 */
function fvr_availability(string $date): array
{
    global $wpdb;
    $today = fvr_today();
    $max = fvr_booking_last_day();
    if ($date < $today || $date > $max) {
        return [];
    }
    if ($wpdb->get_var($wpdb->prepare('SELECT COUNT(*) FROM ' . fvr_table('blocked') . ' WHERE date = %s', $date))) {
        return [];
    }

    $rows = fvr_day_bookings($date);

    // Délai minimum (ex. 24 h) : les créneaux trop proches ne sont plus proposés en ligne
    $cutoff = max(fvr_booking_cutoff(), current_time('Y-m-d H:i'));
    if ($date < substr($cutoff, 0, 10)) {
        return [];
    }
    $events = fvr_events_between($date, $date);
    $out = [];
    $daySlots = fvr_slots_for_date($date);
    // Horaires habituels + créneaux ajoutés depuis l'agenda (ponctuels ou récurrents)
    foreach ($daySlots as $time => $capacity) {
        $s = ['time' => $time, 'capacity' => $capacity];
        if ($date . ' ' . $time <= $cutoff) {
            continue;
        }
        // Les événements (météo, pilote absent…) retirent des places libres
        $blocked = fvr_event_blocked($events, $date, $s['time']);
        $free = $blocked === PHP_INT_MAX ? 0 : (int) $s['capacity'] - fvr_slot_taken($rows, $time, array_keys($daySlots)) - $blocked;
        $out[] = ['time' => $s['time'], 'remaining' => max(0, $free)];
    }
    return $out;
}

function fvr_generate_reference(): string
{
    global $wpdb;
    $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    $prefix = preg_replace('/[^A-Z0-9]/', '', strtoupper(fvr_settings()['ref_prefix'])) ?: 'R';
    do {
        $ref = $prefix . '-';
        for ($i = 0; $i < 6; $i++) {
            $ref .= $chars[random_int(0, strlen($chars) - 1)];
        }
    } while ($wpdb->get_var($wpdb->prepare('SELECT COUNT(*) FROM ' . fvr_table('bookings') . ' WHERE reference = %s', $ref)));
    return $ref;
}

// Verrou MySQL pour éviter la surréservation si deux clients réservent le même créneau en même temps
function fvr_lock(bool $acquire): void
{
    global $wpdb;
    $suppress = $wpdb->suppress_errors(true);
    $wpdb->query($acquire ? "SELECT GET_LOCK('fvr_booking', 10)" : "SELECT RELEASE_LOCK('fvr_booking')");
    $wpdb->suppress_errors($suppress);
}

/**
 * Enregistre une réservation client. Retourne ['reference' => ..., 'total' => ...] ou WP_Error.
 */
function fvr_create_booking(array $in)
{
    global $wpdb;

    $date    = trim((string) ($in['date'] ?? ''));
    $time    = trim((string) ($in['time'] ?? ''));
    $pax     = (int) ($in['passengers'] ?? 0);
    $name    = sanitize_text_field($in['name'] ?? '');
    $email   = sanitize_email($in['email'] ?? '');
    $phone   = sanitize_text_field($in['phone'] ?? '');
    $weights = mb_substr(sanitize_text_field($in['weights'] ?? ''), 0, 200);
    $message = mb_substr(sanitize_textarea_field($in['message'] ?? ''), 0, 2000);
    $lang    = fvr_lang($in['lang'] ?? 'fr');
    $t = function ($fr, $en) use ($lang) { return fvr_t($lang, $fr, $en); };

    $errors = [];
    if (!fvr_valid_date($date)) $errors[] = $t('Date invalide.', 'Invalid date.');
    if ($pax < 1 || $pax > 20) $errors[] = $t('Nombre de passagers invalide.', 'Invalid number of passengers.');
    if (mb_strlen($name) < 2 || mb_strlen($name) > 100) $errors[] = $t('Nom requis.', 'Name required.');
    if (!is_email($email)) $errors[] = $t('E-mail invalide.', 'Invalid e-mail address.');
    if (!preg_match('/^[0-9 +().\-]{6,25}$/', $phone)) $errors[] = $t('Téléphone invalide.', 'Invalid phone number.');
    if (empty($in['accept'])) $errors[] = $t('Veuillez accepter les conditions.', 'Please accept the conditions.');
    if (fvr_terms_html() !== '' && empty($in['terms'])) $errors[] = $t('Veuillez accepter les conditions générales.', 'Please accept the terms and conditions.');

    $flight = $wpdb->get_row($wpdb->prepare('SELECT * FROM ' . fvr_table('flights') . ' WHERE id = %d AND active = 1',
        (int) ($in['flight_id'] ?? 0)), ARRAY_A);
    if (!$flight) $errors[] = $t('Type de vol invalide.', 'Invalid flight type.');

    if ($errors) {
        return new WP_Error('invalid', implode(' ', $errors), ['status' => 422]);
    }

    fvr_lock(true);
    $slot = null;
    foreach (fvr_availability($date) as $s) {
        if ($s['time'] === $time) {
            $slot = $s;
        }
    }
    if (!$slot) {
        fvr_lock(false);
        return new WP_Error('unavailable', $t("Ce créneau n'est pas disponible.", 'This time slot is no longer available.'), ['status' => 409]);
    }
    if ($slot['remaining'] < $pax) {
        fvr_lock(false);
        return new WP_Error('full', $t("Il ne reste que {$slot['remaining']} place(s) sur ce créneau.",
            "Only {$slot['remaining']} place(s) left at this time."), ['status' => 409]);
    }

    $ref = fvr_generate_reference();
    $total = (float) $flight['price'] * $pax;
    $ok = $wpdb->insert(fvr_table('bookings'), [
        'reference' => $ref, 'date' => $date, 'time' => $time, 'flight_id' => $flight['id'],
        'flight_name' => $flight['name'], 'price' => $total, 'passengers' => $pax, 'name' => $name,
        'email' => $email, 'phone' => $phone, 'weights' => $weights, 'message' => $message, 'lang' => $lang,
        'source' => 'online',
        // Confirmation immédiate (réglable) : le client clique, c'est réservé
        'status' => fvr_settings()['auto_confirm'] ? 'confirmed' : 'pending', 'admin_notes' => '', 'created_at' => fvr_now(), 'updated_at' => fvr_now(),
    ]);
    $bookingId = (int) $wpdb->insert_id;
    if ($ok) {
        fvr_update_booking_pilots($bookingId, null, true);
        fvr_notify_changes(null, fvr_booking_snapshot($bookingId));
        fvr_notify_admin('🆕 Nouvelle réservation en ligne', fvr_short_date($date) . ' à ' . $time . ' · ' . $name . ' (' . $pax . ' pax) · ' . $flight['name'], $date);
    }
    fvr_lock(false);
    if (!$ok) {
        return new WP_Error('db', $t('Erreur serveur, veuillez réessayer.', 'Server error, please try again.'), ['status' => 500]);
    }

    fvr_send_booking_emails($bookingId);
    return ['reference' => $ref, 'total' => $total, 'message' => fvr_screen_message($bookingId)];
}

/**
 * Création / modification d'une réservation par l'administrateur (back office et calendrier).
 * Pas de contrôle de capacité : l'administrateur peut surbooker volontairement.
 * Retourne l'id de la réservation ou WP_Error.
 */
function fvr_save_booking(array $p, int $id = 0)
{
    global $wpdb;
    $status = (string) ($p['status'] ?? '');
    if (!fvr_valid_date($p['date'] ?? null) || !preg_match('/^\d{2}:\d{2}$/', (string) ($p['time'] ?? ''))
        || trim((string) ($p['name'] ?? '')) === '' || (int) ($p['passengers'] ?? 0) < 1
        || !isset(fvr_status_labels()[$status])) {
        return new WP_Error('invalid', 'Veuillez remplir date, heure, nom et passagers.', ['status' => 422]);
    }
    $existing = null;
    if ($id) {
        $existing = $wpdb->get_row($wpdb->prepare('SELECT * FROM ' . fvr_table('bookings') . ' WHERE id = %d', $id), ARRAY_A);
        if (!$existing) {
            return new WP_Error('not_found', 'Réservation introuvable.', ['status' => 404]);
        }
    }
    $flightId = (int) ($p['flight_id'] ?? 0);
    $flightName = $flightId ? $wpdb->get_var($wpdb->prepare('SELECT name FROM ' . fvr_table('flights') . ' WHERE id = %d', $flightId)) : null;
    $data = [
        'date' => $p['date'], 'time' => $p['time'],
        'flight_id' => $flightName ? $flightId : null,
        'flight_name' => $flightName ?: ($existing['flight_name'] ?? sanitize_text_field($p['flight_name'] ?? 'Vol')),
        'price' => (float) ($p['price'] ?? 0), 'passengers' => (int) $p['passengers'],
        'name' => sanitize_text_field($p['name']), 'email' => sanitize_email($p['email'] ?? ''),
        'phone' => sanitize_text_field($p['phone'] ?? ''), 'weights' => sanitize_text_field($p['weights'] ?? ''),
        'message' => sanitize_textarea_field($p['message'] ?? ''), 'status' => $status,
        'admin_notes' => sanitize_textarea_field($p['admin_notes'] ?? ''), 'updated_at' => fvr_now(),
    ];
    // Date d'annulation (statistiques)
    if ($status === 'cancelled' && ($existing['status'] ?? '') !== 'cancelled') {
        $data['cancelled_at'] = fvr_now();
    } elseif ($status !== 'cancelled' && $existing) {
        $data['cancelled_at'] = null;
    }
    if ($id) {
        $before = fvr_booking_snapshot($id);
        $wpdb->update(fvr_table('bookings'), $data, ['id' => $id]);
        fvr_update_booking_pilots($id, $p['pilots'] ?? null, false);
        fvr_notify_changes($before, fvr_booking_snapshot($id));
        return $id;
    }
    $data['reference'] = fvr_generate_reference();
    $data['created_at'] = fvr_now();
    $data['source'] = 'admin';
    if (!$wpdb->insert(fvr_table('bookings'), $data)) {
        return new WP_Error('db', "Erreur lors de l'enregistrement.", ['status' => 500]);
    }
    $id = (int) $wpdb->insert_id;
    fvr_update_booking_pilots($id, $p['pilots'] ?? null, true);
    fvr_notify_changes(null, fvr_booking_snapshot($id));
    return $id;
}

// Horaires proposés au choix : de 8h à 18h par quarts d'heure (+ l'heure actuelle si elle sort de cette plage)
function fvr_time_choices(string $current = ''): array
{
    $list = [];
    for ($m = 8 * 60; $m <= 18 * 60; $m += 15) {
        $list[] = sprintf('%02d:%02d', intdiv($m, 60), $m % 60);
    }
    if ($current !== '' && !in_array($current, $list, true)) {
        $list[] = $current;
        sort($list);
    }
    return $list;
}

function fvr_format_date(string $date, string $lang = 'fr'): string
{
    if ($lang === 'en') {
        return gmdate('l j F Y', strtotime($date . ' 12:00:00'));
    }
    $days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    $months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet',
               'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    $t = strtotime($date . ' 12:00:00');
    return $days[(int) gmdate('w', $t)] . ' ' . (int) gmdate('j', $t) . ' '
        . $months[(int) gmdate('n', $t) - 1] . ' ' . gmdate('Y', $t);
}
