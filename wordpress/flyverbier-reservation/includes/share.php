<?php
// Lien unique d'une réservation, à envoyer au client (WhatsApp, SMS…) :
//   /?fvr_resa=CLÉ  → page avec tous les détails de SA réservation (français ou anglais)
//   /?fvr_resa=CLÉ&ics=1 → la réservation à ajouter à son agenda
// La clé est longue et aléatoire : impossible de deviner le lien d'un autre client.

if (!defined('ABSPATH')) {
    exit;
}

// Crée la clé si besoin et renvoie le lien
function fvr_booking_link(int $id): string
{
    global $wpdb;
    $key = (string) $wpdb->get_var($wpdb->prepare('SELECT link_key FROM ' . fvr_table('bookings') . ' WHERE id = %d', $id));
    if ($key === '') {
        $key = wp_generate_password(24, false, false);
        $wpdb->update(fvr_table('bookings'), ['link_key' => $key], ['id' => $id]);
    }
    return add_query_arg('fvr_resa', $key, home_url('/'));
}

// Numéro pour WhatsApp : chiffres seulement, au format international (079… → 4179…)
function fvr_wa_number(string $phone): string
{
    $d = preg_replace('/[^0-9+]/', '', $phone);
    if (strpos($d, '00') === 0) {
        $d = substr($d, 2);
    } elseif (strpos($d, '0') === 0) {
        $d = '41' . substr($d, 1);
    }
    return preg_replace('/\D/', '', $d);
}

// Message prêt à envoyer, dans la langue du client
function fvr_share_text(array $b, string $link): string
{
    $lang = fvr_lang($b['lang'] ?? 'fr');
    $first = trim(explode(' ', trim((string) $b['name']))[0] ?? '');
    $pax = (int) $b['passengers'];
    $site = wp_specialchars_decode(get_bloginfo('name'), ENT_QUOTES);
    $flight = $lang === 'en' && !empty($b['flight_name_en']) ? $b['flight_name_en'] : $b['flight_name'];
    if ($lang === 'en') {
        $head = $b['status'] === 'cancelled' ? 'Your booking has been cancelled.' : ($b['status'] === 'pending' ? 'We have received your booking request.' : 'Your paragliding flight is booked ✅');
        return "Hello $first 👋\n$head\n\n🪂 $flight\n📅 " . fvr_format_date($b['date'], 'en') . ' at ' . $b['time']
            . "\n👥 $pax passenger" . ($pax > 1 ? 's' : '') . "\nRef. {$b['reference']}\n\nAll the details (meeting point, practical information):\n$link\n\nSee you soon!\n$site";
    }
    $head = $b['status'] === 'cancelled' ? 'Votre réservation a été annulée.' : ($b['status'] === 'pending' ? 'Nous avons bien reçu votre demande de réservation.' : 'Votre vol en parapente est réservé ✅');
    return "Bonjour $first 👋\n$head\n\n🪂 $flight\n📅 " . fvr_format_date($b['date'], 'fr') . ' à ' . $b['time']
        . "\n👥 $pax passager" . ($pax > 1 ? 's' : '') . "\nRéf. {$b['reference']}\n\nTous les détails (rendez-vous, infos pratiques) :\n$link\n\nÀ bientôt !\n$site";
}

// Tout ce qu'il faut pour l'envoi : lien, message, numéro WhatsApp, lien wa.me
function fvr_booking_share(int $id): ?array
{
    $b = fvr_booking_row($id);
    if (!$b) {
        return null;
    }
    $link = fvr_booking_link($id);
    $text = fvr_share_text($b, $link);
    $num = fvr_wa_number((string) $b['phone']);
    return [
        'link' => $link,
        'text' => $text,
        'phone' => $num,
        'whatsapp' => 'https://wa.me/' . $num . '?text=' . rawurlencode($text),
        'sms' => $num ? 'sms:+' . $num . '?&body=' . rawurlencode($text) : '',
    ];
}

add_action('rest_api_init', function () {
    register_rest_route('fvr/v1', '/admin/booking/(?P<id>\d+)/share', [
        'methods'             => 'GET',
        'permission_callback' => 'fvr_can_edit_calendar',
        'callback'            => function (WP_REST_Request $req) {
            $s = fvr_booking_share((int) $req['id']);
            return $s ?: new WP_Error('not_found', 'Réservation introuvable.', ['status' => 404]);
        },
    ]);
});

