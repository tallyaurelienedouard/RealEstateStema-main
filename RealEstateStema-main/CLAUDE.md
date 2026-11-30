# CLAUDE.md — Projet « City Estate » (Ema & Stan)

Ce fichier donne à Claude Code tout le contexte du projet. Lis-le en entier avant toute modification.
Il résume les décisions prises pendant la conception (semaines 1 et 2) dans une autre conversation
Claude (claude.ai), à laquelle tu n'as pas accès.

---

## 1. Comment travailler avec Stan (IMPORTANT)

- **Réponds toujours en français.** Le code, les noms de fichiers, les commentaires dans le code et les
  messages de commit restent **en anglais** (la prof est anglophone).
- Stan et Ema **débutent en React Native**. Ils connaissent les bases de React web (composants, props,
  `useState`, `map()`, `filter()`, Context). Pour chaque modification :
  1. dis d'abord **ce que tu vas faire et pourquoi** ;
  2. fais des **petits changements** (un écran / une fonctionnalité à la fois) ;
  3. explique ensuite **ce qui a changé**, fichier par fichier, simplement ;
  4. donne les **mots de vocabulaire technique anglais** importants avec leur traduction
     (Stan devra présenter le projet à l'oral en anglais) ;
  5. dis comment **tester sur le téléphone** (Expo Go) ;
  6. propose un **message de commit** court en anglais.
- Le code doit rester **simple et explicable à l'oral** : la prof peut demander d'expliquer n'importe
  quelle ligne. Pas de TypeScript, pas de bibliothèque inutile, pas d'abstraction compliquée.
- **Demande avant** tout changement important (nouvelle bibliothèque, restructuration, modification
  de la base de données, suppression de fichiers).
- Stan est sur **Windows** (terminal PowerShell dans VSCode). Donne des commandes PowerShell.
- **Ne jamais** lire, afficher, modifier ni committer le fichier `.env` (il contient les clés Supabase).
- **Tu n'as pas accès à Supabase** ni à Trello. Pour la base de données : écris un nouveau script SQL
  dans `database/` et explique à Stan comment l'exécuter dans le SQL Editor de Supabase.
  Trello est géré par Stan (ou par Claude sur claude.ai) : rappelle-lui quelle carte déplacer.
- Si une demande est ambiguë ou risque de casser quelque chose, **pose une question** avant d'agir.

---

## 2. Le sujet (résumé)

Projet du module **Application Development** (ECE Paris, semestre à Londres). Application mobile
d'agence immobilière en **React Native** pour 3 types d'utilisateurs :

- **Buyer** (acheteur / locataire) : parcourt les annonces, filtre, met en favoris, pose des questions
  (enquiries), fait des offres (vente) ou des candidatures de location, suit leur statut.
- **Seller** (vendeur / propriétaire) : crée, modifie, supprime ses annonces, examine les offres et
  candidatures reçues.
- **Agent** : gère **plusieurs** biens pour le compte des vendeurs, modère les annonces, répond aux
  questions, change les statuts, consulte des statistiques.

Champs d'une annonce (imposés) : Title, Description, Price, Type (Sale/Rent), Property type
(House, Flat…), Location, Images (factices autorisées), Status.

**Cycle de vie (point « IMPORTANT » du sujet)** : Draft → Active → Under Offer → Sold / Rented.
Transitions valides uniquement, **interdiction de Sold → Active**, certains champs non modifiables
après Under Offer, **historique des statuts obligatoire**.

**Offres** : un buyer peut faire des offres sur plusieurs biens ; **une seule offre acceptée par
bien** ; accepter une offre **rejette automatiquement les autres** et passe le bien en Under Offer.

**Candidatures de location** : date d'emménagement + notes optionnelles ; le seller/agent accepte
ou refuse.

**Filtres** : fourchette de prix, localisation, type de bien, vente / location.

**Statistiques agent** : nombre d'annonces actives par utilisateur, prix moyen, nombre d'offres par bien.

**Bonus** : organisation de visites (viewings).

Le sujet parle d'une « local database » : la prof a **autorisé Supabase**.

### Calendrier des rendus (dépôts sur Boostcamp)

| Semaine | Attendu |
|---|---|
| S1 — WB 2 nov. | Planification : wireframes, component diagram, database diagram, Trello, répartition ✅ rendu |
| S2 — WB 9 nov. | Première saisie (login), 3 écrans en plus, connexion à la base, Trello ✅ fait |
| S3 — WB 16 nov. | Chaque rôle accède à ses écrans ; **au moins 3 fonctionnalités par rôle** |
| S4 — WB 23 nov. | **Toutes** les fonctionnalités Buyer ; agents accèdent à plusieurs biens ; mises à jour en base |
| S5 — WB 30 nov. | **Toutes** les fonctionnalités Agent ; CRUD complet ; appli sans bug |
| Final | **Zip du dossier `src`** (avec `components` et `assets`) — **mercredi 2 décembre 2026, 17h** |
| Oral | Présentation + démo le 3 ou le 8 décembre |

➡️ Tout le code de l'appli doit rester **dans `src/`** (c'est ce dossier qui est rendu).

