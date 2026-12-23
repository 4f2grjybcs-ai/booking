<?php
// Demandes de réservation des pilotes (bouton « Demande » dans leur planning) :
//  - le pilote demande N places à faire voler par nos pilotes (pilote 1, 2… attribués automatiquement),
//    + éventuellement 1 « extra » : il vole lui-même un passager en plus, sans prendre de place du créneau ;
//  - les N places sont bloquées pendant l'attente (statut « request ») ; refus = demande supprimée, places libérées ;
//  - prix : N × prix d'un vol pilote (100 CHF par défaut). Le pilote encaisse ses clients et nous reverse ce montant.

if (!defined('ABSPATH')) {
    exit;
}

function fvr_pilot_flight_price(): float
{
    $s = fvr_settings();
    return isset($s['pilot_flight_price']) && $s['pilot_flight_price'] !== '' ? (float) $s['pilot_flight_price'] : 100.0;
}

/**
 * Places libres par horaire pour une demande de pilote (sans délai de réservation en ligne) : [heure => libres]
 */
function fvr_request_free(string $date, int $excludeId = 0): array
{
    global $wpdb;
    if ($date < fvr_today() || $wpdb->get_var($wpdb->prepare('SELECT COUNT(*) FROM ' . fvr_table('blocked') . ' WHERE date = %s', $date))) {
        return [];
    }
    $rows = fvr_day_bookings($date, $excludeId);
    $events = fvr_events_between($date, $date);
    $now = current_time('Y-m-d H:i');
    $daySlots = fvr_slots_for_date($date);
    $out = [];
    foreach ($daySlots as $time => $cap) {
        if ($date . ' ' . $time <= $now) {
            continue;
        }
        $blocked = fvr_event_blocked($events, $date, $time);
        $out[$time] = $blocked === PHP_INT_MAX ? 0 : max(0, $cap - fvr_slot_taken($rows, $time, array_keys($daySlots)) - $blocked);
    }
    return $out;
}

/**
 * « Autre heure » : toutes les 30 min de 08:00 à 18:00 (hors créneaux habituels).
 * Impossible si l'heure chevauche un vol déjà réservé (un vol dure 1 h) ou un événement qui bloque tout.
 * Places = pilotes attribuables automatiquement et libres à cette heure (sans le pilote qui demande).
 * Renvoie [heure => places libres] (0 = impossible).
 */
function fvr_request_custom(string $date, int $requesterId, int $excludeId = 0): array
{
    global $wpdb;
    if ($date < fvr_today() || $wpdb->get_var($wpdb->prepare('SELECT COUNT(*) FROM ' . fvr_table('blocked') . ' WHERE date = %s', $date))) {
        return [];
    }
    $rows = fvr_day_bookings($date, $excludeId);
    $slotTimes = array_keys(fvr_slots_for_date($date));
    $events = fvr_events_between($date, $date);
    $now = current_time('Y-m-d H:i');
    $pilots = array_filter(fvr_pilots(true), function ($p) use ($requesterId) { return $p['default_rank'] > 0 && $p['id'] !== $requesterId; });
    $out = [];
    for ($m = 8 * 60; $m <= 18 * 60; $m += 30) {
        $time = sprintf('%02d:%02d', intdiv($m, 60), $m % 60);
        if (in_array($time, $slotTimes, true) || $date . ' ' . $time <= $now) {
            continue;
        }
        $clash = false;
        foreach ($rows as $r) {
            if (abs(fvr_minutes($r['time']) - $m) < FVR_SLOT_MINUTES) {
                $clash = true;
                break;
            }
        }
        $blocked = fvr_event_blocked($events, $date, $time);
        if ($clash || $blocked === PHP_INT_MAX) {
            $out[$time] = 0;
            continue;
        }
        $busy = fvr_busy_pilots($date, $time, $excludeId);
        $free = count(array_filter($pilots, function ($p) use ($busy) { return !in_array($p['id'], $busy, true); }));
        $out[$time] = max(0, $free - $blocked);
    }
    return $out;
}

function fvr_request_label(array $b): string
{
    return fvr_short_date($b['date']) . ' à ' . $b['time'] . ' · ' . $b['name'];
}

