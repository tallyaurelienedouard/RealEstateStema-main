# Guide d'installation et de travail — City Estate (semaine 2)

## A. Supabase — UNE SEULE FOIS (Stan, le propriétaire du projet Supabase)

1. **SQL Editor > New query**, lancer les scripts du dossier `database/`, dans l'ordre :
   - `01_schema.sql` — **à sauter si les 9 tables existent déjà** (Table Editor).
   - `02_auth_and_security.sql`
2. **Authentication > Sign In / Providers > Email** : désactiver **Confirm email**, puis Save.
   (Les comptes de test ont de fausses adresses : sans ça, impossible de se connecter.)
3. **Authentication > Users > Add user > Create new user**, cocher **Auto Confirm User**,
   même mot de passe pour les 5 (par ex. `CityEstate2026!`) :
   `alice.agent@cityestate.test`, `ben.agent@cityestate.test`, `sam.seller@cityestate.test`,
   `sophie.seller@cityestate.test`, `tom.buyer@cityestate.test`
4. **SQL Editor** : lancer `03_seed_data.sql`. Résultat attendu : `8 | 16 | 5`.
5. Bouton **Connect** en haut du tableau de bord (ou **Project Settings > API Keys**) :
   copier la **Project URL** et la **Publishable key** (`sb_publishable_…`).
   ⚠️ Jamais la clé **secret** / **service_role** dans l'appli.

## B. GitHub — UNE SEULE FOIS (Stan)

1. Cloner le dépôt commun : `git clone <url-du-dépôt>`
2. Copier **tout le contenu** de ce dossier dans le dépôt, y compris les fichiers cachés
   `.gitignore` et `.env.example` (Mac : Cmd + Maj + . pour les afficher).
3. `git add .` → `git commit -m "Week 2: login, register, property screens, Supabase connection"` → `git push`
4. Vérifier sur github.com que `node_modules` et `.env` **n'y sont pas** (bloqués par `.gitignore`).

Le lien GitHub ↔ Supabase n'est pas nécessaire pour l'appli : elle se connecte grâce aux clés du `.env`.

## C. Chaque ordinateur — UNE SEULE FOIS (Stan ET Ema)

1. Installer **Node.js LTS** (nodejs.org) et **VSCode**.
2. Sur le téléphone : installer / **mettre à jour Expo Go** (le projet utilise le SDK 58).
3. `git clone <url-du-dépôt>` puis, dans le dossier : `npm install`
4. Copier `.env.example`, renommer la copie en `.env`, coller l'URL et la publishable key.
5. `npx expo start -c` → scanner le QR code avec Expo Go (iPhone : appareil photo).
   Ordinateur et téléphone sur le **même Wi-Fi** ; sinon `npx expo start --tunnel`.

## D. À CHAQUE SÉANCE DE TRAVAIL

1. Trello : prendre sa carte, la passer dans **In Progress**.
2. `git pull` (récupérer le travail de l'autre). Si `package.json` a changé : `npm install`.
3. `npx expo start` → coder dans VSCode → tester sur le téléphone (rechargement automatique).
4. `npm run lint` (vérifie le code).
5. `git add .` → `git commit -m "message clair"` → `git push`.
6. Trello : carte dans **To Review** ; l'autre teste puis la passe dans **Done**.

Règles d'or : toujours `git pull` avant de commencer ; ne pas modifier le même fichier
en même temps ; nouvelles dépendances avec `npx expo install <paquet>` (pas `npm install <paquet>`).

## E. Problèmes fréquents

| Message / symptôme | Cause | Solution |
|---|---|---|
| « Missing Supabase keys » | Pas de `.env` | Étape C4, puis `npx expo start -c` |
| « Wrong email or password » | Mauvais identifiants | Vérifier dans Authentication > Users |
| « Please confirm your email » | Confirm email activé | Étape A2 |
| Listes vides | Script 02 ou 03 non lancé | Étapes A1 et A4 |
| « Profile not found » | Compte sans profil | Relancer seulement la partie 6 de `02_auth_and_security.sql` |
| « Project is incompatible with this version of Expo Go » | Expo Go trop ancien | Mettre à jour Expo Go |
| QR code qui ne marche pas | Réseaux différents | `npx expo start --tunnel` |
| Projet Supabase en pause | 1 semaine sans activité (plan gratuit) | Restore dans le tableau de bord |