---

## 3. Stack technique

- **Expo SDK 58**, React Native 0.88, React 19.3, **JavaScript** (pas de TypeScript).
- **React Navigation 7** : `@react-navigation/native-stack` + `@react-navigation/bottom-tabs`.
- **Supabase** (PostgreSQL hébergé + Auth) via `@supabase/supabase-js` v2.
  Session gardée grâce à `expo-sqlite/localStorage/install` (configuration recommandée par Expo SDK 58).
- Icônes : `@expo/vector-icons` (Ionicons).
- Lint : ESLint avec `eslint-config-expo` (`npm run lint`).
- Testé sur téléphone avec **Expo Go** (doit être à jour : SDK 58).
- Node.js **22.13+ ou 24.3+** requis.

### Commandes

```
npm install                 # installer les dépendances (après un pull si package.json a changé)
npx expo start              # lancer (QR code à scanner avec Expo Go)
npx expo start -c           # lancer en vidant le cache (OBLIGATOIRE après une modification du .env)
npx expo start --tunnel     # si le téléphone n'est pas sur le même réseau
npm run lint                # vérifier le code
npx expo install <paquet>   # ajouter une dépendance (JAMAIS npm install <paquet> : versions incompatibles)
```

### Variables d'environnement (`.env`, jamais sur GitHub)

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx
```

⚠️ Le préfixe doit être **`EXPO_PUBLIC_`** (Expo ignore `NEXT_PUBLIC_`, que le bouton « Connect » de
Supabase propose par défaut pour Next.js). Ne jamais utiliser la clé secrète / service_role dans l'appli.

---

## 4. Structure du projet

```
index.js                     point d'entrée Expo -> src/App.js
app.json                     configuration Expo (nom, icônes dans src/assets, plugin expo-sqlite)
.env.example                 modèle du .env
database/                    scripts SQL à exécuter dans Supabase (dans l'ordre)
  01_schema.sql              9 tables, clés, contraintes, index uniques partiels, RLS activée
  02_auth_and_security.sql   triggers + fonctions + policies RLS (voir §6)
  03_seed_data.sql           rôles des comptes de test, 8 biens, 16 images
src/
  App.js                     racine : SafeAreaProvider > AuthProvider > RootNavigator
  theme.js                   couleurs (colors, statusColors) et espacements (spacing)
  assets/                    icônes de l'appli
  components/                composants réutilisables (données reçues par props)
    FormInput.js             { label, value, onChangeText, editable, ...props TextInput }
    PrimaryButton.js         { title, onPress, disabled, loading, variant: 'primary' | 'outline' }
    PropertyCard.js          { property, onPress } — photo, badge, prix, titre, type, lieu
    StatusBadge.js           { status } — couleur selon le statut
    ImageCarousel.js         { images } — photos défilantes + compteur
    RolePicker.js            { value, onChange } — buyer ou seller à l'inscription
    ScreenMessage.js         { loading, title, message, actionTitle, onAction } — chargement / vide / erreur
  context/AuthContext.js     AuthProvider + useAuth() -> { session, profile, loading, signIn, signUp, signOut }
  hooks/useFocusLoader.js    useFocusLoader(loader) -> { data, loading, refreshing, error, reload }
                             recharge à chaque affichage de l'écran + pull-to-refresh
  lib/supabase.js            client Supabase (lit le .env)
  navigation/
    RootNavigator.js         pas connecté -> AuthStack ; sinon onglets selon profile.role
    AuthStack.js             Login, Register
    BuyerTabs.js             onglets Browse (PropertyList > PropertyDetails) + Account
    SellerTabs.js            onglets My properties (MyProperties > PropertyDetails) + Account
    AgentTabs.js             onglets Properties (AssignedProperties > PropertyDetails) + Account
    options.js               style des en-têtes + icônes des onglets
  screens/                   un fichier par écran
    LoginScreen.js           email + mot de passe, erreurs lisibles
    RegisterScreen.js        nom, email, mot de passe (6+), rôle ; connexion automatique après
    PropertyListScreen.js    buyer : annonces publiées (active + under_offer)
    PropertyDetailsScreen.js tous rôles : photos, statut, prix, description, agent, vendeur
    MyPropertiesScreen.js    seller : toutes ses annonces (tous statuts)
    AssignedPropertiesScreen.js agent : biens qui lui sont assignés (tous statuts)
    AccountScreen.js         tous rôles : profil + déconnexion
  services/                  TOUS les appels à Supabase
    authService.js           signIn, signUp, signOut, getProfile, friendlyAuthError
    propertyService.js       getPublishedProperties, getPropertiesBySeller, getPropertiesByAgent, getPropertyById
  utils/format.js            formatPrice (£ et « / month » pour la location), STATUS_LABELS,
                             PROPERTY_TYPE_LABELS, ROLE_LABELS
```

---

## 5. Règles d'architecture (à respecter dans tout nouveau code)

1. **Les écrans n'appellent jamais Supabase directement.** Ils appellent des fonctions de
   `src/services/` (créer `offerService.js`, `applicationService.js`, `enquiryService.js`,
   `favouriteService.js`, `statsService.js`, `viewingService.js` au besoin). Une fonction de service
   fait la requête, lance une erreur (`throw error`) si Supabase en renvoie une, et retourne les données.
2. **Qui est connecté** : `const { profile } = useAuth();` (`profile.id`, `profile.role`,
   `profile.full_name`). Ne pas refaire de requête pour ça.
3. **Listes** : `FlatList` + `useFocusLoader` (voir `PropertyListScreen.js` comme modèle).
   Pour un loader qui dépend d'une valeur, l'envelopper dans `useCallback`.
4. **États d'écran** : utiliser `ScreenMessage` pour chargement / erreur / liste vide.
5. **Style** : `StyleSheet.create` en bas du fichier ; couleurs et espacements depuis `theme.js`
   (pas de couleur en dur). Statuts : `StatusBadge`. Prix : `formatPrice`.
6. **Navigation** : un nouvel écran « empilé » s'ajoute dans le stack de l'onglet concerné
   (`BuyerTabs.js`, `SellerTabs.js`, `AgentTabs.js`) ; un nouvel onglet s'ajoute dans le `Tab.Navigator`
   avec son icône dans `tabScreenOptions`. Paramètres : `navigation.navigate('Ecran', { propertyId })`
   puis `route.params`.
7. **Formulaires** : composants contrôlés (`useState` + `value` / `onChangeText`), validation avant
   envoi, message d'erreur affiché à l'écran, bouton avec `loading` pendant l'envoi.
8. **React Compiler / lint** : ne pas appeler de `setState` de façon synchrone dans un `useEffect`
   (la règle `react-hooks/set-state-in-effect` le refuse). Mettre l'état à jour dans le `.then()` d'une
   promesse ou dans un gestionnaire d'événement (voir `PropertyDetailsScreen.js`).
9. **Toujours lancer `npm run lint`** après une modification : 0 erreur attendue.
10. Commentaires de code **courts, en anglais**, expliquant le « pourquoi ».

---

## 6. Base de données Supabase (PostgreSQL)

**Règle : toute modification de la base = un NOUVEAU fichier** `database/04_xxx.sql`, `05_xxx.sql`…
(ne pas modifier les scripts déjà exécutés). Stan l'exécute dans Supabase > SQL Editor.
Écrire du SQL **idempotent** quand c'est possible (`create or replace function`, `drop policy if exists`…).

### Tables (schéma `public`)

| Table | Colonnes | Remarques |
|---|---|---|
| `profiles` | `id` uuid PK = FK `auth.users.id`, `full_name`, `email`, `role` ('buyer','seller','agent'), `created_at` | Les mots de passe sont dans Supabase Auth (`auth.users`), jamais ici |
| `properties` | `id` bigint PK, `seller_id` FK profiles, `agent_id` FK profiles, `title`, `description`, `price` numeric(12,2) > 0, `listing_type` ('sale','rent'), `property_type` ('house','flat','studio','other'), `location`, `status` ('draft','active','under_offer','sold','rented', défaut 'draft'), `created_at`, `updated_at` | Contrainte : 'sold' seulement si sale, 'rented' seulement si rent. Loyer = prix **par mois** |
| `property_images` | `id`, `property_id` FK (cascade), `image_url`, `position` | Images factices (picsum.photos) |
| `status_history` | `id`, `property_id` FK (cascade), `old_status` (null à la création), `new_status`, `changed_by` FK profiles, `changed_at` | **Append-only** : jamais modifiée ni supprimée |
| `favourites` | `buyer_id` FK, `property_id` FK, `created_at` ; **PK composée** (buyer_id, property_id) | Empêche les doublons (R7) |
| `enquiries` | `id`, `property_id`, `buyer_id`, `message`, `reply`, `replied_by`, `status` ('open','answered'), `created_at`, `answered_at` | Une question = une réponse |
| `offers` | `id`, `property_id`, `buyer_id`, `amount` numeric(12,2) > 0, `status` ('pending','accepted','rejected','withdrawn'), `created_at`, `updated_at` | Index uniques partiels : 1 seule `accepted` par bien (R1) ; 1 seule `pending` par (bien, buyer) (R5) |
| `rental_applications` | `id`, `property_id`, `buyer_id`, `move_in_date` date, `notes`, `status` (mêmes valeurs), `created_at`, `updated_at` | Mêmes index uniques partiels que `offers` |
| `viewings` (bonus) | `id`, `property_id`, `buyer_id`, `requested_at`, `status` ('requested','confirmed','declined','cancelled'), `created_at` | |

Noms des clés étrangères utiles pour les jointures supabase-js :
`profiles!properties_seller_id_fkey`, `profiles!properties_agent_id_fkey`.

### Déjà en place (`02_auth_and_security.sql`)

- Trigger `on_auth_user_created` → `handle_new_user()` : crée le profil à l'inscription à partir de
  `raw_user_meta_data` (`full_name`, `role`). **Seuls 'buyer' et 'seller' sont acceptés** ; toute
  autre valeur (dont 'agent') devient 'buyer'. Les agents sont créés par l'agence (seed).
- `current_user_role()` (security definer) : rôle de l'utilisateur connecté, pour les policies.
- Trigger `on_property_created` → `log_initial_status()` : première ligne de `status_history`.
- Triggers `updated_at` sur `properties`, `offers`, `rental_applications`.
- Rattrapage : crée un profil pour les comptes créés avant le script.
- **RLS activée sur les 9 tables.** Policies existantes (rôle `authenticated` uniquement) :
  - `profiles` : SELECT pour tous les utilisateurs connectés.
  - `properties` : SELECT si statut active/under_offer, OU seller du bien, OU agent du bien ;
    INSERT par un seller, pour lui-même, en 'draft' uniquement ;
    UPDATE par le seller ou l'agent du bien ; DELETE par le seller si draft/active.
  - `property_images` : SELECT si le bien est visible ; INSERT/DELETE par seller/agent du bien.
  - `status_history` : SELECT par seller/agent du bien ; aucune écriture directe.
  - ⚠️ **Aucune policy encore** sur `favourites`, `enquiries`, `offers`, `rental_applications`,
    `viewings` : tant qu'elles n'existent pas, l'appli ne peut ni lire ni écrire ces tables
    (les requêtes renvoient une liste vide ou une erreur RLS). Les ajouter avec la fonctionnalité.

### À créer (prévu)

- **`change_status(p_property_id bigint, p_new_status text)`** (fonction SQL, `security definer`,
  appelée avec `supabase.rpc('change_status', {...})`) : vérifie que l'appelant est le seller ou
  l'agent du bien, vérifie la transition (table ci-dessous), met à jour le statut et écrit dans
  `status_history`. Active → Under Offer **interdit** ici (seulement via l'acceptation).
  Ensuite, empêcher la modification directe de `status` par un UPDATE classique
  (par ex. trigger qui refuse un changement de statut hors de la fonction).
- **`accept_offer(p_offer_id)`** et **`accept_application(p_application_id)`** : en **une seule
  transaction** (R2) : cette offre → accepted, les autres pending du bien → rejected, bien → under_offer,
  ligne dans `status_history`. Vérifier : appelant = seller/agent du bien, bien en 'active',
  bon `listing_type`.
- Verrouillage des champs après Under Offer (R4) : à vérifier **aussi côté base** (trigger), pas
  seulement en grisant les champs dans l'écran.
- Statistiques agent : requêtes SQL (`count`, `avg`, `group by`) via une fonction RPC ou une vue.

### Comptes de test (mot de passe choisi par Stan)

| Email | Rôle | Remarque |
|---|---|---|
| alice.agent@cityestate.test | agent | Alice Martin |
| ben.agent@cityestate.test | agent | Ben Carter |
| sam.seller@cityestate.test | seller | Sam Taylor — 4 biens dont 1 draft |
| sophie.seller@cityestate.test | seller | Sophie Laurent — 4 biens dont 1 sold |
| tom.buyer@cityestate.test | buyer | Tom Wilson — voit 6 biens publiés |

---

## 7. Règles métier (à respecter partout)

### Transitions de statut autorisées (tout le reste est interdit)

| De → Vers | Qui | Condition |
|---|---|---|
| draft → active | seller, agent | champs obligatoires remplis |
| active → draft | seller, agent | aucune offre / candidature pending |
| active → under_offer | **automatique** | uniquement quand une offre / candidature est acceptée |
| under_offer → active | seller, agent | la transaction échoue |
| under_offer → sold | seller, agent | seulement si `listing_type = 'sale'` |
| under_offer → rented | seller, agent | seulement si `listing_type = 'rent'` |
| sold, rented | — | **états finaux** (Sold → Active interdit par le sujet) |

Chaque changement est enregistré dans `status_history`.

### Règles R1 à R8

- **R1** Au plus **une** offre / candidature acceptée par bien.
- **R2** Accepter = **transaction unique** : celle-ci accepted, les autres pending → rejected,
  bien → under_offer, ligne d'historique.
- **R3** Offre seulement sur un bien **sale + active** ; candidature seulement sur **rent + active**.
- **R4** Après under_offer (et sold / rented) : **title, price, listing_type, property_type, location
  verrouillés** ; description et images restent modifiables.
- **R5** Un buyer a **une seule offre pending** par bien.
- **R6** Prix > 0, montant d'offre > 0, date d'emménagement ≥ aujourd'hui.
- **R7** Un bien n'est en favori qu'une fois par buyer.
- **R8** Statuts d'une offre / candidature : pending, accepted, rejected, withdrawn
  (le buyer peut retirer — withdrawn — une demande pending).

### Décisions de conception

1. Chaque bien a **un agent**, choisi par le seller à la création (liste des profils agent).
2. Les comptes **agent** ne s'inscrivent pas : créés par l'agence (seed).
3. Le **seller publie** lui-même (draft → active) ; l'agent **modère** (publier / dépublier, modifier).
4. Statistique « prix moyen » calculée **séparément pour la vente et la location**
   (moyenne d'un prix de vente et d'un loyer mensuel = sans sens).
5. Le buyer ne voit que les biens **active** et **under_offer**.

---

## 8. Fonctionnalités (IDs utilisés dans Trello) et avancement

Légende : ✅ fait · 🟡 commencé · ⬜ à faire — (Sx) = sprint prévu

**Commun** : C1 inscription buyer/seller ✅ · C2 connexion + écrans selon le rôle ✅ · C3 déconnexion ✅

**Buyer**
- B1 liste des annonces publiées ✅ · B2 détail d'une annonce ✅
- B3 filtres prix min/max, localisation, type de bien, vente/location ⬜ (S3)
- B4 favoris : ajouter / retirer / lister ⬜ (S4)
- B5 envoyer une question + voir la réponse ⬜ (S4)
- B6 faire une offre (vente) ⬜ (S4) · B7 candidature de location (date + notes) ⬜ (S4)
- B8 suivre ses offres / candidatures, retirer une demande pending ⬜ (S4)
- B9 ★ demander une visite ⬜ (bonus)

**Seller**
- S4 voir ses annonces ✅
- S1 créer une annonce (draft) + choisir l'agent ⬜ (S3)
- S2 modifier ⬜ (S3) · S3 supprimer (draft/active seulement) ⬜ (S3)
- S5 publier draft → active ⬜ (S3)
- S6 offres reçues : accepter (transaction R2) / refuser ⬜ (S4)
- S7 candidatures reçues : accepter / refuser ⬜ (S4)
- S8 finaliser under_offer → sold / rented (ou retour active) ⬜ (S4)

**Agent**
- A1 biens assignés 🟡 (liste faite ; reste : nom du seller sur chaque carte + écran de gestion) (S3)
- A2 modifier un bien assigné (mêmes verrous R4) ⬜ (S4)
- A3 modérer : publier / dépublier ⬜ (S5)
- A4 répondre aux questions ⬜ (S5)
- A5 changer le statut (transitions valides uniquement) ⬜ (S3)
- A6 accepter / refuser offres et candidatures ⬜ (S5)
- A7 voir l'historique des statuts ⬜ (S3)
- A8 statistiques : annonces actives par seller, prix moyen vente / location, offres par bien ⬜ (S5)
- A9 ★ gérer les visites ⬜ (bonus)

### Écrans prévus (component diagram) — à créer avec ces noms

| Rôle | Écran | Type | Contenu |
|---|---|---|---|
| Buyer | PropertyListScreen ✅ | Tab | + FilterBar (S3) |
| Buyer | PropertyDetailsScreen ✅ | Stack | + bouton favori, EnquiryModal, bouton offre / candidature |
| Buyer | OfferFormScreen | Stack (sale) | amount |
| Buyer | RentalApplicationScreen | Stack (rent) | moveInDate, notes |
| Buyer | FavouritesScreen | Tab | liste de PropertyCard |
| Buyer | MyActivityScreen | Tab | OfferItem, ApplicationItem, EnquiryItem |
| Seller | MyPropertiesScreen ✅ | Tab | + bouton « Add property » |
| Seller | PropertyFormScreen | Stack | création / modification, AgentPicker, ImagePickerField, StatusActions (Publish), champs verrouillés (R4) |
| Seller | PropertyOffersScreen | Stack | OfferItem, ApplicationItem, StatusActions |
| Agent | AssignedPropertiesScreen ✅ | Tab | |
| Agent | ManagePropertyScreen | Stack | StatusBadge, StatusActions, StatusHistoryList ; ouvre PropertyFormScreen et PropertyOffersScreen (réutilisés du seller) |
| Agent | EnquiriesInboxScreen | Tab | EnquiryItem + réponse |
| Agent | StatisticsScreen | Tab | StatCard |
| Tous | AccountScreen ✅ | Tab | |

### Composants prévus (props)

FilterBar `{ filters, onChange }` · OfferItem `{ offer, onAccept, onReject, onWithdraw }` ·
ApplicationItem `{ application, onAccept, onReject, onWithdraw }` · EnquiryItem `{ enquiry, onReply }` ·
EnquiryModal `{ visible, onSend, onClose }` · StatusActions `{ status, listingType, onChangeStatus }`
(n'affiche que les transitions autorisées) · StatusHistoryList `{ history }` · StatCard `{ label, value }` ·
DateField `{ value, onChange, minimumDate }` · AgentPicker `{ agents, value, onChange }` ·
ImagePickerField `{ images, onChange }` · ViewingForm `{ property, onSubmit }` (bonus).

---

## 9. Équipe, Git et Trello

- **Répartition** : **Stan** = données et logique (base de données, services, transitions de statut,
  offres / transactions, statistiques). **Ema** = écrans et parcours (formulaires, navigation,
  favoris, questions, style). Tests en fin de sprint à deux.
- **Git** : `git pull` avant de commencer ; petits commits en anglais (`Add property filters`) ;
  push en fin de séance ; ne pas travailler à deux sur le même fichier en même temps.
  Ne jamais committer `.env` ni `node_modules` (déjà dans `.gitignore`).
- **Trello** (tableau « City Estate – App Dev Project ») : colonnes Backlog → This Week → In Progress
  → To Review → Done ; cartes nommées `[S3] … — Ema/Stan` avec une « Definition of done ».
  Après une fonctionnalité, rappeler à Stan de déplacer la carte correspondante.

---

## 10. Problèmes connus et solutions

| Symptôme | Cause / solution |
|---|---|
| « Missing Supabase keys » | `.env` absent, mal nommé ou mauvais préfixe (`EXPO_PUBLIC_`) → corriger puis `npx expo start -c` |
| Liste vide alors qu'il y a des données | Policy RLS manquante sur la table → ajouter la policy (nouveau script SQL) |
| « Profile not found » | Compte sans ligne `profiles` → partie 6 de `02_auth_and_security.sql` |
| « Email not confirmed » | Désactiver « Confirm email » dans Supabase > Authentication |
| « l'exécution de scripts est désactivée » (PowerShell) | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| « incompatible with this version of Expo Go » | Mettre à jour Expo Go |
| QR code qui ne marche pas | `npx expo start --tunnel` |
| Projet Supabase inaccessible | Plan gratuit : pause après 1 semaine d'inactivité → « Restore » dans le tableau de bord |
