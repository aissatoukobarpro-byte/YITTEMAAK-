# Yittemaak

Site vitrine Yittemaak construit avec Next.js, React et TypeScript.

## Développement

```bash
bun install
bun run dev
```

Le site est accessible sur <http://localhost:3000>. Vérifier le build avec
`bun run build`.

## Configuration Supabase

Le modèle `.env.example` liste les variables publiques du client Supabase.
Pour une configuration locale, le copier vers `.env.local`, puis remplir l’URL
et la clé publishable du projet de préproduction. Le client navigateur utilise
ces valeurs pour les formulaires publics et l’authentification.

Le modèle contient aussi les paramètres PostgreSQL pour les scripts ou
migrations côté serveur. Remplacer le mot de passe fictif uniquement dans
`.env.local` ou dans le gestionnaire de secrets du déploiement.

La clé publishable est destinée au navigateur ; la sécurité des données doit
reposer sur les politiques RLS. Ne jamais exposer une clé `service_role`, un
mot de passe PostgreSQL ou des identifiants SMTP dans le code ou une variable
`NEXT_PUBLIC_`.

L’envoi SMTP de Supabase Auth se configure dans le tableau de bord Supabase
(Authentication → SMTP Settings), avec les identifiants SMTP du fournisseur.
Comme Brevo est déjà configuré dans Supabase, aucun identifiant SMTP n’est à
ajouter dans `.env.local`. Une connexion directe à PostgreSQL n’est pas
nécessaire pour le client Supabase ou l’authentification.

La page de connexion envoie un code OTP uniquement aux comptes existants
(`shouldCreateUser: false`). Le modèle de référence, l’objet et l’expiration
d’une heure sont dans `supabase/templates/magic_link.html` et
`supabase/config.toml`. Pour le projet hébergé, reporter le sujet et le contenu
HTML dans **Authentication → Email Templates → Magic link**, puis régler la
durée OTP à 3600 secondes dans les paramètres Auth. Configurer le nom
d’expéditeur `YITTEMAAK` et l’adresse `noreply@yittemaak.com` dans les réglages
SMTP Supabase; cette adresse doit être vérifiée chez le fournisseur SMTP.
Le SMTP seul ne règle pas le contenu du message.

Les formulaires publics enregistrent les demandes dans `aidant_requests` et les
candidatures dans `caregiver_applications`, selon les autorisations RLS de la
clé publishable. Vérifier que l’URL locale vise la préproduction avant les
essais et n’utiliser que des données fictives.

## Espaces authentifiés

Après connexion, `/espace` redirige selon le rôle du profil vers l’espace
famille (`/espace/aidant`), médecin (`/espace/medecin`) ou administration
(`/espace/admin`). Les interfaces comprennent les tableaux de bord, les fiches
des proches et consentement, les comptes-rendus avec enregistrement de lecture,
les disponibilités et dossiers patients, ainsi que les vues d’administration
des utilisateurs (création, modification et suppression), médecins, seniors,
crédits et demandes de familles. La fiche de chaque senior permet d’assigner
son médecin primaire et de gérer ses notes médicales après obtention du
consentement. Les candidatures soignants restent accessibles depuis la vue
Médecins.

La réservation de rendez-vous par la famille n’est pas encore disponible. Ne
pas l’ajouter tant que les règles RLS existantes ne garantissent pas qu’un
aidant ne puisse réserver que pour l’un de ses proches. La validation du
compte-rendu médecin utilise la RPC existante `validate_consultation` afin de
générer le rapport et débiter le crédit dans une seule opération. Aucun
changement du schéma ou des politiques Supabase n’est inclus.

## Notification de compte-rendu

L’envoi métier est distinct du SMTP de Supabase Auth. La fonction
`report-ready-email` préparée utilise l’API Brevo et n’inclut aucun contenu
médical dans ses courriels. Elle et sa migration ne sont pas encore déployées
ni appliquées. Avant de les activer en préproduction :

1. Dans **Settings → API Keys**, créer une clé secrète nommée
   `report_notification`, puis enregistrer cette même clé dans **Database →
   Vault** sous `yittemaak_report_notification_api_key`.
2. Dans **Edge Functions → Secrets**, définir `BREVO_API_KEY`,
   `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` et `SITE_URL` (URL HTTPS publique
   du front, utilisée pour charger le logo et ouvrir la page de connexion).
   L’adresse expéditrice doit être vérifiée dans Brevo.
3. Déployer la fonction avec `supabase functions deploy report-ready-email`,
   puis appliquer uniquement la migration
   `20261207130000_report_ready_email.sql` sur le projet de préproduction.

Ne pas copier ces valeurs dans le dépôt ou le chat. La migration installe
`pg_net`, limite l’accès à sa file d’attente aux rôles applicatifs et déclenche
la fonction après la création d’un compte-rendu officiel. La clé reste
temporairement dans la file d’attente et doit donc être traitée comme un secret
de base de données. Les triggers privés d’assignation de médecin et de
rendez-vous ne sont pas reconstruits faute de règles métier vérifiées.

## État actuel

Le site public, les formulaires de demandes/candidatures, le parcours de
connexion OTP et les espaces authentifiés sont reliés au client Supabase.
Valider chaque rôle sur la préproduction avec des données fictives ; les
parcours ne sont pas certifiés sur des sessions de chaque rôle. Aucun dossier
médical ne doit être ajouté au dépôt. Le simulateur transmet son estimation
entre les pages uniquement en mémoire, sans stockage navigateur.

Les scripts Same chargés depuis un CDN et leurs paquets associés ont été retirés.
Les images de l’application sont locales dans `public/assets`. Des en-têtes HTTP
de protection sont configurés dans `next.config.js`.

## Principes de sécurité pour la suite

- Développer et valider sur le projet Supabase de préproduction avec des données
  fictives ; ne pas modifier la production sans autorisation écrite.
- Ne jamais committer de clés ou secrets. Configurer les variables nécessaires
  dans l’environnement de déploiement et conserver `.env.local` hors Git ; seul
  le modèle `.env.example`, sans secret, est versionné.
- Toute lecture ou écriture de données devra respecter les règles d’accès par
  rôle et par patient, avec des tests couvrant les accès refusés.
- Tracer uniquement les événements nécessaires au fonctionnement ; ne pas
  inclure de données de santé dans les journaux, erreurs ou outils analytiques.
- Définir et versionner le recueil et le retrait du consentement avant de
  collecter des données de santé.

Le chiffrement applicatif, le schéma du consentement, la région d’hébergement et
les exigences de conformité restent à définir à partir du schéma Supabase et des
contraintes contractuelles/réglementaires. Les en-têtes de ce site vitrine ne
constituent pas une certification HDS ni une garantie de conformité.
