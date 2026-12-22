<?php
// E-mails : expéditeur « Fly Verbier » (et non « WordPress »), confirmation immédiate au client,
// récapitulatif complet à l'administrateur, textes modifiables avec des mots-clés.

if (!defined('ABSPATH')) {
    exit;
}

function fvr_site_domain(): string
{
    return preg_replace('/^www\./', '', (string) wp_parse_url(home_url(), PHP_URL_HOST));
}

function fvr_mail_defaults(): array
{
    return [
        'from_name'        => 'Fly Verbier',
        'from_email'       => 'reservation@' . fvr_site_domain(),
        'auto_confirm'     => 1,
        'client_subject'   => 'Votre vol en parapente est confirmé – {date} à {heure}',
        'client_message'   => "Bonjour {prenom},\n\nVotre vol est réservé ! Voici le récapitulatif de votre réservation.",
        'client_info'      => '',
        'client_signature' => "En cas de météo défavorable, nous vous contacterons pour déplacer votre vol.\n\nÀ bientôt dans les airs !\nL'équipe Fly Verbier",
        'screen_message'   => 'Votre vol est réservé ! Un e-mail de confirmation vous a été envoyé à {email}.',
        'reply_to'         => '',
        'terms'            => '',
        'terms_in_email'   => 1,
        // Version anglaise (clients qui réservent en anglais). Vide = texte anglais par défaut ci-dessous,
        // sauf informations pratiques et conditions générales : vide = version française.
        'client_subject_en'   => 'Your paragliding flight is confirmed – {date} at {heure}',
        'client_message_en'   => "Hello {prenom},\n\nYour flight is booked! Here is a summary of your booking.",
        'client_info_en'      => '',
        'client_signature_en' => "If the weather is unfavourable, we will contact you to reschedule your flight.\n\nSee you soon in the air!\nThe Fly Verbier team",
        'screen_message_en'   => 'Your flight is booked! A confirmation e-mail has been sent to {email}.',
        'terms_en'            => '',
    ];
}

// Texte destiné au client dans sa langue
function fvr_client_text(string $key, string $lang): string
{
    $s = fvr_settings();
    if ($lang !== 'en') {
        return (string) $s[$key];
    }
    $en = trim(wp_strip_all_tags((string) ($s[$key . '_en'] ?? ''))) !== '' ? (string) $s[$key . '_en'] : '';
    if ($en === '') {
        $en = in_array($key, ['client_info', 'terms'], true) ? (string) $s[$key] : (string) fvr_mail_defaults()[$key . '_en'];
    }
    return $en;
}

function fvr_placeholders(array $b): array
{
    $first = trim(explode(' ', trim($b['name']))[0] ?? '');
    $en = ($b['lang'] ?? 'fr') === 'en';
    return [
        '{prenom}' => $first ?: $b['name'], '{nom}' => $b['name'], '{date}' => fvr_format_date($b['date'], $en ? 'en' : 'fr'),
        '{heure}' => $b['time'], '{vol}' => $en && !empty($b['flight_name_en']) ? $b['flight_name_en'] : $b['flight_name'], '{passagers}' => (string) (int) $b['passengers'],
        '{total}' => 'CHF ' . number_format((float) $b['price'], 2, '.', "'"), '{reference}' => $b['reference'],
        '{telephone}' => $b['phone'], '{email}' => $b['email'], '{poids}' => $b['weights'],
    ];
}

function fvr_fill(string $text, array $b): string
{
    return strtr($text, fvr_placeholders($b));
}

// ---------- Expéditeur ----------

// Remplace « WordPress <wordpress@…> » par le nom et l'adresse choisis (sans écraser un plugin SMTP configuré)
add_filter('wp_mail_from_name', function ($name) {
    return $name === 'WordPress' ? fvr_settings()['from_name'] : $name;
});
add_filter('wp_mail_from', function ($email) {
    return stripos($email, 'wordpress@') === 0 ? fvr_settings()['from_email'] : $email;
});

/**
 * Envoie un e-mail HTML + texte (meilleure délivrabilité), avec l'expéditeur du site.
 */
