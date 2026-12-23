<?php
// Back office : Réservations → Statistiques (comptes par pilote, annulations, chiffre d'affaires…)
// Les chiffres portent sur la DATE DU VOL. « Effectué » = vol passé non annulé ; « à venir » = vol futur non annulé.

if (!defined('ABSPATH')) {
    exit;
}

const FVR_MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const FVR_WEEKDAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

function fvr_stats_period(array $g): array
{
    $year = (int) ($g['y'] ?? 0) ?: (int) substr(fvr_today(), 0, 4);
    $month = max(0, min(12, (int) ($g['m'] ?? 0)));
    if ($month) {
        $from = sprintf('%04d-%02d-01', $year, $month);
        $to = gmdate('Y-m-t', strtotime($from . ' 12:00:00'));
        $label = FVR_MONTHS[$month - 1] . ' ' . $year;
    } else {
        $from = $year . '-01-01';
        $to = $year . '-12-31';
        $label = 'année ' . $year;
    }
    return compact('year', 'month', 'from', 'to', 'label');
}

/**
 * Calcule toutes les statistiques d'une période.
 */
function fvr_stats_compute(string $from, string $to): array
{
    global $wpdb;
    $today = fvr_today();
    $bookings = $wpdb->get_results($wpdb->prepare('SELECT * FROM ' . fvr_table('bookings')
        . ' WHERE date BETWEEN %s AND %s ORDER BY date, time', $from, $to), ARRAY_A) ?: [];
    $pilots = [];
    foreach (fvr_pilots() as $p) {
        $pilots[$p['id']] = $p;
    }
    $assign = [];
    if ($bookings) {
        $ids = implode(',', array_map('intval', array_column($bookings, 'id')));
        foreach ($wpdb->get_results('SELECT booking_id, pilot_id FROM ' . fvr_table('assign') . " WHERE booking_id IN ($ids)", ARRAY_A) ?: [] as $a) {
            $assign[(int) $a['booking_id']][] = (int) $a['pilot_id'];
        }
    }

    $blank = ['bookings' => 0, 'pax' => 0, 'revenue' => 0.0, 'cancelled' => 0, 'cancelled_pax' => 0, 'cancelled_revenue' => 0.0];
    $tot = $blank + ['done' => 0, 'done_pax' => 0, 'upcoming' => 0, 'upcoming_pax' => 0, 'pending' => 0,
        'online' => 0, 'admin' => 0, 'pilot' => 0, 'unknown_src' => 0, 'requests_pending' => 0, 'owed' => 0.0, 'en' => 0, 'lead_sum' => 0, 'lead_n' => 0, 'unassigned' => 0];
    $perPilot = [];
    $perMonth = [];
    $perFlight = [];
    $perWeekday = array_fill(0, 7, 0);
    $perTime = [];

    foreach ($bookings as $b) {
        $pax = (int) $b['passengers'];
        $price = (float) $b['price'];
        // Demande de pilote pas encore acceptée : comptée à part
        if ($b['status'] === 'request') {
            $tot['requests_pending']++;
            continue;
        }
        $requester = (int) ($b['requested_by'] ?? 0);
        $extra = (int) ($b['extra_seats'] ?? 0);
        $cancelled = $b['status'] === 'cancelled';
        $past = $b['date'] < $today;
        $m = (int) substr($b['date'], 5, 2);
        $perMonth[$m] = $perMonth[$m] ?? $blank;
        $flight = $b['flight_name'] ?: 'Vol';
        $perFlight[$flight] = $perFlight[$flight] ?? $blank;

        // Demande de pilote : la place « extra » du pilote demandeur ne rapporte rien, les autres = prix d'un vol pilote
        $seatPrice = $pax - $extra > 0 ? $price / ($pax - $extra) : 0;
        $seats = $assign[(int) $b['id']] ?? [];
        $extraLeft = $extra;
        if ($requester && !isset($perPilot[$requester])) {
            $perPilot[$requester] = ['done' => 0, 'upcoming' => 0, 'cancelled' => 0, 'revenue' => 0.0, 'absence_days' => 0];
        }
        if ($requester && !$cancelled) {
            $perPilot[$requester]['requests'] = ($perPilot[$requester]['requests'] ?? 0) + 1;
            $perPilot[$requester]['owed'] = ($perPilot[$requester]['owed'] ?? 0) + $price;
            $tot['owed'] += $price;
        }
        foreach ($seats as $pid) {
            if (!isset($perPilot[$pid])) {
                $perPilot[$pid] = ['done' => 0, 'upcoming' => 0, 'cancelled' => 0, 'revenue' => 0.0, 'absence_days' => 0];
            }
            $isExtra = $extraLeft > 0 && $pid === $requester;
            if ($isExtra) {
                $extraLeft--;
            }
            if ($cancelled) {
                $perPilot[$pid]['cancelled']++;
            } else {
                $perPilot[$pid][$past ? 'done' : 'upcoming']++;
                $perPilot[$pid]['revenue'] += $isExtra ? 0 : $seatPrice;
            }
        }

        if ($cancelled) {
            foreach ([&$tot, &$perMonth[$m], &$perFlight[$flight]] as &$row) {
                $row['cancelled']++;
                $row['cancelled_pax'] += $pax;
                $row['cancelled_revenue'] += $price;
            }
            unset($row);
            continue;
        }
        foreach ([&$tot, &$perMonth[$m], &$perFlight[$flight]] as &$row) {
            $row['bookings']++;
            $row['pax'] += $pax;
            $row['revenue'] += $price;
        }
        unset($row);
        $tot[$past ? 'done' : 'upcoming']++;
        $tot[$past ? 'done_pax' : 'upcoming_pax'] += $pax;
        if ($b['status'] === 'pending' && !$past) {
            $tot['pending']++;
        }
        $src = $b['source'] ?? '';
        $tot[in_array($src, ['online', 'admin', 'pilot'], true) ? $src : 'unknown_src']++;
        if (($b['lang'] ?? 'fr') === 'en') {
            $tot['en']++;
        }
        if (!empty($b['created_at']) && $b['created_at'] > '2000') {
            $lead = (strtotime($b['date'] . ' 12:00:00') - strtotime(substr($b['created_at'], 0, 10) . ' 12:00:00')) / DAY_IN_SECONDS;
            if ($lead >= 0) {
                $tot['lead_sum'] += $lead;
                $tot['lead_n']++;
            }
        }
        $tot['unassigned'] += max(0, $pax - count(array_filter($seats)));
        $perWeekday[(int) gmdate('N', strtotime($b['date'] . ' 12:00:00')) - 1] += $pax;
        $perTime[$b['time']] = ($perTime[$b['time']] ?? 0) + $pax;
    }
    ksort($perMonth);
    ksort($perTime);
    uasort($perFlight, function ($a, $b) { return $b['pax'] <=> $a['pax']; });

    // Jours d'absence déclarés par chaque pilote (agenda)
    foreach ($wpdb->get_results($wpdb->prepare('SELECT pilot_id, COUNT(DISTINCT date) AS n FROM ' . fvr_table('events')
        . ' WHERE pilot_id IS NOT NULL AND pilot_id > 0 AND date BETWEEN %s AND %s GROUP BY pilot_id', $from, $to), ARRAY_A) ?: [] as $r) {
        $pid = (int) $r['pilot_id'];
        if (!isset($perPilot[$pid])) {
            $perPilot[$pid] = ['done' => 0, 'upcoming' => 0, 'cancelled' => 0, 'revenue' => 0.0, 'absence_days' => 0];
        }
        $perPilot[$pid]['absence_days'] = (int) $r['n'];
    }
    // Pilotes connus d'abord (dans l'ordre de la page Pilotes), puis les pilotes supprimés
    $ordered = [];
    foreach ($pilots as $pid => $p) {
        if (isset($perPilot[$pid]) || $p['active']) {
            $ordered[$pid] = ($perPilot[$pid] ?? ['done' => 0, 'upcoming' => 0, 'cancelled' => 0, 'revenue' => 0.0, 'absence_days' => 0])
                + ['name' => $p['name'], 'color' => $p['color']];
        }
    }
    foreach ($perPilot as $pid => $row) {
        if (!isset($ordered[$pid])) {
            $ordered[$pid] = $row + ['name' => 'Pilote supprimé', 'color' => '#999999'];
        }
    }
    return ['tot' => $tot, 'pilots' => $ordered, 'months' => $perMonth, 'flights' => $perFlight,
            'weekdays' => $perWeekday, 'times' => $perTime, 'bookings' => $bookings, 'assign' => $assign, 'pilotsById' => $pilots];
}

