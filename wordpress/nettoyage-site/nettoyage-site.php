<?php
/**
 * Plugin Name:       Nettoyage du site
 * Description:       Analyse ce qui ralentit WordPress (réglages chargés à chaque visite, restes d'extensions supprimées, tâches bloquées) et permet de le retirer prudemment, avec restauration possible.
 * Version:           1.0.0
 * Requires at least: 6.4
 * Requires PHP:      7.4
 * Author:            Fly Verbier
 * Text Domain:       nettoyage-site
 */

if (!defined('ABSPATH')) {
    exit;
}

define('NDS_VERSION', '1.0.0');
define('NDS_PARKED', 'zzold_'); // préfixe des tables mises de côté

// ---------------------------------------------------------------------------
// Origine des réglages et des tables : préfixes connus → extension
// ---------------------------------------------------------------------------

function nds_known(): array
{
    // [préfixes de réglages], [préfixes de tables], [dossiers d'extension possibles]
    return [
        'WPML' => [['icl_', 'wpml', '_icl_', 'wp_installer_settings', 'otgs'], ['icl_'], ['sitepress-multilingual-cms', 'wpml-string-translation', 'wpml-translation-management']],
        'Team Booking' => [['teambooking', 'team_booking', 'tbk_', 'tb_'], ['teambooking'], ['team-booking', 'teambooking']],
        'Wordfence' => [['wordfence', 'wf_', 'wfls_'], ['wf', 'wfls'], ['wordfence']],
        'Jetpack' => [['jetpack', 'jpsq_', 'jetpack_sync'], ['jetpack'], ['jetpack']],
        'Yoast SEO' => [['wpseo', 'yoast'], ['yoast'], ['wordpress-seo', 'wordpress-seo-premium']],
        'WooCommerce' => [['woocommerce', 'wc_', '_wc_'], ['wc_', 'woocommerce'], ['woocommerce']],
        'Action Scheduler' => [['action_scheduler', 'as_'], ['actionscheduler'], []],
        'WP Mail SMTP' => [['wp_mail_smtp', 'wpms_'], ['wpmailsmtp'], ['wp-mail-smtp', 'wp-mail-smtp-pro']],
        'Uncanny Automator' => [['automator_', 'uap_', 'uncanny'], ['uap_'], ['uncanny-automator', 'uncanny-automator-pro']],
        'WPForms' => [['wpforms'], ['wpforms'], ['wpforms-lite', 'wpforms']],
        'UpdraftPlus' => [['updraft'], [], ['updraftplus']],
        'WP-Optimize' => [['wp-optimize', 'wpo_', 'wp_optimize'], ['tm_', 'wpo_'], ['wp-optimize']],
        'All In One Security' => [['aiowps', 'aio_wp_security'], ['aiowps'], ['all-in-one-wp-security-and-firewall']],
        'Elementor' => [['elementor', '_elementor'], ['e_'], ['elementor', 'elementor-pro']],
        'Rank Math' => [['rank_math', 'rank-math'], ['rank_math'], ['seo-by-rank-math']],
        'LiteSpeed Cache' => [['litespeed'], ['litespeed'], ['litespeed-cache']],
        'Contact Form 7' => [['wpcf7'], [], ['contact-form-7']],
        'Revolution Slider' => [['revslider', 'rs-'], ['revslider'], ['revslider']],
        'Divi' => [['et_', 'divi'], ['et_'], []],
        'Avada' => [['fusion', 'avada'], ['fusion'], []],
        'Akismet' => [['akismet'], [], ['akismet']],
        'Smush' => [['wp-smush', 'smush'], ['smush'], ['wp-smushit']],
        'Imagify' => [['imagify'], [], ['imagify']],
        'Réservation Parapente' => [['fvr_'], ['fvr_'], ['flyverbier-reservation']],
        'Nettoyage du site' => [['nds_'], ['nds_'], ['nettoyage-site']],
    ];
}

// Réglages du cœur de WordPress : jamais proposés à la suppression
function nds_core_options(): array
{
    return ['siteurl', 'home', 'blogname', 'blogdescription', 'users_can_register', 'admin_email', 'start_of_week', 'use_balanceTags',
        'use_smilies', 'require_name_email', 'comments_notify', 'posts_per_rss', 'rss_use_excerpt', 'mailserver_url', 'mailserver_login',
        'mailserver_pass', 'mailserver_port', 'default_category', 'default_comment_status', 'default_ping_status', 'default_pingback_flag',
        'posts_per_page', 'date_format', 'time_format', 'links_updated_date_format', 'comment_moderation', 'moderation_notify',
        'permalink_structure', 'rewrite_rules', 'hack_file', 'blog_charset', 'moderation_keys', 'active_plugins', 'category_base',
        'ping_sites', 'comment_max_links', 'gmt_offset', 'default_email_category', 'recently_edited', 'template', 'stylesheet',
        'comment_registration', 'html_type', 'use_trackback', 'default_role', 'db_version', 'uploads_use_yearmonth_folders', 'upload_path',
        'blog_public', 'default_link_category', 'show_on_front', 'tag_base', 'show_avatars', 'avatar_rating', 'upload_url_path',
        'thumbnail_size_w', 'thumbnail_size_h', 'thumbnail_crop', 'medium_size_w', 'medium_size_h', 'avatar_default', 'large_size_w',
        'large_size_h', 'image_default_link_type', 'image_default_size', 'image_default_align', 'close_comments_for_old_posts',
        'close_comments_days_old', 'thread_comments', 'thread_comments_depth', 'page_comments', 'comments_per_page', 'default_comments_page',
        'comment_order', 'sticky_posts', 'widget_categories', 'widget_text', 'widget_rss', 'uninstall_plugins', 'timezone_string',
        'page_for_posts', 'page_on_front', 'default_post_format', 'link_manager_enabled', 'finished_splitting_shared_terms',
        'site_icon', 'medium_large_size_w', 'medium_large_size_h', 'wp_page_for_privacy_policy', 'show_comments_cookies_opt_in',
        'admin_email_lifespan', 'disallowed_keys', 'comment_previously_approved', 'auto_plugin_theme_update_emails', 'auto_update_core_dev',
        'auto_update_core_minor', 'auto_update_core_major', 'wp_force_deactivated_plugins', 'wp_attachment_pages_enabled', 'initial_db_version',
        'wp_user_roles', 'fresh_site', 'user_count', 'widget_block', 'sidebars_widgets', 'cron', 'recovery_keys', 'https_detection_errors',
        'can_compress_scripts', 'recently_activated', 'auto_core_update_notified', 'db_upgraded', 'theme_switched', 'current_theme',
        'nav_menu_options', 'recovery_mode_email_last_sent', 'WPLANG', 'new_admin_email', 'adminhash', 'dismissed_update_core',
        'wp_calendar_block_has_published_posts', 'theme_mods_' . get_option('stylesheet'), 'widget_search', 'widget_recent-posts',
        'widget_recent-comments', 'widget_archives', 'widget_meta', 'widget_pages', 'widget_calendar', 'widget_media_audio',
        'widget_media_image', 'widget_media_gallery', 'widget_media_video', 'widget_tag_cloud', 'widget_nav_menu', 'widget_custom_html',
        'site_logo', 'auth_key', 'auth_salt', 'logged_in_key', 'logged_in_salt', 'nonce_key', 'nonce_salt', 'secure_auth_key', 'secure_auth_salt'];
}