function fvr_mail(string $to, string $subject, string $html, string $text, string $replyTo = ''): bool
{
    if (!is_email($to)) {
        return false;
    }
    $s = fvr_settings();
    $headers = [
        'Content-Type: text/html; charset=UTF-8',
        'From: ' . $s['from_name'] . ' <' . $s['from_email'] . '>',
    ];
    if ($replyTo && is_email($replyTo)) {
        $headers[] = 'Reply-To: ' . $replyTo;
    }
    $alt = function ($phpmailer) use ($text, $s) {
        $phpmailer->AltBody = $text;
        // Adresse de retour alignée sur l'expéditeur (SPF), si aucun plugin SMTP ne l'a déjà définie
        if (empty($phpmailer->Sender) && is_email($s['from_email'])) {
            $phpmailer->Sender = $s['from_email'];
        }
    };
    add_action('phpmailer_init', $alt);
    $ok = wp_mail($to, $subject, $html, $headers);
    remove_action('phpmailer_init', $alt);
    return $ok;
}

// ---------- Mise en page ----------

function fvr_mail_layout(string $title, string $bodyHtml, string $lang = 'fr'): string
{
    $brand = esc_html(fvr_settings()['from_name']);
    return '<!DOCTYPE html><html lang="' . $lang . '"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'
        . esc_html($title) . '</title></head>'
        . '<body style="margin:0;padding:0;background:#f1f3f4;font-family:Arial,Helvetica,sans-serif;color:#1f1f1f;">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f3f4;padding:24px 12px;"><tr><td align="center">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;">'
        . '<tr><td style="background:#0b57d0;color:#ffffff;padding:18px 24px;font-size:18px;font-weight:bold;">' . $brand . '</td></tr>'
        . '<tr><td style="padding:24px;font-size:15px;line-height:1.55;">' . $bodyHtml . '</td></tr>'
        . '</table><p style="font-size:12px;color:#5f6368;margin:14px 0 0;">' . $brand . ' · ' . esc_html(fvr_site_domain()) . '</p>'
        . '</td></tr></table></body></html>';
}

function fvr_mail_rows(array $rows): string
{
    $h = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0;background:#f8f9fa;border-radius:8px;">';
    foreach ($rows as $label => $value) {
        if ($value === '' || $value === null) {
            continue;
        }
        $h .= '<tr><td style="padding:8px 12px;color:#5f6368;font-size:13px;width:38%;vertical-align:top;border-bottom:1px solid #eceff1;">' . esc_html($label)
            . '</td><td style="padding:8px 12px;font-size:14px;font-weight:bold;vertical-align:top;border-bottom:1px solid #eceff1;">' . $value . '</td></tr>';
    }
    return $h . '</table>';
}

function fvr_mail_button(string $url, string $label): string
{
    return '<p style="margin:20px 0 4px;"><a href="' . esc_url($url) . '" style="display:inline-block;background:#0b57d0;color:#ffffff;text-decoration:none;'
        . 'padding:12px 22px;border-radius:24px;font-weight:bold;">' . esc_html($label) . '</a></p>';
}

function fvr_nl2p(string $text, string $lang = 'fr'): string
{
    $paras = preg_split("/\n{2,}/", trim($text));
    return implode('', array_map(function ($p) use ($lang) {
        return '<p style="margin:0 0 12px;">' . fvr_linkify(nl2br(esc_html($p)), $lang) . '</p>';
    }, array_filter($paras, 'strlen')));
}

/**
 * Liens dans un texte déjà échappé : un lien Google Maps / Apple Plans devient un bouton
 * « Lieu de rendez-vous », les autres liens deviennent cliquables.
 */
function fvr_linkify(string $html, string $lang = 'fr'): string
{
    return preg_replace_callback('~(https?://[^\s<]+[^\s<.,;:!?)\]])~i', function ($m) use ($lang) {
        $url = html_entity_decode($m[1], ENT_QUOTES);
        if (preg_match('~(google\.[a-z.]+/maps|maps\.google\.|goo\.gl/maps|maps\.app\.goo\.gl|maps\.apple\.com|waze\.com|g\.page)~i', $url)) {
            $label = $lang === 'en' ? '📍 Meeting point – open the map' : '📍 Lieu de rendez-vous – ouvrir la carte';
            return '<a href="' . esc_url($url) . '" target="_blank" rel="noopener" class="fvr-mapbtn" style="display:inline-block;margin:6px 0;'
                . 'background:#0b57d0;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:24px;font-weight:bold;">' . esc_html($label) . '</a>';
        }
        return '<a href="' . esc_url($url) . '" target="_blank" rel="noopener" style="color:#0b57d0;word-break:break-all;">' . $m[1] . '</a>';
    }, $html);
}