// ---------- Page publique de la réservation ----------
add_action('template_redirect', function () {
    if (!isset($_GET['fvr_resa'])) {
        return;
    }
    global $wpdb;
    $key = preg_replace('/[^A-Za-z0-9]/', '', (string) wp_unslash($_GET['fvr_resa']));
    $id = strlen($key) >= 16 ? (int) $wpdb->get_var($wpdb->prepare('SELECT id FROM ' . fvr_table('bookings') . ' WHERE link_key = %s', $key)) : 0;
    $b = $id ? fvr_booking_row($id) : null;
    nocache_headers();
    header('X-Robots-Tag: noindex, nofollow');
    if (!$b) {
        status_header(404);
        header('Content-Type: text/html; charset=utf-8');
        echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Réservation introuvable</title>'
            . '<body style="font:18px/1.5 system-ui,sans-serif;padding:40px 20px;text-align:center;color:#1c2430">'
            . '<h1 style="font-size:22px">Réservation introuvable / Booking not found</h1><p>Ce lien n\'est plus valable.<br>This link is no longer valid.</p></body>';
        exit;
    }
    $lang = isset($_GET['lang']) ? fvr_lang($_GET['lang']) : fvr_lang($b['lang'] ?? 'fr');
    $site = wp_specialchars_decode(get_bloginfo('name'), ENT_QUOTES);
    $L = function ($fr, $en) use ($lang) { return $lang === 'en' ? $en : $fr; };
    $start = strtotime($b['date'] . ' ' . $b['time'] . ':00');

    if (!empty($_GET['ics'])) {
        $tz = wp_timezone_string() ?: 'Europe/Zurich';
        $fmt = function ($ts) { return gmdate('Ymd\THis', $ts); };
        $ics = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//FVR//Reservation//FR\r\nBEGIN:VEVENT\r\n"
            . 'UID:' . $b['reference'] . '@' . fvr_site_domain() . "\r\n"
            . 'DTSTAMP:' . gmdate('Ymd\THis\Z') . "\r\n"
            . "DTSTART;TZID=$tz:" . $fmt($start) . "\r\nDTEND;TZID=$tz:" . $fmt($start + 90 * 60) . "\r\n"
            . 'SUMMARY:' . str_replace([',', ';'], ['\,', '\;'], $L('Vol en parapente', 'Paragliding flight') . ' – ' . $site) . "\r\n"
            . 'DESCRIPTION:' . str_replace([',', ';', "\n"], ['\,', '\;', '\n'], $b['flight_name'] . ' · ' . $b['passengers'] . ' ' . $L('passager(s)', 'passenger(s)') . ' · ' . $L('Réf. ', 'Ref. ') . $b['reference']) . "\r\n"
            . 'URL:' . add_query_arg('fvr_resa', $key, home_url('/')) . "\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n";
        header('Content-Type: text/calendar; charset=utf-8');
        header('Content-Disposition: attachment; filename="' . sanitize_file_name($b['reference']) . '.ics"');
        echo $ics;
        exit;
    }

    $s = fvr_settings();
    $status = [
        'confirmed' => [$L('Réservation confirmée', 'Booking confirmed'), 'ok'],
        'done'      => [$L('Vol effectué – merci !', 'Flight completed – thank you!'), 'ok'],
        'pending'   => [$L('Demande reçue – en attente de confirmation', 'Request received – awaiting confirmation'), 'wait'],
        'cancelled' => [$L('Réservation annulée', 'Booking cancelled'), 'bad'],
    ][$b['status']] ?? [$b['status'], 'wait'];
    $flight = $lang === 'en' && !empty($b['flight_name_en']) ? $b['flight_name_en'] : $b['flight_name'];
    $info = trim(fvr_fill(fvr_client_text('client_info', $lang), $b));
    $phone = trim((string) ($s['contact_phone'] ?? ''));
    $wa = $phone ? fvr_wa_number($phone) : '';
    $self = add_query_arg('fvr_resa', $key, home_url('/'));
    $rows = [
        [$L('Vol', 'Flight'), $flight],
        [$L('Date', 'Date'), ucfirst(fvr_format_date($b['date'], $lang))],
        [$L('Heure', 'Time'), $b['time']],
        [$L('Passagers', 'Passengers'), (string) (int) $b['passengers']],
        [$L('Au nom de', 'Name'), $b['name']],
        [$L('Total', 'Total'), 'CHF ' . number_format((float) $b['price'], 2, '.', "'")],
        [$L('Référence', 'Reference'), $b['reference']],
    ];
    header('Content-Type: text/html; charset=utf-8');
    ?><!doctype html>
<html lang="<?php echo esc_attr($lang); ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title><?php echo esc_html($L('Votre réservation', 'Your booking') . ' ' . $b['reference'] . ' – ' . $site); ?></title>
<style>
  :root { --t: #1c2430; --m: #4b5565; --b: #d9dfe7; --a: #0a6cbc; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #f3f5f8; color: var(--t); font: 18px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  .w { max-width: 560px; margin: 0 auto; padding: 20px 16px 40px; }
  .top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
  .site { font-weight: 700; font-size: 17px; }
  .lang a { display: inline-block; padding: 6px 12px; border: 1px solid var(--b); color: var(--m); text-decoration: none; font-size: 14px; font-weight: 700; background: #fff; }
  .lang a:first-child { border-radius: 999px 0 0 999px; } .lang a:last-child { border-radius: 0 999px 999px 0; border-left: 0; }
  .lang a.on { background: var(--a); border-color: var(--a); color: #fff; }
  .card { background: #fff; border: 1px solid var(--b); border-radius: 14px; padding: 20px; margin-bottom: 14px; }
  h1 { font-size: 24px; line-height: 1.25; margin: 0 0 12px; }
  .st { display: inline-block; padding: 6px 12px; border-radius: 999px; font-weight: 700; font-size: 15px; margin-bottom: 14px; }
  .st.ok { background: #e3f5e8; color: #135e29; } .st.wait { background: #fff4e0; color: #8a5300; } .st.bad { background: #fdecea; color: #8c1d18; }
  dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 10px 16px; }
  dt { color: var(--m); } dd { margin: 0; font-weight: 600; text-align: right; }
  h2 { font-size: 19px; margin: 0 0 8px; }
  .info p { margin: 0 0 10px; }
  .info .fvr-mapbtn { display: block !important; text-align: center; padding: 14px !important; border-radius: 12px !important; font-size: 17px; margin: 10px 0 !important; }
  .btns { display: grid; gap: 10px; }
  .btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 14px; border-radius: 12px; font-weight: 700; text-decoration: none; font-size: 17px; border: 1px solid var(--b); color: var(--t); background: #fff; }
  .btn.p { background: var(--a); border-color: var(--a); color: #fff; } .btn.wa { background: #25d366; border-color: #25d366; color: #fff; }
  .foot { text-align: center; color: var(--m); font-size: 14px; margin-top: 18px; }
</style>
</head>
<body><div class="w">
  <div class="top"><span class="site"><?php echo esc_html($site); ?></span>
    <span class="lang"><a href="<?php echo esc_url(add_query_arg('lang', 'fr', $self)); ?>"<?php echo $lang === 'fr' ? ' class="on"' : ''; ?>>FR</a><a href="<?php echo esc_url(add_query_arg('lang', 'en', $self)); ?>"<?php echo $lang === 'en' ? ' class="on"' : ''; ?>>EN</a></span></div>
  <div class="card">
    <h1><?php echo esc_html($L('Votre vol en parapente', 'Your paragliding flight')); ?></h1>
    <span class="st <?php echo esc_attr($status[1]); ?>"><?php echo esc_html($status[0]); ?></span>
    <dl><?php foreach ($rows as $r): ?><dt><?php echo esc_html($r[0]); ?></dt><dd><?php echo esc_html($r[1]); ?></dd><?php endforeach; ?></dl>
  </div>
  <?php if ($info !== ''): ?>
  <div class="card info"><h2><?php echo esc_html($L('Informations pratiques', 'Practical information')); ?></h2><?php echo fvr_nl2p($info, $lang); ?></div>
  <?php endif; ?>
  <div class="btns">
    <?php if ($b['status'] !== 'cancelled' && $b['date'] >= fvr_today()): ?>
      <a class="btn p" href="<?php echo esc_url(add_query_arg(['ics' => 1, 'lang' => $lang], $self)); ?>">📅 <?php echo esc_html($L('Ajouter à mon agenda', 'Add to my calendar')); ?></a>
    <?php endif; ?>
    <?php if ($wa): ?>
      <a class="btn wa" href="https://wa.me/<?php echo esc_attr($wa); ?>?text=<?php echo rawurlencode($L('Bonjour, à propos de ma réservation ', 'Hello, about my booking ') . $b['reference']); ?>">💬 <?php echo esc_html($L('Nous écrire sur WhatsApp', 'Message us on WhatsApp')); ?></a>
      <a class="btn" href="tel:+<?php echo esc_attr($wa); ?>">📞 <?php echo esc_html($L('Nous appeler', 'Call us') . ' · ' . $phone); ?></a>
    <?php endif; ?>
  </div>
  <p class="foot"><?php echo esc_html($L('Merci et à bientôt !', 'Thank you and see you soon!')); ?></p>
</div></body></html>
<?php
    exit;
}, 4);
