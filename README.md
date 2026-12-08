# Système de réservation – Fly Verbier

## Version WordPress (recommandée si vous n'avez accès qu'à WordPress)

Le dossier `wordpress/flyverbier-reservation/` est une extension WordPress.

1. Zipper le dossier `flyverbier-reservation` (ou utiliser le ZIP fourni).
2. WordPress → **Extensions → Ajouter → Téléverser une extension** → choisir le ZIP → **Installer** → **Activer**.
3. Un menu **Réservations** apparaît dans l'administration (liste, ajout, paramètres).
4. Créer une page « Réserver » contenant le shortcode `[reservation_parapente]`.
5. Vérifier **Réglages → Général → Fuseau horaire** = Zurich.

### Page de réservation en français et en anglais (v1.16)

- Bouton **FR | EN** en haut du formulaire de réservation : tout le formulaire change de langue sans recharger la page.
  Langue par défaut : celle du téléphone / navigateur (français si français, sinon anglais), puis le choix du client est mémorisé.
- Le reste du site n'est pas concerné (pas besoin d'extension de traduction).
- **E-mail de confirmation et message de fin dans la langue du client.** Textes anglais modifiables dans
  Paramètres → Réservation et e-mails → « Version anglaise » (textes par défaut fournis) ; bouton « Test en anglais ».
- **Types de vol** : lignes « EN » (nom, description, durée) ; vide = texte français.
- **Conditions générales en anglais** (vide = version française). Informations pratiques en anglais (vide = version française).
- L'e-mail administrateur et l'agenda restent en français ; l'e-mail administrateur indique « Langue : Anglais ».

### Indicateur « À jour » dans l'agenda (v1.15)

- Bouton en haut de l'agenda : **vert « À jour »**, **rouge « Pas à jour »** (une réservation ou un réglage a changé
  ailleurs : site client, autre téléphone, administration) ou **rouge « Hors connexion »**.
- Vérification toutes les 20 secondes et au retour sur la page ; mise à jour automatique dès qu'aucune fiche n'est
  ouverte. **Toucher le bouton** recharge tout l'agenda immédiatement.
- Technique : version des données (`fvr_rev`) changée à chaque écriture dans les tables `wp_fvr_*`, route `GET fvr/v1/rev`.
- v1.15.1 : chargement plus rapide — les données des semaines autour de la date affichée sont incluses dans la page
  (plus d'attente d'une 2e requête au démarrage), préchargement différé, vérification toutes les 30 s ;
  avec un lien (jeton), plus de nonce WordPress qui expirait sur une page restée ouverte plus de 24 h.

### Gérer chaque créneau depuis l'agenda (v1.14)

- Toucher **n'importe quel créneau** (vert habituel, bleu ajouté, « Complet » ou « Fermé ») ouvre un menu :
  - **Nouvelle réservation** à cette heure ;
  - **Places ce jour-là** (− / +) : uniquement pour cette date ; « Rétablir les places habituelles » ;
  - **Fermer ce créneau ce jour-là** (grisé « Fermé » dans l'agenda) puis **Rouvrir** ;
  - **Places tous les jours** (− / +) et **Supprimer ce créneau habituel** (réactivable dans Paramètres) ;
  - pour un créneau ajouté : retirer ce jour-là, supprimer la série, modifier.
- Les réservations déjà prises ne sont jamais supprimées ; la réservation en ligne suit immédiatement.
- v1.14.1 : avertissement dans « Ouvrir un créneau » quand la date est après la fin de la réservation en ligne
  (le créneau serait enregistré mais invisible pour les clients) ; mois abrégés corrigés (« nov. » au lieu de « nove. »).

### Créneaux disponibles ajoutés depuis l'agenda (v1.12)

- **Créer → Créneau disponible** (ou clic dans une case vide, ou « Créneaux disponibles » dans la colonne de gauche) :
  - **ponctuel** : une date, une heure (au quart d'heure), un nombre de places ;
  - **récurrent** : certains jours de la semaine, à partir d'une date, jusqu'à une date (facultative).
- Les places s'ajoutent aux horaires habituels (additionnées si même heure) et sont réservables en ligne
  (sauf jours fermés, événements et après la fermeture des réservations). Affichées en bleu dans l'agenda.
- **Suppression** (v1.13) : toucher un créneau bleu dans l'agenda → « Supprimer ce jour-là » (la série continue
  les autres jours), « Supprimer toute la série » ou « Modifier » ; corbeille sur chaque ligne de la liste
  « Créneaux disponibles ». Les réservations déjà prises restent.

### Fermeture des réservations la veille (v1.11)

- **Paramètres → Période de réservation en ligne → Fermeture des réservations en ligne** :
  « La veille à 18:00 » (par défaut, heure au choix par quarts d'heure) ou « X heures avant le vol ».
  Les créneaux trop proches ne sont plus proposés en ligne ; le formulaire l'indique au client.
  L'administrateur peut toujours ajouter une réservation de dernière minute depuis l'agenda.

### Notifications, e-mails, conditions générales (v1.9)

- **Notifications sur le téléphone des pilotes** (Web Push, gratuit) : bouton 🔔 dans le planning du pilote ;
  prévenu quand un vol lui est attribué, retiré, déplacé ou annulé. Sur iPhone : ajouter le planning à l'écran
  d'accueil (iOS 16.4+). Chiffrement RFC 8291 / VAPID RFC 8292 avec OpenSSL, sans bibliothèque externe.
- **Confirmation immédiate** des réservations en ligne (réglable) ; e-mail « Votre vol est confirmé » au client.
- **E-mails** HTML + texte, expéditeur « Fly Verbier » (plus « WordPress »), adresse de réponse au choix,
  e-mail complet à l'administrateur (client, téléphone, poids, pilotes, lien vers l'agenda), e-mail de test.
- **Textes modifiables** avec mots-clés : {prenom} {nom} {date} {heure} {vol} {passagers} {total} {reference}…
- **Conditions générales** : éditeur dans les Paramètres, case obligatoire sur le formulaire (lecture dans une
  fenêtre), jointes à l'e-mail de confirmation, shortcode `[conditions_parapente]`.

### Absences des pilotes (v1.8)

- Bouton **« Absence »** dans l'agenda personnel de chaque pilote : du … au …, journée entière ou horaires, motif.
- Effets : 1 place par créneau retirée de la réservation en ligne, le pilote n'est plus attribué automatiquement,
  e-mail à l'administrateur (avec les vols déjà attribués pendant l'absence).