function fvr_rows_text(array $rows): string
{
    $out = '';
    foreach ($rows as $label => $value) {
        if ($value !== '' && $value !== null) {
            $out .= $label . ' : ' . wp_strip_all_tags(str_replace('<br>', ', ', $value)) . "\n";
        }
    }
    return $out;
}

// ---------- E-mails d'une réservation ----------

function fvr_booking_row(int $id): ?array
{
    global $wpdb;
    $b = $wpdb->get_row($wpdb->prepare('SELECT * FROM ' . fvr_table('bookings') . ' WHERE id = %d', $id), ARRAY_A);
    if (!$b) {
        return null;
    }
    $pilotsById = array_column(fvr_pilots(), null, 'id');
    $b['pilot_names'] = fvr_pilot_names(fvr_assignments([$b])[$id] ?? [], $pilotsById);
    $b['flight_name_en'] = $b['flight_id'] ? (string) $wpdb->get_var($wpdb->prepare('SELECT name_en FROM ' . fvr_table('flights') . ' WHERE id = %d', $b['flight_id'])) : '';
    return $b;
}

function fvr_client_rows(array $b, string $lang = 'fr'): array
{
    if ($lang === 'en') {
        return [
            'Reference'  => esc_html($b['reference']),
            'Flight'     => esc_html(!empty($b['flight_name_en']) ? $b['flight_name_en'] : $b['flight_name']),
            'Date'       => esc_html(fvr_format_date($b['date'], 'en')),
            'Time'       => esc_html($b['time']),
            'Passengers' => (int) $b['passengers'],
            'Total'      => 'CHF ' . number_format((float) $b['price'], 2, '.', "'"),
        ];
    }
    return [
        'Référence' => esc_html($b['reference']),
        'Vol'       => esc_html($b['flight_name']),
        'Date'      => esc_html(ucfirst(fvr_format_date($b['date']))),
        'Heure'     => esc_html($b['time']),
        'Passagers' => (int) $b['passengers'],
        'Total'     => 'CHF ' . number_format((float) $b['price'], 2, '.', "'"),
    ];
}

function fvr_send_client_email(array $b): bool
{
    $s = fvr_settings();
    $lang = fvr_lang($b['lang'] ?? 'fr');
    $tx = function ($key) use ($lang, $b) { return fvr_fill(fvr_client_text($key, $lang), $b); };
    $infoTitle = fvr_t($lang, 'Informations pratiques', 'Practical information');
    $termsTitle = fvr_t($lang, 'Conditions générales (acceptées lors de la réservation)', 'Terms and conditions (accepted when booking)');
    $subject = $tx('client_subject');
    $info = trim($tx('client_info'));
    $rows = fvr_client_rows($b, $lang);
    $html = fvr_nl2p($tx('client_message'))
        . fvr_mail_rows($rows)
        . ($info ? '<h3 style="font-size:15px;margin:18px 0 8px;">' . $infoTitle . '</h3>' . fvr_nl2p($info, $lang) : '')
        . fvr_nl2p($tx('client_signature'));
    $text = $tx('client_message') . "\n\n" . fvr_rows_text($rows)
        . ($info ? "\n" . $infoTitle . "\n" . $info . "\n" : '') . "\n" . $tx('client_signature');
    // Conditions générales acceptées lors de la réservation
    $terms = fvr_client_text('terms', $lang);
    if (trim(wp_strip_all_tags($terms)) !== '' && $s['terms_in_email']) {
        $html .= '<div style="margin-top:24px;padding-top:12px;border-top:1px solid #dadce0;font-size:12px;color:#5f6368;">'
            . '<p style="margin:0 0 8px;font-weight:bold;">' . $termsTitle . '</p>'
            . wp_kses_post(wpautop($terms)) . '</div>';
        $text .= "\n\n---\n" . $termsTitle . "\n" . wp_strip_all_tags($terms);
    }
    // Réponses du client : adresse choisie, sinon l'adresse de réservation
    return fvr_mail($b['email'], $subject, fvr_mail_layout($subject, $html, $lang), $text, $s['reply_to'] ?: $s['admin_email']);
}