// Dossiers des extensions installées et actives (+ thèmes installés)
function nds_installed(): array
{
    static $out = null;
    if ($out !== null) {
        return $out;
    }
    if (!function_exists('get_plugins')) {
        require_once ABSPATH . 'wp-admin/includes/plugin.php';
    }
    $installed = $active = [];
    foreach (array_keys(get_plugins()) as $file) {
        $dir = strtolower(strpos($file, '/') !== false ? dirname($file) : basename($file, '.php'));
        $installed[] = $dir;
        if (is_plugin_active($file)) {
            $active[] = $dir;
        }
    }
    $themes = array_map('strtolower', array_keys(wp_get_themes()));
    return $out = ['installed' => $installed, 'active' => $active, 'themes' => $themes,
                   'theme_active' => [strtolower(get_option('stylesheet')), strtolower(get_option('template'))]];
}

function nds_norm(string $s): string
{
    return preg_replace('/[^a-z0-9]/', '', strtolower($s));
}

/**
 * Origine d'un réglage ou d'une table.
 * Renvoie ['label' => nom, 'state' => core|active|inactive|missing|unknown]
 */
function nds_origin(string $name, bool $isTable = false): array
{
    $n = strtolower($name);
    $inst = nds_installed();
    if (!$isTable) {
        if (in_array($name, nds_core_options(), true) || strpos($n, 'widget_') === 0 || strpos($n, '_site_transient_') === 0
            || in_array($n, ['_transient_doing_cron'], true)) {
            return ['label' => 'WordPress', 'state' => 'core'];
        }
        if (strpos($n, '_transient_') === 0) {
            return ['label' => 'Donnée temporaire (transient)', 'state' => 'unknown'];
        }
        // Réglages d'un thème : theme_mods_nomdutheme
        if (strpos($n, 'theme_mods_') === 0) {
            $t = substr($n, 11);
            if (in_array($t, $inst['theme_active'], true)) {
                return ['label' => 'Thème actif', 'state' => 'core'];
            }
            return ['label' => 'Thème « ' . $t . ' »', 'state' => in_array($t, $inst['themes'], true) ? 'inactive' : 'missing'];
        }
    }
    foreach (nds_known() as $label => [$opts, $tables, $dirs]) {
        foreach ($isTable ? $tables : $opts as $prefix) {
            if (strpos($n, strtolower($prefix)) === 0) {
                if (!$dirs) {
                    return ['label' => $label, 'state' => 'unknown'];
                }
                if (array_intersect($dirs, $inst['active'])) {
                    return ['label' => $label, 'state' => 'active'];
                }
                return ['label' => $label, 'state' => array_intersect($dirs, $inst['installed']) ? 'inactive' : 'missing'];
            }
        }
    }
    // Dernier essai : le nom contient le dossier d'une extension installée
    $nn = nds_norm($n);
    foreach ($inst['installed'] as $dir) {
        $d = nds_norm($dir);
        if (strlen($d) >= 5 && strpos($nn, $d) !== false) {
            return ['label' => $dir, 'state' => in_array($dir, $inst['active'], true) ? 'active' : 'inactive'];
        }
    }
    return ['label' => 'Inconnue', 'state' => 'unknown'];
}

function nds_state_label(string $s): string
{
    return [
        'core' => 'WordPress — à garder', 'active' => 'extension active', 'inactive' => 'extension désactivée',
        'missing' => 'extension supprimée (reste)', 'unknown' => 'origine inconnue',
    ][$s] ?? $s;
}

// ---------------------------------------------------------------------------
// Sauvegarde des réglages supprimés (restaurables)
// ---------------------------------------------------------------------------

function nds_backup_table(): string
{
    global $wpdb;
    return $wpdb->prefix . 'nds_backup';
}

function nds_install(): void
{
    global $wpdb;
    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    dbDelta('CREATE TABLE ' . nds_backup_table() . " (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  option_name varchar(191) NOT NULL,
  option_value longtext NOT NULL,
  autoload varchar(20) NOT NULL DEFAULT 'yes',
  deleted_at datetime NOT NULL,
  PRIMARY KEY  (id),
  KEY option_name (option_name)
) " . $wpdb->get_charset_collate() . ';');
    update_option('nds_version', NDS_VERSION, false);
}
register_activation_hook(__FILE__, 'nds_install');
add_action('admin_init', function () {
    if (get_option('nds_version') !== NDS_VERSION) {
        nds_install();
    }
});

function nds_autoload_values(): array
{
    // WordPress 6.6+ : 'on', 'auto-on', 'auto' ; avant : 'yes'
    return function_exists('wp_autoload_values_to_autoload') ? wp_autoload_values_to_autoload() : ['yes'];
}

