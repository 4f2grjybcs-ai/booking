<?php
// Formulaire client : à insérer dans une page avec le shortcode [reservation_parapente]

if (!defined('ABSPATH')) {
    exit;
}

add_shortcode('reservation_parapente', function () {
    wp_enqueue_style('fvr-booking', FVR_URL . 'assets/booking.css', [], FVR_VERSION);
    wp_enqueue_script('fvr-booking', FVR_URL . 'assets/booking.js', [], FVR_VERSION, true);
    wp_localize_script('fvr-booking', 'fvrConfig', [
        'api'     => esc_url_raw(rest_url('fvr/v1/')),
        'maxDays' => (int) fvr_settings()['max_days_ahead'],
        'maxDate' => fvr_booking_last_day(),
        'minDate' => substr(fvr_booking_cutoff(), 0, 10),
        'deadline' => ['fr' => fvr_booking_rule_text('fr'), 'en' => fvr_booking_rule_text('en')],
        'today'   => fvr_today(),
    ]);

    // Textes de la page : français dans le HTML, traduits par le bouton FR | EN (assets/booking.js)
    $termsFr = fvr_terms_html('fr');
    $termsEn = fvr_terms_html('en');
    ob_start();
    ?>
    <div class="fvr-booking" lang="fr">
      <div class="fvr-lang" role="group" aria-label="Langue / Language">
        <button type="button" data-lang="fr" aria-pressed="true">FR</button><button type="button" data-lang="en" aria-pressed="false">EN</button>
      </div>
      <form class="fvr-form" novalidate>
        <section class="fvr-step">
          <h3><span class="fvr-num">1</span> <span data-t="step1">Type de vol</span></h3>
          <div class="fvr-flights"><p class="fvr-muted" data-t="loading">Chargement…</p></div>
        </section>

        <section class="fvr-step">
          <h3><span class="fvr-num">2</span> <span data-t="step2">Date, heure et passagers</span></h3>
          <label class="fvr-pax-row"><span data-t="pax">Nombre de passagers</span>
            <select name="passengers" class="fvr-pax">
              <?php for ($i = 1; $i <= 8; $i++): ?><option><?php echo $i; ?></option><?php endfor; ?>
            </select>
          </label>
          <input type="hidden" name="date" class="fvr-date">
          <p class="fvr-muted fvr-cal-hint" data-t="calHint">Les jours en vert ont encore des places : touchez un jour pour voir les horaires.</p>
          <div class="fvr-cal" aria-live="polite"><p class="fvr-muted" data-t="loading">Chargement…</p></div>
          <div class="fvr-slots" hidden></div>
        </section>

        <section class="fvr-step">
          <h3><span class="fvr-num">3</span> <span data-t="step3">Vos coordonnées</span></h3>
          <div class="fvr-row">
            <label><span data-t="name">Nom et prénom</span> <input type="text" name="name" required maxlength="100" autocomplete="name"></label>
            <label><span data-t="phone">Téléphone</span> <input type="tel" name="phone" required autocomplete="tel" placeholder="+41 79 123 45 67"></label>
          </div>
          <div class="fvr-row">
            <label><span data-t="email">E-mail</span> <input type="email" name="email" required autocomplete="email"></label>
            <label><span data-t="weights">Poids des passagers (kg)</span> <input type="text" name="weights" maxlength="200" placeholder="ex. 75, 62" data-tp="weightsPh"></label>
          </div>
          <label class="fvr-block"><span data-t="message">Message (facultatif)</span>
            <textarea name="message" rows="3" maxlength="2000" placeholder="Occasion spéciale, bon cadeau, questions…" data-tp="messagePh"></textarea>
          </label>
          <label class="fvr-hp" aria-hidden="true">Site web <input type="text" name="website" tabindex="-1" autocomplete="off"></label>
          <label class="fvr-check">
            <input type="checkbox" name="accept" value="1" required>
            <span data-t="accept">Je confirme que les passagers sont en bonne santé et j'accepte que le vol puisse être
            déplacé ou annulé en raison de la météo.</span>
          </label>
          <?php if ($termsFr): ?>
            <label class="fvr-check">
              <input type="checkbox" name="terms" value="1" required>
              <span><span data-t="terms1">J'ai lu et j'accepte les</span> <a href="#" class="fvr-terms-link" data-t="terms2">conditions générales</a>.</span>
            </label>
            <dialog class="fvr-terms-dialog">
              <div class="fvr-terms-head"><strong data-t="termsTitle">Conditions générales</strong><button type="button" class="fvr-terms-close" aria-label="Fermer">×</button></div>
              <div class="fvr-terms-body" data-lang-only="fr"><?php echo $termsFr; ?></div>
              <div class="fvr-terms-body" data-lang-only="en" hidden><?php echo $termsEn; ?></div>
              <div class="fvr-terms-foot"><button type="button" class="fvr-terms-accept" data-t="iAccept">J'accepte</button></div>
            </dialog>
          <?php endif; ?>
        </section>

        <div class="fvr-summary" hidden></div>
        <p class="fvr-error" role="alert" hidden></p>
        <button type="submit" class="fvr-submit" data-t="submit">Envoyer ma réservation</button>
      </form>

      <section class="fvr-done" hidden>
        <h3 data-t="thanks">Merci !</h3>
        <p class="fvr-done-msg"></p>
        <p><span data-t="yourRef">Votre référence :</span> <strong class="fvr-done-ref"></strong></p>
      </section>
    </div>
    <?php
    return ob_get_clean();
});