function fvr_st_chf($n): string
{
    return 'CHF ' . number_format((float) $n, 0, '.', "'");
}

function fvr_pct($part, $total): string
{
    return $total > 0 ? round($part * 100 / $total) . ' %' : '–';
}

function fvr_bar($value, $max, string $color = '#2271b1'): string
{
    $w = $max > 0 ? max(2, round($value * 100 / $max)) : 0;
    return '<span class="fvr-bar"><i style="width:' . $w . '%;background:' . esc_attr($color) . '"></i></span>';
}

function fvr_page_stats(): void
{
    global $wpdb;
    $per = fvr_stats_period($_GET);
    $s = fvr_stats_compute($per['from'], $per['to']);
    $t = $s['tot'];
    $first = (string) $wpdb->get_var('SELECT MIN(date) FROM ' . fvr_table('bookings'));
    $last = (string) $wpdb->get_var('SELECT MAX(date) FROM ' . fvr_table('bookings'));
    $thisYear = (int) substr(fvr_today(), 0, 4);
    $years = range(max($thisYear + 1, (int) substr($last ?: fvr_today(), 0, 4)), min($thisYear, (int) substr($first ?: fvr_today(), 0, 4)));
    $all = $t['bookings'] + $t['cancelled'];
    $export = wp_nonce_url(admin_url('admin-post.php?action=fvr_stats_export&y=' . $per['year'] . '&m=' . $per['month']), 'fvr_stats_export');
    ?>
    <div class="wrap fvr-admin fvr-statspage">
      <h1>Statistiques</h1>
      <form method="get" class="fvr-filters">
        <input type="hidden" name="page" value="fvr-stats">
        <label>Année <select name="y" onchange="this.form.submit()">
          <?php foreach ($years as $y): ?><option value="<?php echo $y; ?>"<?php selected($y, $per['year']); ?>><?php echo $y; ?></option><?php endforeach; ?>
        </select></label>
        <label>Mois <select name="m" onchange="this.form.submit()">
          <option value="0">Toute l'année</option>
          <?php foreach (FVR_MONTHS as $i => $mn): ?><option value="<?php echo $i + 1; ?>"<?php selected($i + 1, $per['month']); ?>><?php echo esc_html(ucfirst($mn)); ?></option><?php endforeach; ?>
        </select></label>
        <noscript><button class="button">Afficher</button></noscript>
        <a class="button" href="<?php echo esc_url($export); ?>">Exporter (Excel / CSV)</a>
      </form>
      <p class="description">Chiffres de l'<?php echo esc_html($per['label']); ?>, selon la date du vol. « Effectués » = vols passés non annulés.
        Chiffre d'affaires = prix des réservations non annulées.</p>

      <div class="fvr-stats">
        <div><span>Réservations</span><b><?php echo $t['bookings']; ?></b><small><?php echo $t['done']; ?> effectuées · <?php echo $t['upcoming']; ?> à venir</small></div>
        <div><span>Passagers</span><b><?php echo $t['pax']; ?></b><small><?php echo $t['done_pax']; ?> ont volé · <?php echo $t['upcoming_pax']; ?> à venir</small></div>
        <div><span>Chiffre d'affaires</span><b><?php echo fvr_st_chf($t['revenue']); ?></b><small>Moyenne <?php echo $t['bookings'] ? fvr_st_chf($t['revenue'] / $t['bookings']) : '–'; ?> par réservation</small></div>
        <div class="fvr-stat-bad"><span>Annulations</span><b><?php echo $t['cancelled']; ?> <em><?php echo fvr_pct($t['cancelled'], $all); ?></em></b><small><?php echo $t['cancelled_pax']; ?> passagers · <?php echo fvr_st_chf($t['cancelled_revenue']); ?> perdus</small></div>
        <div><span>Réservées à l'avance</span><b><?php echo $t['lead_n'] ? round($t['lead_sum'] / $t['lead_n']) . ' j' : '–'; ?></b><small>en moyenne avant le vol</small></div>
        <div><span>En ligne / par vous</span><b><?php echo $t['online']; ?> / <?php echo $t['admin']; ?></b><?php echo $t['pilot'] ? '<small>+ ' . $t['pilot'] . ' demandes de pilotes</small>' : ''; ?><small><?php echo $t['unknown_src'] ? $t['unknown_src'] . ' anciennes non classées · ' : ''; ?><?php echo fvr_pct($t['en'], $t['bookings']); ?> en anglais</small></div>
        <?php if ($t['owed'] || $t['pilot']): ?><div><span>Demandes des pilotes</span><b><?php echo $t['pilot']; ?></b><small><?php echo fvr_st_chf($t['owed']); ?> à recevoir des pilotes (inclus dans le CA)</small></div><?php endif; ?>
        <?php if ($t['requests_pending']): ?><div><span>Demandes à traiter</span><b><?php echo $t['requests_pending']; ?></b><small>en attente de votre réponse</small></div><?php endif; ?>
        <?php if ($t['pending']): ?><div><span>En attente</span><b><?php echo $t['pending']; ?></b><small>à confirmer</small></div><?php endif; ?>
        <?php if ($t['unassigned']): ?><div><span>Places sans pilote</span><b><?php echo $t['unassigned']; ?></b><small>pilote « à définir »</small></div><?php endif; ?>
      </div>

      <div class="fvr-panel">
        <h2>Par pilote</h2>
        <?php $maxP = max(1, ...array_map(function ($p) { return $p['done'] + $p['upcoming']; }, $s['pilots'] ?: [['done' => 0, 'upcoming' => 0]])); ?>
        <table class="widefat striped fvr-table">
          <thead><tr><th>Pilote</th><th class="num">Vols effectués</th><th class="num">À venir</th><th class="num">Annulés</th>
            <th class="num">Part des vols</th><th class="num">Chiffre d'affaires</th><th class="num">Jours d'absence</th><th class="num">Demandes · à reverser</th><th class="fvr-w-bar"></th></tr></thead>
          <tbody>
          <?php $sumFlown = array_sum(array_map(function ($p) { return $p['done'] + $p['upcoming']; }, $s['pilots'])); ?>
          <?php foreach ($s['pilots'] as $p): $n = $p['done'] + $p['upcoming']; ?>
            <tr>
              <td><span class="fvr-pdot" style="background:<?php echo esc_attr($p['color']); ?>"></span><strong><?php echo esc_html($p['name']); ?></strong></td>
              <td class="num"><strong><?php echo $p['done']; ?></strong></td>
              <td class="num"><?php echo $p['upcoming']; ?></td>
              <td class="num"><?php echo $p['cancelled'] ?: '–'; ?></td>
              <td class="num"><?php echo fvr_pct($n, $sumFlown); ?></td>
              <td class="num"><?php echo fvr_st_chf($p['revenue']); ?></td>
              <td class="num"><?php echo $p['absence_days'] ?: '–'; ?></td>
              <td class="num"><?php echo !empty($p['requests']) ? $p['requests'] . ' · ' . fvr_st_chf($p['owed']) : '–'; ?></td>
              <td><?php echo fvr_bar($n, $maxP, $p['color']); ?></td>
            </tr>
          <?php endforeach; ?>
          <?php if (!$s['pilots']): ?><tr><td colspan="9">Aucun pilote.</td></tr><?php endif; ?>
          </tbody>
        </table>
        <p class="description">1 vol = 1 passager emmené (biplace). Le chiffre d'affaires est réparti par passager.
          Annulés = places attribuées au pilote sur des réservations annulées.
          Demandes : réservations faites par le pilote pour ses clients ; il encaisse et vous reverse le montant (quand il vole aussi, son propre vol ne compte pas).</p>
      </div>

      <?php if (!$per['month']): $maxM = max(1, ...array_map(function ($m) { return $m['pax']; }, $s['months'] ?: [['pax' => 0]])); ?>
      <div class="fvr-panel">
        <h2>Par mois</h2>
        <table class="widefat striped fvr-table">
          <thead><tr><th>Mois</th><th class="num">Réservations</th><th class="num">Passagers</th><th class="num">Chiffre d'affaires</th><th class="num">Annulées</th><th class="fvr-w-bar"></th></tr></thead>
          <tbody>
          <?php for ($m = 1; $m <= 12; $m++): $r = $s['months'][$m] ?? null; ?>
            <tr>
              <td><a href="<?php echo esc_url(admin_url('admin.php?page=fvr-stats&y=' . $per['year'] . '&m=' . $m)); ?>"><?php echo esc_html(ucfirst(FVR_MONTHS[$m - 1])); ?></a></td>
              <td class="num"><?php echo $r ? $r['bookings'] : '–'; ?></td>
              <td class="num"><?php echo $r ? $r['pax'] : '–'; ?></td>
              <td class="num"><?php echo $r ? fvr_st_chf($r['revenue']) : '–'; ?></td>
              <td class="num"><?php echo $r && $r['cancelled'] ? $r['cancelled'] . ' <small>(' . fvr_pct($r['cancelled'], $r['cancelled'] + $r['bookings']) . ')</small>' : '–'; ?></td>
              <td><?php echo $r ? fvr_bar($r['pax'], $maxM) : ''; ?></td>
            </tr>
          <?php endfor; ?>
          </tbody>
          <tfoot><tr><th>Total</th><th class="num"><?php echo $t['bookings']; ?></th><th class="num"><?php echo $t['pax']; ?></th><th class="num"><?php echo fvr_st_chf($t['revenue']); ?></th><th class="num"><?php echo $t['cancelled']; ?></th><th></th></tr></tfoot>
        </table>
      </div>
      <?php endif; ?>

      <div class="fvr-stats-cols">
        <div class="fvr-panel">
          <h2>Par type de vol</h2>
          <table class="widefat striped fvr-table">
            <thead><tr><th>Vol</th><th class="num">Réservations</th><th class="num">Passagers</th><th class="num">Chiffre d'affaires</th><th class="num">Annulées</th></tr></thead>
            <tbody>
            <?php foreach ($s['flights'] as $name => $r): ?>
              <tr><td><?php echo esc_html($name); ?></td><td class="num"><?php echo $r['bookings']; ?></td><td class="num"><?php echo $r['pax']; ?></td>
                <td class="num"><?php echo fvr_st_chf($r['revenue']); ?></td><td class="num"><?php echo $r['cancelled'] ?: '–'; ?></td></tr>
            <?php endforeach; ?>
            <?php if (!$s['flights']): ?><tr><td colspan="5">Aucune réservation sur cette période.</td></tr><?php endif; ?>
            </tbody>
          </table>
        </div>
        <div class="fvr-panel">
          <h2>Jours les plus demandés <small>(passagers)</small></h2>
          <?php $maxW = max(1, ...$s['weekdays']); ?>
          <table class="fvr-bars">
            <?php foreach (FVR_WEEKDAYS as $i => $wd): ?>
              <tr><th><?php echo $wd; ?></th><td><?php echo fvr_bar($s['weekdays'][$i], $maxW); ?></td><td class="num"><?php echo $s['weekdays'][$i]; ?></td></tr>
            <?php endforeach; ?>
          </table>
          <h2>Horaires les plus demandés <small>(passagers)</small></h2>
          <?php $maxT = max(1, ...array_values($s['times'] ?: [0])); ?>
          <table class="fvr-bars">
            <?php foreach ($s['times'] as $time => $n): ?>
              <tr><th><?php echo esc_html($time); ?></th><td><?php echo fvr_bar($n, $maxT, '#00a32a'); ?></td><td class="num"><?php echo $n; ?></td></tr>
            <?php endforeach; ?>
            <?php if (!$s['times']): ?><tr><td>–</td></tr><?php endif; ?>
          </table>
        </div>
      </div>
    </div>
    <?php
}