/**
 * Notifications liées aux demandes : au pilote qui a fait la demande (acceptée, déplacée, refusée).
 * Appelée par fvr_notify_changes().
 */
function fvr_notify_request_changes(?array $before, ?array $after): void
{
    $ref = $after ?: $before;
    $pid = (int) ($ref['requested_by'] ?? 0);
    if (!$pid || !empty($GLOBALS['fvr_request_silent'])) {
        return;
    }
    $msg = null;
    if ($before && $before['status'] === 'request') {
        if (!$after) {
            $reason = (string) ($GLOBALS['fvr_request_reason'] ?? '');
            $msg = ['title' => '❌ Demande refusée', 'body' => fvr_request_label($before) . ($reason !== '' ? ' — ' . $reason : ''), 'date' => $before['date']];
        } elseif ($after['status'] !== 'request' && $after['status'] !== 'cancelled') {
            $moved = $before['date'] !== $after['date'] || $before['time'] !== $after['time'];
            $msg = ['title' => '✅ Demande acceptée', 'body' => fvr_request_label($after) . ($moved ? ' (horaire changé)' : '') . ' · ' . (int) $after['passengers'] . ' pax', 'date' => $after['date']];
        } elseif ($after['status'] === 'cancelled') {
            $msg = ['title' => '❌ Demande refusée', 'body' => fvr_request_label($before), 'date' => $before['date']];
        } elseif ($before['date'] !== $after['date'] || $before['time'] !== $after['time']) {
            $msg = ['title' => '📅 Demande déplacée (en attente)', 'body' => $after['name'] . ' : ' . fvr_short_date($before['date']) . ' ' . $before['time']
                . ' → ' . fvr_short_date($after['date']) . ' ' . $after['time'], 'date' => $after['date']];
        }
    } elseif ($before && $after && $after['status'] !== 'request' && !in_array($pid, $after['pilots'], true) && !in_array($pid, $before['pilots'], true)) {
        // Demande déjà acceptée : le pilote qui l'a faite (sans voler lui-même) est prévenu des changements
        if ($after['status'] === 'cancelled' && $before['status'] !== 'cancelled') {
            $msg = ['title' => '❌ Vol annulé', 'body' => fvr_request_label($before), 'date' => $before['date']];
        } elseif ($before['date'] !== $after['date'] || $before['time'] !== $after['time']) {
            $msg = ['title' => '🕑 Vol déplacé', 'body' => $after['name'] . ' : ' . fvr_short_date($before['date']) . ' ' . $before['time']
                . ' → ' . fvr_short_date($after['date']) . ' ' . $after['time'], 'date' => $after['date']];
        }
    }
    if ($msg && max($before['date'] ?? '', $after['date'] ?? '') >= fvr_today()) {
        $GLOBALS['fvr_push_queue'][] = [$pid, $msg];
    }
}