function nds_autoload_in(): string
{
    return "('" . implode("','", array_map('esc_sql', nds_autoload_values())) . "')";
}

// ---------------------------------------------------------------------------
// Analyse
// ---------------------------------------------------------------------------

function nds_autoload_summary(): array
{
    global $wpdb;
    $row = $wpdb->get_row('SELECT COUNT(*) AS n, COALESCE(SUM(LENGTH(option_value)), 0) AS size FROM ' . $wpdb->options
        . ' WHERE autoload IN ' . nds_autoload_in(), ARRAY_A);
    return ['count' => (int) $row['n'], 'size' => (int) $row['size']];
}

function nds_heavy_options(int $limit = 60): array
{
    global $wpdb;
    $rows = $wpdb->get_results('SELECT option_name, LENGTH(option_value) AS size FROM ' . $wpdb->options
        . ' WHERE autoload IN ' . nds_autoload_in() . " AND option_name NOT LIKE '\\_transient\\_%' AND option_name NOT LIKE '\\_site\\_transient\\_%'"
        . ' ORDER BY size DESC LIMIT ' . (int) $limit, ARRAY_A) ?: [];
    return array_map(function ($r) {
        return ['name' => $r['option_name'], 'size' => (int) $r['size']] + nds_origin($r['option_name']);
    }, $rows);
}

// Restes d'extensions supprimées : tous les réglages (chargés ou non), regroupés par extension
function nds_leftover_groups(): array
{
    global $wpdb;
    $rows = $wpdb->get_results('SELECT option_name, LENGTH(option_value) AS size, autoload FROM ' . $wpdb->options
        . " WHERE option_name NOT LIKE '\\_transient\\_%' AND option_name NOT LIKE '\\_site\\_transient\\_%'", ARRAY_A) ?: [];
    $groups = [];
    foreach ($rows as $r) {
        $o = nds_origin($r['option_name']);
        if ($o['state'] !== 'missing') {
            continue;
        }
        $g = &$groups[$o['label']];
        $g['label'] = $o['label'];
        $g['count'] = ($g['count'] ?? 0) + 1;
        $g['size'] = ($g['size'] ?? 0) + (int) $r['size'];
        $g['autoload'] = ($g['autoload'] ?? 0) + (in_array($r['autoload'], nds_autoload_values(), true) ? 1 : 0);
        $g['names'][] = $r['option_name'];
        unset($g);
    }
    uasort($groups, function ($a, $b) { return $b['size'] <=> $a['size']; });
    return $groups;
}

function nds_transients(): array
{
    global $wpdb;
    $now = time();
    $total = (int) $wpdb->get_var('SELECT COUNT(*) FROM ' . $wpdb->options . " WHERE option_name LIKE '\\_transient\\_timeout\\_%' OR option_name LIKE '\\_site\\_transient\\_timeout\\_%'");
    $expired = (int) $wpdb->get_var($wpdb->prepare('SELECT COUNT(*) FROM ' . $wpdb->options
        . " WHERE (option_name LIKE '\\_transient\\_timeout\\_%%' OR option_name LIKE '\\_site\\_transient\\_timeout\\_%%') AND option_value < %d", $now));
    return ['total' => $total, 'expired' => $expired];
}

function nds_tables(): array
{
    global $wpdb;
    $core = array_map(function ($t) use ($wpdb) { return $wpdb->prefix . $t; },
        ['posts', 'postmeta', 'comments', 'commentmeta', 'terms', 'termmeta', 'term_taxonomy', 'term_relationships', 'options', 'links', 'users', 'usermeta']);
    $out = [];
    $status = $wpdb->get_results('SHOW TABLE STATUS', ARRAY_A);
    if (!$status) {
        $status = array_map(function ($t) { return ['Name' => $t, 'Rows' => null, 'Data_length' => 0, 'Index_length' => 0]; },
            $wpdb->get_col('SHOW TABLES') ?: []);
    }
    foreach ($status as $s) {
        $name = $s['Name'];
        if (strpos($name, $wpdb->prefix) !== 0 || in_array($name, $core, true) || $name === nds_backup_table()) {
            continue;
        }
        $short = substr($name, strlen($wpdb->prefix));
        $parked = strpos($short, NDS_PARKED) === 0;
        $o = nds_origin($parked ? substr($short, strlen(NDS_PARKED)) : $short, true);
        $rows = $s['Rows'] !== null ? (int) $s['Rows'] : (int) $wpdb->get_var('SELECT COUNT(*) FROM `' . esc_sql($name) . '`');
        $out[] = ['name' => $name, 'short' => $short, 'rows' => $rows, 'size' => (int) $s['Data_length'] + (int) $s['Index_length'],
                  'parked' => $parked] + $o;
    }
    usort($out, function ($a, $b) {
        $rank = ['missing' => 0, 'inactive' => 1, 'unknown' => 2, 'active' => 3, 'core' => 4];
        return [$b['parked'], $rank[$a['state']] ?? 9, $b['size']] <=> [$a['parked'], $rank[$b['state']] ?? 9, $a['size']];
    });
    return $out;
}

function nds_cron(): array
{
    $events = [];
    $now = time();
    foreach ((array) _get_cron_array() as $ts => $hooks) {
        foreach ((array) $hooks as $hook => $items) {
            $e = &$events[$hook];
            $e['hook'] = $hook;
            $e['count'] = ($e['count'] ?? 0) + count((array) $items);
            $e['late'] = ($e['late'] ?? 0) + ($ts < $now - 600 ? count((array) $items) : 0);
            $e['next'] = min($e['next'] ?? PHP_INT_MAX, (int) $ts);
            $e['orphan'] = !has_action($hook);
            unset($e);
        }
    }
    uasort($events, function ($a, $b) { return [$b['orphan'], $b['late']] <=> [$a['orphan'], $a['late']]; });
    return $events;
}