function fvr_send_admin_email(array $b): bool
{
    $s = fvr_settings();
    if (!$s['admin_email']) {
        return false;
    }
    $labels = fvr_status_labels();
    $tel = preg_replace('/[^0-9+]/', '', $b['phone']);
    $rows = fvr_client_rows($b) + [
        'Statut'    => esc_html($labels[$b['status']] ?? $b['status']),
        'Client'    => esc_html($b['name']),
        'Téléphone' => $b['phone'] ? '<a href="tel:' . esc_attr($tel) . '" style="color:#0b57d0;">' . esc_html($b['phone']) . '</a>' : '',
        'E-mail'    => $b['email'] ? '<a href="mailto:' . esc_attr($b['email']) . '" style="color:#0b57d0;">' . esc_html($b['email']) . '</a>' : '',
        'Poids'     => $b['weights'] ? esc_html($b['weights']) . ' kg' : '',
        'Pilotes'   => esc_html(implode(', ', $b['pilot_names'])),
        'Message'   => $b['message'] ? nl2br(esc_html($b['message'])) : '',
        'Langue'    => ($b['lang'] ?? 'fr') === 'en' ? 'Anglais (e-mail envoyé en anglais)' : '',
        'Reçue le'  => esc_html(mysql2date('d.m.Y à H:i', $b['created_at'])),
    ];
    $subject = 'Nouvelle réservation ' . $b['reference'] . ' – ' . fvr_short_date($b['date']) . ' ' . $b['time'] . ' – '
        . $b['name'] . ' (' . (int) $b['passengers'] . ' pax)';
    $url = add_query_arg('d', $b['date'], fvr_admin_planning_url());
    $html = '<p style="margin:0 0 4px;font-size:17px;font-weight:bold;">Nouvelle réservation en ligne</p>'
        . fvr_mail_rows($rows) . fvr_mail_button($url, 'Ouvrir dans l\'agenda');
    $text = "Nouvelle réservation en ligne\n\n" . fvr_rows_text($rows) . "\nAgenda : " . $url;
    return fvr_mail($s['admin_email'], $subject, fvr_mail_layout($subject, $html), $text, $b['email']);
}

function fvr_send_booking_emails(int $id): void
{
    $b = fvr_booking_row($id);
    if (!$b) {
        return;
    }
    fvr_send_admin_email($b);
    if (fvr_settings()['send_client_email']) {
        fvr_send_client_email($b);
    }
}

// Message affiché au client juste après la réservation
function fvr_screen_message(int $id): string
{
    $b = fvr_booking_row($id);
    return $b ? fvr_fill(fvr_client_text('screen_message', fvr_lang($b['lang'] ?? 'fr')), $b) : '';
}

// Réservation fictive pour l'e-mail de test
function fvr_sample_booking(string $lang = 'fr'): array
{
    return [
        'lang' => $lang, 'flight_name_en' => 'Discovery flight',
        'id' => 0, 'reference' => fvr_settings()['ref_prefix'] . '-EXEMPLE', 'date' => gmdate('Y-m-d', strtotime(fvr_today() . ' +7 days')),
        'time' => '10:00', 'flight_name' => 'Vol découverte', 'passengers' => 2, 'price' => 360, 'name' => 'Marie Exemple',
        'email' => fvr_settings()['admin_email'], 'phone' => '+41 79 123 45 67', 'weights' => '62, 80', 'message' => 'Anniversaire de Paul',
        'status' => 'confirmed', 'created_at' => fvr_now(), 'pilot_names' => ['à définir', 'à définir'],
    ];
}

// ---------- Conditions générales ----------

function fvr_terms_html(string $lang = 'fr'): string
{
    $terms = fvr_client_text('terms', $lang);
    return trim(wp_strip_all_tags($terms)) === '' ? '' : wp_kses_post(wpautop($terms));
}

// Affiche les conditions générales sur une page : [conditions_parapente]
add_shortcode('conditions_parapente', function () {
    $html = fvr_terms_html();
    return $html ? '<div class="fvr-terms-page">' . $html . '</div>' : '';
});