add_action('rest_api_init', function () {
    $pilotOnly = function (WP_REST_Request $req) { return fvr_pilot_from_request($req) !== null; };

    // Horaires d'un jour avec les places libres + types de vol (formulaire de demande)
    register_rest_route('fvr/v1', '/pilot/request-slots', [
        'methods'             => 'GET',
        'permission_callback' => $pilotOnly,
        'callback'            => function (WP_REST_Request $req) {
            $date = (string) $req->get_param('date');
            if (!fvr_valid_date($date)) {
                return new WP_Error('invalid', 'Date invalide.', ['status' => 400]);
            }
            $slots = $custom = [];
            foreach (fvr_request_free($date) as $time => $free) {
                $slots[] = ['time' => $time, 'free' => $free];
            }
            foreach (fvr_request_custom($date, (int) fvr_pilot_from_request($req)['id']) as $time => $free) {
                $custom[] = ['time' => $time, 'free' => $free];
            }
            return ['date' => $date, 'slots' => $slots, 'custom' => $custom, 'price' => fvr_pilot_flight_price(),
                    'flights' => array_map(function ($f) { return ['id' => (int) $f['id'], 'name' => $f['name']]; }, fvr_active_flights())];
        },
    ]);

    register_rest_route('fvr/v1', '/pilot/request', [
        'methods'             => 'POST',
        'permission_callback' => $pilotOnly,
        'callback'            => function (WP_REST_Request $req) {
            global $wpdb;
            $pilot = fvr_pilot_from_request($req);
            $p = (array) ($req->get_json_params() ?: $req->get_body_params());
            $date = (string) ($p['date'] ?? '');
            $time = (string) ($p['time'] ?? '');
            $n = (int) ($p['passengers'] ?? 0);
            $extra = !empty($p['extra']) && $p['extra'] !== '0' ? 1 : 0;
            $name = sanitize_text_field($p['name'] ?? '');
            if (!fvr_valid_date($date) || !preg_match('/^\d{2}:\d{2}$/', $time)) {
                return new WP_Error('invalid', 'Choisis une date et un horaire.', ['status' => 422]);
            }
            if ($n < 1 || $n > 20) {
                return new WP_Error('invalid', 'Indique le nombre de passagers pour nos pilotes (au moins 1).', ['status' => 422]);
            }
            if ($name === '') {
                return new WP_Error('invalid', 'Indique le nom du client ou du groupe.', ['status' => 422]);
            }
            fvr_lock(true);
            $free = fvr_request_free($date);
            if (!isset($free[$time])) {
                // Autre heure (toutes les 30 min) : pas de chevauchement avec un vol réservé
                $custom = fvr_request_custom($date, (int) $pilot['id']);
                if (isset($custom[$time]) && $custom[$time] === 0) {
                    fvr_lock(false);
                    return new WP_Error('unavailable', 'Cette heure chevauche un vol déjà réservé (un vol dure 1 h).', ['status' => 409]);
                }
                $free = $custom;
            }
            if (!isset($free[$time])) {
                fvr_lock(false);
                return new WP_Error('unavailable', "Cet horaire n'est pas disponible ce jour-là.", ['status' => 409]);
            }
            if ($free[$time] < $n) {
                fvr_lock(false);
                return new WP_Error('unavailable', 'Il ne reste que ' . $free[$time] . ' place(s) à cette heure.', ['status' => 409]);
            }
            if ($extra && in_array((int) $pilot['id'], fvr_busy_pilots($date, $time), true)) {
                fvr_lock(false);
                return new WP_Error('unavailable', 'Tu voles déjà (ou tu es absent) à cette heure : impossible de voler aussi.', ['status' => 409]);
            }
            $flightId = (int) ($p['flight_id'] ?? 0);
            $flightName = $flightId ? (string) $wpdb->get_var($wpdb->prepare('SELECT name FROM ' . fvr_table('flights') . ' WHERE id = %d', $flightId)) : '';
            $price = $n * fvr_pilot_flight_price();
            $notes = 'Demande de ' . $pilot['name'] . ' · ' . $n . ' passager(s) avec nos pilotes'
                . ($extra ? ' + ' . $pilot['name'] . ' vole aussi' : '');
            $ok = $wpdb->insert(fvr_table('bookings'), [
                'reference' => fvr_generate_reference(), 'date' => $date, 'time' => $time,
                'flight_id' => $flightName ? $flightId : null, 'flight_name' => $flightName ?: 'Vol',
                'price' => $price, 'passengers' => $n + $extra, 'extra_seats' => $extra, 'requested_by' => (int) $pilot['id'],
                'name' => $name, 'email' => '', 'phone' => sanitize_text_field($p['phone'] ?? ''), 'weights' => sanitize_text_field($p['weights'] ?? ''),
                'message' => sanitize_textarea_field($p['message'] ?? ''), 'status' => 'request', 'lang' => 'fr', 'source' => 'pilot',
                'admin_notes' => $notes, 'created_at' => fvr_now(), 'updated_at' => fvr_now(),
            ]);
            $id = (int) $wpdb->insert_id;
            if ($ok) {
                // Places : d'abord nos pilotes dans l'ordre (pilote 1, 2…), puis le pilote demandeur sur la place extra
                $seats = array_fill(0, $n, 'auto');
                if ($extra) {
                    $seats[] = (int) $pilot['id'];
                }
                // (le pilote demandeur n'est jamais pris sur une place normale : il vole seulement en extra)
                fvr_set_assignments($id, fvr_resolve_seats($seats, $n + $extra, $date, $time, $id, [(int) $pilot['id']]));
            }
            fvr_lock(false);
            if (!$ok) {
                return new WP_Error('db', "Erreur lors de l'enregistrement.", ['status' => 500]);
            }
            fvr_notify_admin('📝 Demande de ' . $pilot['name'], fvr_short_date($date) . ' à ' . $time . ' · ' . $name . ' · ' . $n . ' passager(s)'
                . ($extra ? ' + ' . $pilot['name'] . ' vole aussi' : ''), $date);
            $admin = fvr_settings()['admin_email'];
            if ($admin) {
                wp_mail($admin, '[' . wp_specialchars_decode(get_bloginfo('name'), ENT_QUOTES) . '] Demande de ' . $pilot['name'],
                    $pilot['name'] . " demande une réservation :\n\n" . fvr_format_date($date) . ' à ' . $time . "\nClient : $name\n"
                    . "$n passager(s) avec nos pilotes" . ($extra ? " + {$pilot['name']} vole aussi" : '')
                    . (!empty($p['message']) ? "\nMessage : " . sanitize_textarea_field($p['message']) : '')
                    . "\n\nLes places sont bloquées en attendant votre réponse.\nAccepter, refuser ou déplacer dans l'agenda : "
                    . add_query_arg(['fvr_planning' => fvr_admin_token(), 'd' => $date], home_url('/')));
            }
            return ['ok' => true, 'id' => $id, 'price' => $price];
        },
    ]);

    // Le pilote retire sa demande tant qu'elle n'est pas acceptée
    register_rest_route('fvr/v1', '/pilot/request/(?P<id>\d+)', [
        'methods'             => 'DELETE',
        'permission_callback' => $pilotOnly,
        'callback'            => function (WP_REST_Request $req) {
            global $wpdb;
            $pilot = fvr_pilot_from_request($req);
            $b = $wpdb->get_row($wpdb->prepare('SELECT * FROM ' . fvr_table('bookings') . " WHERE id = %d AND requested_by = %d AND status = 'request'",
                (int) $req['id'], $pilot['id']), ARRAY_A);
            if (!$b) {
                return new WP_Error('not_found', 'Demande introuvable ou déjà traitée.', ['status' => 404]);
            }
            $GLOBALS['fvr_request_silent'] = true;
            fvr_delete_booking((int) $b['id']);
            $GLOBALS['fvr_request_silent'] = false;
            fvr_notify_admin('↩️ Demande retirée · ' . $pilot['name'], fvr_short_date($b['date']) . ' à ' . $b['time'] . ' · ' . $b['name'], $b['date']);
            return ['ok' => true];
        },
    ]);

    $adminOnly = 'fvr_can_edit_calendar';
    register_rest_route('fvr/v1', '/admin/request/(?P<id>\d+)/accept', [
        'methods'             => 'POST',
        'permission_callback' => $adminOnly,
        'callback'            => function (WP_REST_Request $req) {
            global $wpdb;
            $id = (int) $req['id'];
            $before = fvr_booking_snapshot($id);
            if (!$before || $before['status'] !== 'request') {
                return new WP_Error('not_found', 'Demande introuvable ou déjà traitée.', ['status' => 404]);
            }
            $wpdb->update(fvr_table('bookings'), ['status' => 'confirmed', 'updated_at' => fvr_now()], ['id' => $id]);
            fvr_notify_changes($before, fvr_booking_snapshot($id));
            return ['ok' => true];
        },
    ]);
    register_rest_route('fvr/v1', '/admin/request/(?P<id>\d+)/refuse', [
        'methods'             => 'POST',
        'permission_callback' => $adminOnly,
        'callback'            => function (WP_REST_Request $req) {
            $id = (int) $req['id'];
            $before = fvr_booking_snapshot($id);
            if (!$before || $before['status'] !== 'request') {
                return new WP_Error('not_found', 'Demande introuvable ou déjà traitée.', ['status' => 404]);
            }
            $GLOBALS['fvr_request_reason'] = sanitize_text_field((string) (($req->get_json_params() ?: [])['reason'] ?? ''));
            fvr_delete_booking($id);
            return ['ok' => true];
        },
    ]);
});