function nds_scheduler(): ?array
{
    global $wpdb;
    $t = $wpdb->prefix . 'actionscheduler_actions';
    if ($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $t)) !== $t) {
        return null;
    }
    $status = [];
    foreach ($wpdb->get_results("SELECT status, COUNT(*) AS n FROM $t GROUP BY status", ARRAY_A) ?: [] as $r) {
        $status[$r['status']] = (int) $r['n'];
    }
    $late = $wpdb->get_results($wpdb->prepare("SELECT hook, COUNT(*) AS n FROM $t WHERE status = 'pending' AND scheduled_date_gmt < %s GROUP BY hook ORDER BY n DESC LIMIT 15",
        gmdate('Y-m-d H:i:s', time() - 3600)), ARRAY_A) ?: [];
    $logs = $wpdb->prefix . 'actionscheduler_logs';
    $nlogs = $wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $logs)) === $logs ? (int) $wpdb->get_var("SELECT COUNT(*) FROM $logs") : 0;
    return ['status' => $status, 'late' => $late, 'logs' => $nlogs];
}

function nds_speed(): array
{
    $out = [];
    foreach (['Page d\'accueil (sans cache)' => add_query_arg('nds', time(), home_url('/')), 'API de WordPress' => rest_url('wp/v2/types/post')] as $label => $url) {
        $t = microtime(true);
        $r = wp_remote_get($url, ['timeout' => 12, 'sslverify' => false, 'headers' => ['Cache-Control' => 'no-cache']]);
        $out[] = ['label' => $label, 'time' => microtime(true) - $t, 'error' => is_wp_error($r) ? $r->get_error_message() : '',
                  'code' => is_wp_error($r) ? 0 : (int) wp_remote_retrieve_response_code($r)];
    }
    return $out;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

add_action('admin_post_nds', function () {
    global $wpdb;
    if (!current_user_can('manage_options') || !check_admin_referer('nds_action')) {
        wp_die('Accès refusé.');
    }
    $p = wp_unslash($_POST);
    $do = (string) ($p['do'] ?? '');
    $names = array_values(array_filter(array_map('strval', (array) ($p['names'] ?? []))));
    $msg = '';
    $protected = function ($name) { return nds_origin($name)['state'] === 'core'; };

    switch ($do) {
        case 'autoload_off':
        case 'autoload_on':
            $n = 0;
            foreach ($names as $name) {
                if (!$protected($name) && get_option($name, null) !== null) {
                    wp_set_option_autoload($name, $do === 'autoload_on');
                    $n++;
                }
            }
            $msg = $do === 'autoload_off' ? "$n réglage(s) ne sont plus chargés à chaque visite." : "$n réglage(s) sont de nouveau chargés à chaque visite.";
            break;

        case 'delete_options':
            $n = 0;
            foreach ($names as $name) {
                // Uniquement les restes d'extensions supprimées
                if (nds_origin($name)['state'] !== 'missing') {
                    continue;
                }
                $row = $wpdb->get_row($wpdb->prepare('SELECT option_value, autoload FROM ' . $wpdb->options . ' WHERE option_name = %s', $name), ARRAY_A);
                if (!$row) {
                    continue;
                }
                $wpdb->insert(nds_backup_table(), ['option_name' => $name, 'option_value' => $row['option_value'],
                    'autoload' => $row['autoload'], 'deleted_at' => current_time('mysql')]);
                delete_option($name);
                $n++;
            }
            $msg = "$n réglage(s) supprimé(s) — ils restent restaurables dans « Restaurer ».";
            break;

        case 'restore_options':
            $n = 0;
            foreach ($wpdb->get_results('SELECT * FROM ' . nds_backup_table() . ' ORDER BY id DESC', ARRAY_A) ?: [] as $b) {
                if ($names && !in_array((string) $b['id'], $names, true)) {
                    continue;
                }
                if (get_option($b['option_name'], null) === null) {
                    $wpdb->insert($wpdb->options, ['option_name' => $b['option_name'], 'option_value' => $b['option_value'], 'autoload' => $b['autoload']]);
                    $n++;
                }
                $wpdb->delete(nds_backup_table(), ['id' => $b['id']]);
            }
            wp_cache_flush();
            $msg = "$n réglage(s) restauré(s).";
            break;

        case 'transients':
            $before = nds_transients()['expired'];
            delete_expired_transients(true);
            $msg = "$before donnée(s) temporaire(s) expirée(s) supprimée(s).";
            break;

        case 'park_table':
        case 'unpark_table':
        case 'drop_table':
            $n = 0;
            foreach ($names as $name) {
                if (strpos($name, $wpdb->prefix) !== 0 || !preg_match('/^[A-Za-z0-9_]+$/', $name)) {
                    continue;
                }
                $short = substr($name, strlen($wpdb->prefix));
                $parked = strpos($short, NDS_PARKED) === 0;
                if ($do === 'park_table' && !$parked) {
                    $o = nds_origin($short, true);
                    if (in_array($o['state'], ['active', 'core'], true)) {
                        continue; // jamais les tables d'une extension active
                    }
                    $wpdb->query('ALTER TABLE `' . $name . '` RENAME TO `' . $wpdb->prefix . NDS_PARKED . $short . '`');
                    $n++;
                } elseif ($do === 'unpark_table' && $parked) {
                    $wpdb->query('ALTER TABLE `' . $name . '` RENAME TO `' . $wpdb->prefix . substr($short, strlen(NDS_PARKED)) . '`');
                    $n++;
                } elseif ($do === 'drop_table' && $parked) {
                    $wpdb->query('DROP TABLE `' . $name . '`');
                    $n++;
                }
            }
            $msg = ['park_table' => "$n table(s) mise(s) de côté (renommée(s), rien n'est effacé).",
                    'unpark_table' => "$n table(s) remise(s) en place.", 'drop_table' => "$n table(s) supprimée(s) définitivement."][$do];
            break;

        case 'cron_delete':
            $n = 0;
            foreach ($names as $hook) {
                if (!has_action($hook)) {
                    $n += (int) wp_unschedule_hook($hook);
                }
            }
            $msg = "$n tâche(s) planifiée(s) orpheline(s) supprimée(s).";
            break;

        case 'scheduler_clean':
            $t = $wpdb->prefix . 'actionscheduler_actions';
            $logs = $wpdb->prefix . 'actionscheduler_logs';
            $n = (int) $wpdb->query($wpdb->prepare("DELETE FROM $t WHERE status IN ('complete','failed','canceled') AND scheduled_date_gmt < %s",
                gmdate('Y-m-d H:i:s', time() - 3 * DAY_IN_SECONDS)));
            if ($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $logs)) === $logs) {
                $wpdb->query("DELETE l FROM $logs l LEFT JOIN $t a ON a.action_id = l.action_id WHERE a.action_id IS NULL");
            }
            $msg = "$n ancienne(s) action(s) terminée(s), échouée(s) ou annulée(s) supprimée(s).";
            break;

        case 'scheduler_orphans':
            $t = $wpdb->prefix . 'actionscheduler_actions';
            $n = 0;
            foreach ($names as $hook) {
                if (!has_action($hook)) {
                    $n += (int) $wpdb->query($wpdb->prepare("UPDATE $t SET status = 'canceled' WHERE status = 'pending' AND hook = %s", $hook));
                }
            }
            $msg = "$n action(s) en attente sans extension pour les traiter annulée(s).";
            break;
    }
    set_transient('nds_flash_' . get_current_user_id(), $msg, 60);
    wp_safe_redirect(wp_get_referer() ?: admin_url('tools.php?page=nettoyage-site'));
    exit;
});