// Export CSV (ouvre dans Excel) : résumé par pilote + liste des réservations de la période
add_action('admin_post_fvr_stats_export', function () {
    if (!current_user_can(fvr_cap()) || !check_admin_referer('fvr_stats_export')) {
        wp_die('Accès refusé.');
    }
    $per = fvr_stats_period($_GET);
    $s = fvr_stats_compute($per['from'], $per['to']);
    nocache_headers();
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="statistiques-' . sanitize_file_name(str_replace(' ', '-', $per['label'])) . '.csv"');
    $out = fopen('php://output', 'w');
    fwrite($out, "\xEF\xBB\xBF");
    fputcsv($out, ['Statistiques', $per['label']], ';');
    fputcsv($out, [], ';');
    fputcsv($out, ['Pilote', 'Vols effectués', 'À venir', 'Annulés', "Chiffre d'affaires (CHF)", "Jours d'absence", 'Demandes', 'À reverser (CHF)'], ';');
    foreach ($s['pilots'] as $p) {
        fputcsv($out, [$p['name'], $p['done'], $p['upcoming'], $p['cancelled'], round($p['revenue'], 2), $p['absence_days'], $p['requests'] ?? 0, round($p['owed'] ?? 0, 2)], ';');
    }
    fputcsv($out, [], ';');
    fputcsv($out, ['Référence', 'Date', 'Heure', 'Vol', 'Passagers', 'Prix (CHF)', 'Statut', 'Pilotes', 'Client', 'Source', 'Langue', 'Réservée le', 'Annulée le'], ';');
    $labels = fvr_status_labels();
    foreach ($s['bookings'] as $b) {
        $names = array_map(function ($pid) use ($s) { return $s['pilotsById'][$pid]['name'] ?? '?'; }, $s['assign'][(int) $b['id']] ?? []);
        fputcsv($out, [$b['reference'], $b['date'], $b['time'], $b['flight_name'], $b['passengers'], $b['price'],
            $labels[$b['status']] ?? $b['status'], implode(', ', $names), $b['name'],
            ['online' => 'En ligne', 'admin' => 'Par vous', 'pilot' => 'Demande pilote'][$b['source'] ?? ''] ?? '', strtoupper($b['lang'] ?? 'fr'),
            $b['created_at'], $b['cancelled_at'] ?? ''], ';');
    }
    fclose($out);
    exit;
});