- Le pilote peut supprimer ses propres absences ; l'administrateur voit et modifie toutes les absences
  (fiche Événement, champ « Absence de … »).

### Date limite des créneaux (v1.7)

- **Réservations → Paramètres → Période de réservation en ligne** : date de fin (raccourcis « fin de ce mois »,
  « fin du mois prochain », « fin de saison ») en plus du nombre de jours à l'avance.
- **Créneaux horaires** : colonne « Disponible jusqu'au » pour limiter un créneau à une période (ex. 17h00 en été).
- Au-delà, rien n'est réservable sur le site et l'agenda n'affiche plus de places libres ; l'administrateur
  peut toujours ajouter des réservations manuellement.

### Vue 4 jours (v1.6)

- Vue « 4 jours » (menu des vues ou touche 4) : colonnes larges, heures plus hautes, texte plus grand.

### Événements, places libres, fluidité (v1.5)

- **Événements / blocages** (bouton « Créer » → Événement) : météo, compétition, pilote absent, groupe privé…
  sur une plage horaire ou la journée ; bloquent toutes les places libres ou un nombre de places.
  Les réservations en ligne en tiennent compte ; les réservations déjà prises sont conservées et listées.
- **Places libres** affichées dans l'agenda (« + 3 libres ») : un clic crée une réservation à cette heure.
- Agenda plus fluide : cache par jour, préchargement des périodes voisines, actualisation en arrière-plan,
  déplacement instantané avec « Annuler », animation de navigation.

### Lien administrateur secret (v1.4)

- **Réservations → Paramètres → Votre agenda administrateur** : lien qui ouvre l'agenda en mode modification
  sans connexion WordPress (idéal sur téléphone, « Ajouter à l'écran d'accueil »). Ne pas le partager ;
  « Générer un nouveau lien administrateur » invalide immédiatement l'ancien.

### Pilotes (v1.3)

- **Réservations → Pilotes** : profils (nom, téléphone, e-mail, couleur), **ordre par défaut** (pilote n°1, n°2…),
  lien personnel (planning + abonnement agenda de ses seuls vols), envoi du lien par WhatsApp.
- Chaque passager reçoit un pilote : attribution automatique dans l'ordre par défaut en sautant les pilotes
  déjà en vol à la même heure ; les places restantes sont « à définir » et se choisissent dans la réservation.
- Agenda du pilote sur mobile : barre « ‹ date › », journée 8h–18h, balayage gauche/droite, filtre « Mes vols / Tous ».
- Choix de l'heure : menu déroulant 8h00–18h00 par quarts d'heure.

### Agenda style Google Agenda (v1.2)

- Vues Jour / Semaine / Mois / Planning (liste, vue par défaut sur téléphone), mini-calendrier,
  ligne « maintenant », raccourcis clavier (J, S, M, P, T, ←/→, / pour chercher, C pour créer).