// ---------------------------------------------------------------------------
// Page Outils → Nettoyage du site
// ---------------------------------------------------------------------------

add_action('admin_menu', function () {
    add_management_page('Nettoyage du site', 'Nettoyage du site', 'manage_options', 'nettoyage-site', 'nds_page');
});

function nds_size(int $b): string
{
    return $b >= 1048576 ? number_format($b / 1048576, 1, ',', ' ') . ' Mo' : ($b >= 1024 ? number_format($b / 1024, 0, ',', ' ') . ' Ko' : $b . ' o');
}

function nds_form(string $do, string $extra = ''): string
{
    return '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '" ' . $extra . '>'
        . '<input type="hidden" name="action" value="nds"><input type="hidden" name="do" value="' . esc_attr($do) . '">'
        . wp_nonce_field('nds_action', '_wpnonce', true, false);
}

function nds_badge(string $state): string
{
    $c = ['core' => '#1e8e3e', 'active' => '#1a73e8', 'inactive' => '#b06000', 'missing' => '#c5221f', 'unknown' => '#5f6368'][$state] ?? '#5f6368';
    return '<span class="nds-badge" style="--c:' . $c . '">' . esc_html(nds_state_label($state)) . '</span>';
}

function nds_page(): void
{
    global $wpdb;
    $tab = sanitize_key($_GET['tab'] ?? 'resume');
    $flash = get_transient('nds_flash_' . get_current_user_id());
    if ($flash) {
        delete_transient('nds_flash_' . get_current_user_id());
    }
    $tabs = ['resume' => 'Résumé', 'options' => 'Réglages chargés', 'restes' => 'Restes d\'extensions', 'tables' => 'Tables',
             'taches' => 'Tâches planifiées', 'restaurer' => 'Restaurer'];
    $url = function ($t) { return admin_url('tools.php?page=nettoyage-site&tab=' . $t); };
    ?>
    <div class="wrap nds">
      <h1>Nettoyage du site</h1>
      <?php if ($flash): ?><div class="notice notice-success is-dismissible"><p><?php echo esc_html($flash); ?></p></div><?php endif; ?>
      <nav class="nav-tab-wrapper"><?php foreach ($tabs as $k => $l): ?>
        <a class="nav-tab<?php echo $tab === $k ? ' nav-tab-active' : ''; ?>" href="<?php echo esc_url($url($k)); ?>"><?php echo esc_html($l); ?></a>
      <?php endforeach; ?></nav>
      <?php
      switch ($tab) {
          case 'options': nds_tab_options(); break;
          case 'restes': nds_tab_leftovers(); break;
          case 'tables': nds_tab_tables(); break;
          case 'taches': nds_tab_tasks(); break;
          case 'restaurer': nds_tab_restore(); break;
          default: nds_tab_summary($url);
      }
      ?>
    </div>
    <style>
      .nds .nds-card { background: #fff; border: 1px solid #c3c4c7; border-radius: 6px; padding: 14px 18px; margin: 16px 0; max-width: 1100px; }
      .nds .nds-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; max-width: 1100px; margin: 16px 0; }
      .nds .nds-kpis > div { background: #fff; border: 1px solid #c3c4c7; border-left: 4px solid var(--c, #c3c4c7); border-radius: 6px; padding: 10px 14px; }
      .nds .nds-kpis b { display: block; font-size: 22px; line-height: 1.4; }
      .nds .nds-kpis small { color: #646970; }
      .nds .nds-badge { display: inline-block; padding: 1px 8px; border-radius: 999px; font-size: 12px; color: var(--c); border: 1px solid var(--c); white-space: nowrap; }
      .nds table.widefat td, .nds table.widefat th { vertical-align: middle; }
      .nds .num { text-align: right; white-space: nowrap; }
      .nds code { font-size: 12px; word-break: break-all; }
      .nds .nds-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 10px 0; }
      .nds .nds-warn { background: #fcf0f1; border-left: 4px solid #d63638; padding: 8px 12px; }
      .nds .nds-ok { background: #edfaef; border-left: 4px solid #00a32a; padding: 8px 12px; }
      .nds .nds-tip { color: #646970; }
    </style>
    <script>
      document.addEventListener('change', function (e) {
        if (e.target.matches('.nds-all')) e.target.closest('form').querySelectorAll('input[name="names[]"]').forEach(function (c) { c.checked = e.target.checked; });
      });
    </script>
    <?php
}

function nds_tab_summary(callable $url): void
{
    $a = nds_autoload_summary();
    $groups = nds_leftover_groups();
    $leftCount = array_sum(array_column($groups, 'count'));
    $leftSize = array_sum(array_column($groups, 'size'));
    $tr = nds_transients();
    $tables = array_filter(nds_tables(), function ($t) { return !$t['parked'] && in_array($t['state'], ['missing', 'inactive'], true); });
    $cron = nds_cron();
    $orphanCron = count(array_filter($cron, function ($e) { return $e['orphan']; }));
    $late = array_sum(array_column($cron, 'late'));
    $as = nds_scheduler();
    $speed = isset($_GET['speed']) ? nds_speed() : null;
    $aBad = $a['size'] > 800 * 1024 ? '#d63638' : ($a['size'] > 300 * 1024 ? '#dba617' : '#00a32a');
    ?>
    <p class="nds-tip">Analyse en lecture seule : rien n'est modifié tant que vous ne cliquez pas sur un bouton d'action.</p>
    <div class="nds-kpis">
      <div style="--c:<?php echo $aBad; ?>"><span>Chargé à chaque visite</span><b><?php echo nds_size($a['size']); ?></b>
        <small><?php echo $a['count']; ?> réglages · idéal : moins de 300 Ko</small></div>
      <div style="--c:<?php echo $leftCount ? '#d63638' : '#00a32a'; ?>"><span>Restes d'extensions supprimées</span><b><?php echo $leftCount; ?></b>
        <small><?php echo nds_size($leftSize); ?> · <?php echo count($groups); ?> extension(s)</small></div>
      <div style="--c:<?php echo $tr['expired'] > 50 ? '#dba617' : '#00a32a'; ?>"><span>Données temporaires expirées</span><b><?php echo $tr['expired']; ?></b>
        <small>sur <?php echo $tr['total']; ?></small></div>
      <div style="--c:<?php echo $tables ? '#dba617' : '#00a32a'; ?>"><span>Tables inutilisées</span><b><?php echo count($tables); ?></b>
        <small>d'extensions supprimées ou désactivées</small></div>
      <div style="--c:<?php echo $orphanCron || $late > 5 ? '#dba617' : '#00a32a'; ?>"><span>Tâches planifiées</span><b><?php echo $orphanCron; ?> orpheline(s)</b>
        <small><?php echo $late; ?> en retard</small></div>
      <?php if ($as): $pend = $as['status']['pending'] ?? 0; $fail = $as['status']['failed'] ?? 0; ?>
      <div style="--c:<?php echo $fail > 100 || $as['late'] ? '#dba617' : '#00a32a'; ?>"><span>File d'actions (Action Scheduler)</span><b><?php echo $pend; ?> en attente</b>
        <small><?php echo $fail; ?> échouée(s) · <?php echo $as['status']['complete'] ?? 0; ?> terminée(s)</small></div>
      <?php endif; ?>
    </div>

    <div class="nds-card">
      <h2>Que faire, dans l'ordre</h2>
      <ol>
        <?php if ($tr['expired']): ?><li><a href="<?php echo esc_url($url('options')); ?>">Supprimer les données temporaires expirées</a> (sans risque).</li><?php endif; ?>
        <?php if ($leftCount): ?><li><a href="<?php echo esc_url($url('restes')); ?>">Supprimer les restes d'extensions supprimées</a> (restaurables).</li><?php endif; ?>
        <li><a href="<?php echo esc_url($url('options')); ?>">Ne plus charger à chaque visite</a> les gros réglages qui n'en ont pas besoin (réversible).</li>
        <?php if ($tables): ?><li><a href="<?php echo esc_url($url('tables')); ?>">Mettre de côté les tables inutilisées</a> (renommées, rien n'est effacé).</li><?php endif; ?>
        <?php if ($orphanCron || ($as && ($as['late'] || ($as['status']['failed'] ?? 0)))): ?><li><a href="<?php echo esc_url($url('taches')); ?>">Nettoyer les tâches planifiées</a>.</li><?php endif; ?>
      </ol>
      <p class="nds-tip">Faites une sauvegarde avant (UpdraftPlus ou votre hébergeur). Après chaque étape, vérifiez que le site s'affiche bien.</p>
    </div>

    <div class="nds-card">
      <h2>Vitesse du serveur</h2>
      <?php if ($speed): ?>
        <table class="widefat striped" style="max-width:620px"><tbody>
        <?php foreach ($speed as $s): $c = $s['error'] ? '#d63638' : ($s['time'] > 3 ? '#d63638' : ($s['time'] > 1 ? '#dba617' : '#00a32a')); ?>
          <tr><td><?php echo esc_html($s['label']); ?></td><td class="num" style="color:<?php echo $c; ?>;font-weight:600">
            <?php echo $s['error'] ? 'Erreur : ' . esc_html($s['error']) : number_format($s['time'], 2, ',', '') . ' s'; ?></td></tr>
        <?php endforeach; ?>
          <tr><td>Version de PHP</td><td class="num"><?php echo esc_html(PHP_VERSION); ?></td></tr>
          <tr><td>Mémoire PHP</td><td class="num"><?php echo esc_html(ini_get('memory_limit')); ?></td></tr>
          <tr><td>Cache objet (Redis / Memcached)</td><td class="num"><?php echo wp_using_ext_object_cache() ? 'oui' : 'non'; ?></td></tr>
        </tbody></table>
        <p class="nds-tip">Moins de 1 s : bien · 1 à 3 s : lent · plus de 3 s : très lent (demandez à votre hébergeur).</p>
      <?php endif; ?>
      <p><a class="button" href="<?php echo esc_url($url('resume') . '&speed=1'); ?>"><?php echo $speed ? 'Refaire le test' : 'Tester la vitesse du serveur'; ?></a></p>
    </div>
    <?php
}

function nds_tab_options(): void
{
    $a = nds_autoload_summary();
    $rows = nds_heavy_options(60);
    $tr = nds_transients();
    ?>
    <div class="nds-card">
      <h2>Données temporaires (transients)</h2>
      <p><?php echo $tr['expired']; ?> expirée(s) sur <?php echo $tr['total']; ?>. Les supprimer est sans risque : les extensions les recréent si besoin.</p>
      <?php echo nds_form('transients'); ?><button class="button button-primary"<?php disabled(!$tr['expired']); ?>>Supprimer les données expirées</button></form>
    </div>
    <div class="nds-card">
      <h2>Les plus gros réglages chargés à chaque visite</h2>
      <p>Total : <b><?php echo nds_size($a['size']); ?></b> (<?php echo $a['count']; ?> réglages). <span class="nds-tip">Idéal : moins de 300 Ko.</span></p>
      <p class="nds-ok"><b>« Ne plus charger à chaque visite »</b> ne supprime rien : le réglage est simplement lu seulement quand l'extension en a besoin.
        C'est réversible. Conseillé surtout pour les gros réglages (plus de 20 Ko) et les restes d'extensions.</p>
      <?php echo nds_form('autoload_off'); ?>
      <table class="widefat striped">
        <thead><tr><td class="check-column"><input type="checkbox" class="nds-all"></td><th>Réglage</th><th>Origine</th><th class="num">Taille</th></tr></thead>
        <tbody>
        <?php foreach ($rows as $r): ?>
          <tr>
            <th class="check-column"><?php if ($r['state'] !== 'core'): ?><input type="checkbox" name="names[]" value="<?php echo esc_attr($r['name']); ?>"<?php checked($r['state'] === 'missing'); ?>><?php endif; ?></th>
            <td><code><?php echo esc_html($r['name']); ?></code></td>
            <td><?php echo esc_html($r['label']); ?> <?php echo nds_badge($r['state']); ?></td>
            <td class="num"><b><?php echo nds_size($r['size']); ?></b></td>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
      <div class="nds-actions"><button class="button button-primary">Ne plus charger à chaque visite (cochés)</button>
        <button class="button" name="do" value="autoload_on">Recharger à chaque visite (annuler)</button></div>
      </form>
    </div>
    <?php
}

function nds_tab_leftovers(): void
{
    $groups = nds_leftover_groups();
    ?>
    <div class="nds-card">
      <h2>Restes d'extensions et de thèmes supprimés</h2>
      <p>Réglages laissés par des extensions qui ne sont plus installées. Ils ne servent plus à rien.
        <b>La suppression est restaurable</b> (onglet « Restaurer »).</p>
      <?php if (!$groups): ?><p class="nds-ok">Aucun reste trouvé 👍</p><?php else: ?>
      <?php echo nds_form('delete_options', 'onsubmit="return confirm(\'Supprimer les réglages cochés ? Ils restent restaurables.\')"'); ?>
      <table class="widefat striped">
        <thead><tr><td class="check-column"><input type="checkbox" class="nds-all" checked></td><th>Extension</th><th class="num">Réglages</th><th class="num">Chargés à chaque visite</th><th class="num">Taille</th><th>Exemples</th></tr></thead>
        <tbody>
        <?php foreach ($groups as $g): ?>
          <tr>
            <th class="check-column"><input type="checkbox" class="nds-grp" data-names="<?php echo esc_attr(wp_json_encode($g['names'])); ?>" checked></th>
            <td><b><?php echo esc_html($g['label']); ?></b></td>
            <td class="num"><?php echo $g['count']; ?></td>
            <td class="num"><?php echo $g['autoload']; ?></td>
            <td class="num"><b><?php echo nds_size($g['size']); ?></b></td>
            <td><code><?php echo esc_html(implode(', ', array_slice($g['names'], 0, 3)) . (count($g['names']) > 3 ? '…' : '')); ?></code></td>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
      <div class="nds-names"></div>
      <div class="nds-actions"><button class="button button-primary">Supprimer les restes cochés</button></div>
      </form>
      <script>
        (function () {
          var form = document.querySelector('.nds-names').closest('form'), box = form.querySelector('.nds-names');
          function sync() {
            box.innerHTML = '';
            form.querySelectorAll('.nds-grp:checked').forEach(function (c) {
              JSON.parse(c.dataset.names).forEach(function (n) { var i = document.createElement('input'); i.type = 'hidden'; i.name = 'names[]'; i.value = n; box.appendChild(i); });
            });
          }
          form.addEventListener('change', function (e) {
            if (e.target.matches('.nds-all')) form.querySelectorAll('.nds-grp').forEach(function (c) { c.checked = e.target.checked; });
            sync();
          });
          sync();
        })();
      </script>
      <?php endif; ?>
    </div>
    <?php
}

function nds_tab_tables(): void
{
    $tables = nds_tables();
    ?>
    <div class="nds-card">
      <h2>Tables de la base de données (hors WordPress)</h2>
      <p><b>« Mettre de côté »</b> renomme la table (<code><?php echo esc_html(NDS_PARKED); ?>…</code>) : plus aucune extension ne la lit, mais rien n'est effacé.
        Si tout fonctionne pendant quelques jours, vous pourrez la supprimer définitivement. Les tables d'une extension <b>active</b> ne peuvent pas être mises de côté.</p>
      <?php echo nds_form('park_table'); ?>
      <table class="widefat striped">
        <thead><tr><td class="check-column"><input type="checkbox" class="nds-all"></td><th>Table</th><th>Origine</th><th class="num">Lignes</th><th class="num">Taille</th></tr></thead>
        <tbody>
        <?php foreach ($tables as $t): ?>
          <tr<?php echo $t['parked'] ? ' style="opacity:.75"' : ''; ?>>
            <th class="check-column"><?php if ($t['parked'] || !in_array($t['state'], ['active', 'core'], true)): ?><input type="checkbox" name="names[]" value="<?php echo esc_attr($t['name']); ?>"<?php checked(!$t['parked'] && $t['state'] === 'missing'); ?>><?php endif; ?></th>
            <td><code><?php echo esc_html($t['name']); ?></code><?php echo $t['parked'] ? ' <span class="nds-badge" style="--c:#5f6368">mise de côté</span>' : ''; ?></td>
            <td><?php echo esc_html($t['label']); ?> <?php echo nds_badge($t['state']); ?></td>
            <td class="num"><?php echo number_format($t['rows'], 0, ',', ' '); ?></td>
            <td class="num"><?php echo $t['size'] ? nds_size($t['size']) : '–'; ?></td>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
      <div class="nds-actions">
        <button class="button button-primary">Mettre de côté (cochées)</button>
        <button class="button" name="do" value="unpark_table">Remettre en place (cochées)</button>
        <button class="button" name="do" value="drop_table" style="color:#b32d2e;border-color:#b32d2e" onclick="return confirm('Supprimer DÉFINITIVEMENT les tables cochées qui sont mises de côté ? Seule votre sauvegarde permettra de les récupérer.')">Supprimer définitivement (seulement les tables mises de côté)</button>
      </div>
      </form>
    </div>
    <?php
}

function nds_tab_tasks(): void
{
    $cron = nds_cron();
    $as = nds_scheduler();
    ?>
    <div class="nds-card">
      <h2>Tâches planifiées de WordPress (cron)</h2>
      <p>« Orpheline » = plus aucune extension ne la traite (reste d'une extension supprimée) : elle peut être supprimée sans risque.</p>
      <?php echo nds_form('cron_delete'); ?>
      <table class="widefat striped">
        <thead><tr><td class="check-column"><input type="checkbox" class="nds-all"></td><th>Tâche</th><th class="num">Nombre</th><th class="num">En retard</th><th>État</th></tr></thead>
        <tbody>
        <?php foreach ($cron as $e): ?>
          <tr>
            <th class="check-column"><?php if ($e['orphan']): ?><input type="checkbox" name="names[]" value="<?php echo esc_attr($e['hook']); ?>" checked><?php endif; ?></th>
            <td><code><?php echo esc_html($e['hook']); ?></code></td>
            <td class="num"><?php echo $e['count']; ?></td>
            <td class="num"><?php echo $e['late'] ?: '–'; ?></td>
            <td><?php echo $e['orphan'] ? '<span class="nds-badge" style="--c:#c5221f">orpheline</span>' : '<span class="nds-badge" style="--c:#1e8e3e">utilisée</span>'; ?></td>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
      <div class="nds-actions"><button class="button button-primary">Supprimer les tâches orphelines cochées</button></div>
      </form>
    </div>

    <div class="nds-card">
      <h2>File d'actions (Action Scheduler)</h2>
      <?php if (!$as): ?><p>Aucune file d'actions sur ce site.</p><?php else: ?>
        <p><?php foreach (['pending' => 'En attente', 'in-progress' => 'En cours', 'complete' => 'Terminées', 'failed' => 'Échouées', 'canceled' => 'Annulées'] as $k => $l): ?>
          <?php echo esc_html($l); ?> : <b><?php echo (int) ($as['status'][$k] ?? 0); ?></b> &nbsp;
        <?php endforeach; ?> · Journaux : <b><?php echo $as['logs']; ?></b></p>
        <?php echo nds_form('scheduler_clean'); ?><button class="button button-primary">Supprimer les actions terminées, échouées et annulées de plus de 3 jours</button></form>
        <?php if ($as['late']): ?>
          <h3>Actions en attente en retard (plus d'1 h)</h3>
          <?php echo nds_form('scheduler_orphans'); ?>
          <table class="widefat striped" style="max-width:760px">
            <thead><tr><td class="check-column"></td><th>Action</th><th class="num">Nombre</th><th>État</th></tr></thead>
            <tbody>
            <?php foreach ($as['late'] as $l): $orphan = !has_action($l['hook']); ?>
              <tr><th class="check-column"><?php if ($orphan): ?><input type="checkbox" name="names[]" value="<?php echo esc_attr($l['hook']); ?>" checked><?php endif; ?></th>
                <td><code><?php echo esc_html($l['hook']); ?></code></td><td class="num"><?php echo (int) $l['n']; ?></td>
                <td><?php echo $orphan ? '<span class="nds-badge" style="--c:#c5221f">aucune extension ne la traite</span>' : '<span class="nds-badge" style="--c:#b06000">bloquée (serveur lent ?)</span>'; ?></td></tr>
            <?php endforeach; ?>
            </tbody>
          </table>
          <div class="nds-actions"><button class="button">Annuler les actions cochées (sans extension)</button></div>
          </form>
        <?php endif; ?>
      <?php endif; ?>
    </div>
    <?php
}

function nds_tab_restore(): void
{
    global $wpdb;
    $rows = $wpdb->get_results('SELECT id, option_name, LENGTH(option_value) AS size, deleted_at FROM ' . nds_backup_table() . ' ORDER BY id DESC LIMIT 500', ARRAY_A) ?: [];
    ?>
    <div class="nds-card">
      <h2>Réglages supprimés (restaurables)</h2>
      <?php if (!$rows): ?><p>Rien à restaurer.</p><?php else: ?>
      <?php echo nds_form('restore_options'); ?>
      <table class="widefat striped">
        <thead><tr><td class="check-column"><input type="checkbox" class="nds-all"></td><th>Réglage</th><th class="num">Taille</th><th>Supprimé le</th></tr></thead>
        <tbody><?php foreach ($rows as $r): ?>
          <tr><th class="check-column"><input type="checkbox" name="names[]" value="<?php echo (int) $r['id']; ?>"></th>
            <td><code><?php echo esc_html($r['option_name']); ?></code></td><td class="num"><?php echo nds_size((int) $r['size']); ?></td>
            <td><?php echo esc_html($r['deleted_at']); ?></td></tr>
        <?php endforeach; ?></tbody>
      </table>
      <div class="nds-actions"><button class="button button-primary">Restaurer les réglages cochés</button></div>
      </form>
      <?php endif; ?>
    </div>
    <?php
}
