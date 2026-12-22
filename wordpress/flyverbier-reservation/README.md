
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
