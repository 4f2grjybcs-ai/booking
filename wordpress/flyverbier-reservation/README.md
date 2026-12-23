
## v1.17 – Calendrier des disponibilités

- Sur la page de réservation, le champ « Date » est remplacé par un calendrier du mois :
  les jours avec des places libres sont en **vert** (avec le nombre de places du meilleur créneau),
  les jours complets / fermés sont barrés en gris.
- Le calendrier tient compte du nombre de passagers choisi, se feuillette mois par mois,
  et passe tout seul au mois suivant s'il n'y a plus de place dans le mois en cours.
- Un toucher sur un jour vert affiche directement ses horaires.
- Nouvelle route `GET fvr/v1/availability-range?from=…&to=…` (62 jours max).
- v1.17.1 : écriture plus grande (18 px) et texte gris plus foncé sur la page de réservation.

## v1.18 – Notifications toujours actives (pilotes)

- À chaque ouverture du planning pilote, l'abonnement aux notifications est vérifié et recréé
  automatiquement s'il a été perdu (iPhone qui l'annule, données effacées…), puis renvoyé au site.
- Si le téléphone exige un toucher, une bannière rouge « Notifications coupées – Réactiver » apparaît.
- Le service worker se réabonne aussi seul (`pushsubscriptionchange`).
- Si le pilote a désactivé lui-même les notifications, rien n'est réactivé.

## v1.19 – Statistiques + lien de réservation à envoyer au client

- **Réservations → Statistiques** : par année ou par mois (date du vol) – réservations, passagers,
  chiffre d'affaires, annulations (nombre, %, CHF perdus), délai moyen de réservation, en ligne / par vous,
  part en anglais ; tableau **par pilote** (vols effectués, à venir, annulés, part, CA, jours d'absence) ;
  par mois, par type de vol, jours et horaires les plus demandés ; export CSV (Excel).
- Nouvelles colonnes : `source` (online / admin), `cancelled_at`, `link_key`.
- **Lien unique par réservation** `/?fvr_resa=CLÉ` : page client (FR/EN) avec détails, infos pratiques,
  ajout à l'agenda (.ics), boutons WhatsApp / appel si « Votre téléphone / WhatsApp » est rempli dans Paramètres.
- Agenda : après création d'une réservation, fenêtre « Envoyer au client » (WhatsApp avec message prêt,
  SMS, copier le lien, voir la page) ; aussi dans chaque réservation et dans la fiche du back office.
- Route `GET fvr/v1/admin/booking/{id}/share`.
- v1.19.1 : dans les infos pratiques (page client et e-mail), un lien Google Maps / Apple Plans devient un bouton « Lieu de rendez-vous », les autres liens sont cliquables.

## v1.20 – Pilote : voir tous les vols ou seulement les siens

- Page Pilotes : case « Peut voir tous les vols dans son agenda » (cochée par défaut).
- Décochée : le planning du pilote (données, recherche) ne contient que les réservations où il a une place ;
  le choix « Mes vols / Tous les vols » disparaît. Le filtre est fait côté serveur (colonne `see_all`).

## v1.21 – Notifications pour l'administrateur (agenda principal)

- Cloche 🔔 aussi dans l'agenda principal (lien administrateur ou connecté à WordPress).
- Notification à chaque nouvelle réservation en ligne, et quand un pilote déclare ou retire une absence
  (avec le nombre de vols à réattribuer). Abonnements stockés avec `pilot_id = 0`.
- Réactivation automatique comme pour les pilotes, une fois activées sur l'appareil.
- v1.21.1 : pilotes « ses vols uniquement » : téléphone et e-mail des clients masqués (agenda, recherche, abonnement agenda), pas de recherche par numéro.
- v1.21.2 : agenda sur iPhone sans zoom automatique en remplissant une réservation (champs en 16 px, maximum-scale=1, pas de défilement horizontal).

## v1.22 – Demandes de réservation des pilotes

- Planning pilote (lien personnel) : bouton **Demande** à côté d'Absence. Le pilote choisit date, horaire
  (uniquement ceux avec assez de places libres), nombre de passagers pour nos pilotes, et « Je vole aussi
  un passager (extra) » : sa place s'ajoute au créneau sans prendre de place.
- La demande est une réservation au statut `request` (« Demande pilote ») : les places sont bloquées ;
  nos pilotes sont attribués dans l'ordre (pilote 1, 2…, jamais le demandeur), le demandeur sur la place extra.
- Prix = nombre de vols par nos pilotes × « Prix d'un vol pour les demandes des pilotes » (Paramètres, 100 CHF par défaut) ;
  le pilote encaisse ses clients et reverse ce montant (noté dans les notes internes).
- Agenda principal : encadré violet avec **Accepter / Refuser** (message facultatif) ; déplacer = changer date/heure puis Enregistrer.
  Notification + e-mail à l'administrateur ; notification au pilote (acceptée, déplacée, refusée). Le pilote peut retirer sa demande.
- Statistiques : demandes des pilotes, montant à recevoir, colonne « Demandes · à reverser » par pilote, demandes à traiter.
- Colonnes `requested_by`, `extra_seats` ; places libres = passagers − places extra.
- Bannière « Notifications coupées » déplacée en haut de l'écran.
- v1.22.1 : la demande ne parle plus d'argent (formulaire, notifications, e-mail, encadré) ; « extra » remplacé par la case « Je vole aussi ». Le montant reste calculé pour les statistiques.

## v1.23 – Demande de pilote : autre heure (toutes les 30 min)

- En plus des créneaux ouverts, menu « Ou une autre heure » de 08:00 à 18:00 toutes les 30 min.
  Une heure qui chevauche un vol déjà réservé (vol = 1 h) est « occupé » et ne peut pas être choisie ;
  places = pilotes attribuables libres à cette heure (sans le demandeur).
- Un vol à une heure libre (ex. 11:00) retire ses places des créneaux qu'il chevauche (ex. 11:30),
  en ligne comme dans l'agenda ; un pilote qui vole à 11:00 n'est plus proposé à 11:30.