- Recherche rapide par nom, téléphone (079… ou +41 79…) ou référence.
- Fiche de modification plein écran sur téléphone : statut en un tap, horaires avec places libres,
  +/− passagers, boutons Appeler / SMS / WhatsApp / E-mail.
- Clic dans une case vide pour créer, glisser-déposer pour déplacer (ordinateur).

### Calendrier (v1.1)

- **Réservations → Calendrier** : vues jour / semaine / mois, taux de remplissage par créneau,
  modification d'une réservation en cliquant dessus, déplacement par glisser-déposer, ajout avec « + ».
- **Lien pour les pilotes** (Réservations → Paramètres) : page web en lecture seule, sans prix ni e-mails,
  adaptée au téléphone. Le même lien, ouvert par l'administrateur connecté, permet de modifier.
  « Générer un nouveau lien » invalide l'ancien.
- **Abonnement agenda** (.ics) pour Google Agenda / iPhone / Outlook, mis à jour automatiquement.

Les données sont enregistrées dans la base de données WordPress (tables `wp_fvr_*`) ;
elles sont incluses dans les sauvegardes habituelles du site.

---

## Version autonome (PHP + SQLite, nécessite un accès FTP)

Réservation en ligne de vols en parapente biplace, avec :

- **Page client** (`index.html`) : choix du vol, de la date, de l'horaire et du nombre de passagers,
  coordonnées, poids, message. Les places restantes sont affichées en temps réel et la surréservation
  est impossible.
- **Back office** (`admin/`) : liste des réservations par jour, changement de statut
  (en attente / confirmée / effectuée / annulée), recherche, création manuelle (réservations par
  téléphone), modification (report météo), notes internes, export Excel (CSV).
  Paramètres : types de vol et prix, créneaux horaires et capacité, jours fermés, mot de passe.
- **Sauvegarde** : toutes les données sont enregistrées dans une base SQLite
  (`data/reservations.sqlite`), créée automatiquement au premier accès.
- **E-mails** : notification à l'administrateur et récapitulatif au client (via `mail()` de PHP).

Aucune dépendance à installer : il suffit d'un hébergement **PHP 8+ avec SQLite**
(Infomaniak, Hostpoint, OVH, etc. l'ont par défaut).

## Installation (ex. test sur centreparapente.ch)

1. Copier tout le dossier par FTP dans un sous-dossier du site, par exemple `/reservation/`.
2. Ouvrir `config.php` et adapter `site_name`, `admin_email` (reçoit les nouvelles réservations)
   et `from_email` (une adresse existante du domaine, sinon les e-mails risquent de finir en spam).
3. Vérifier que le dossier `data/` est accessible en écriture par PHP (droits 750 ou 755).
4. Aller sur `https://centreparapente.ch/reservation/admin/` : au premier accès, vous choisissez
   le mot de passe administrateur.
5. Dans **Paramètres**, régler vos vols, prix, horaires et capacité (nombre de passagers par créneau).
6. Page client : `https://centreparapente.ch/reservation/`

Pour passer en production sur flyverbier.ch, refaire la même copie sur ce site
(sans copier `data/reservations.sqlite`, pour repartir d'une base vide).

### Intégrer la page dans le site existant

Ajouter un lien « Réserver » vers `/reservation/`, ou intégrer le formulaire dans une page
(WordPress, Wix, etc.) avec :

```html
<iframe src="https://flyverbier.ch/reservation/" style="width:100%;height:1700px;border:0"></iframe>
```

## Sécurité et sauvegardes

- Les fichiers `.htaccess` bloquent l'accès web à `data/`, `lib/` et `config.php` (serveurs Apache).
  Sur un serveur **nginx**, bloquer ces chemins dans la configuration.
- Le site doit être en **HTTPS** (certificat Let's Encrypt gratuit chez la plupart des hébergeurs).
- **Sauvegarde** : télécharger régulièrement `data/reservations.sqlite` par FTP (c'est l'intégralité
  des données), ou utiliser l'export CSV du back office.

## Tester en local

```bash
php -S localhost:8000
# client : http://localhost:8000/   back office : http://localhost:8000/admin/
```

## Structure

| Fichier | Rôle |
|---|---|
| `index.html`, `assets/app.js`, `assets/style.css` | Page de réservation client |
| `api.php` | API utilisée par la page client (vols, disponibilités, réservation) |
| `admin/index.php` | Back office |
| `lib/bootstrap.php` | Base de données, disponibilités, e-mails |
| `config.php` | Réglages |
| `data/` | Base de données SQLite (créée automatiquement) |
