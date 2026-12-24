# Nettoyage du site (extension WordPress)

Outils → Nettoyage du site. Analyse en lecture seule, puis actions prudentes :

- **Résumé** : taille des réglages chargés à chaque visite (autoload), restes d'extensions supprimées,
  transients expirés, tables inutilisées, tâches planifiées orphelines, file Action Scheduler, test de vitesse du serveur.
- **Réglages chargés** : les 60 plus gros, origine détectée ; « Ne plus charger à chaque visite » (réversible) ;
  suppression des transients expirés.
- **Restes d'extensions** : réglages d'extensions / thèmes qui ne sont plus installés, regroupés ; suppression
  avec copie dans la table `nds_backup` (onglet Restaurer).
- **Tables** : tables d'extensions supprimées/désactivées « mises de côté » (renommées `zzold_…`, réversible),
  puis suppression définitive possible. Jamais les tables du cœur ni d'une extension active.
- **Tâches planifiées** : suppression des tâches cron sans extension ; nettoyage Action Scheduler (terminées / échouées /
  annulées de plus de 3 jours) ; annulation des actions en attente sans extension.
- Les réglages du cœur de WordPress et du thème actif ne sont jamais proposés.
