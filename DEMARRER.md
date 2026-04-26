# 🚀 Tout démarrer — Guide pas-à-pas (sans coder)

> Tu vas mettre TrocLivres en ligne en **30 minutes**. Tout est gratuit pour le pilote.
> Suis les étapes dans l'ordre. Si une étape échoue, ne saute pas à la suivante.

---

## ✅ Ce qui est déjà fait

- Le code de l'application est prêt et testé : `C:\Users\PC\troc-livres\`
- Les dépendances sont installées (`node_modules/`)
- Le build de production a été validé
- Les icônes PWA sont générées
- Le commit git initial est fait

## 📋 Ce qu'il te reste à faire

1. Créer un compte **Supabase** + configurer la base de données (10 min)
2. Créer un compte **GitHub** + pousser ton code (5 min)
3. Créer un compte **Vercel** + déployer (5 min)
4. Relier les 3 services + tester (10 min)

---

# ÉTAPE 1 — Configurer Supabase (la base de données)

## 1.1 — Créer le projet

1. Va sur **https://supabase.com** → clique **"Start your project"**
2. Connecte-toi avec **GitHub** (ou email + mot de passe)
3. Clique **"New project"** :
   - **Organization** : laisse celle par défaut
   - **Project Name** : `troclivres-pilote`
   - **Database Password** : clique **"Generate a password"** puis **copie-le et colle-le quelque part en sécurité** (tu en auras besoin plus tard, en cas de souci uniquement)
   - **Region** : choisis **`West EU (Paris)`** (meilleure latence depuis le Bénin)
   - **Pricing Plan** : **Free**
4. Clique **"Create new project"** et attends ~2 min que ça se prépare.

## 1.2 — Charger la base de données

> Tu vas exécuter **3 fichiers SQL dans l'ordre**. C'est juste du copier-coller.

1. Dans Supabase, sidebar gauche → **SQL Editor** → **"+ New query"**
2. **Migration 1 — Schéma**
   - Ouvre sur ton ordinateur le fichier : `C:\Users\PC\troc-livres\supabase\migrations\001_schema.sql`
   - Copie tout le contenu (Ctrl+A puis Ctrl+C)
   - Colle dans l'éditeur SQL de Supabase
   - Clique **"Run"** (en bas à droite)
   - Tu dois voir : `Success. No rows returned`
3. **Migration 2 — Fonctions** : refais la même chose avec `002_functions.sql`
4. **Migration 3 — Sécurité (RLS)** : refais avec `003_rls.sql`
5. **(Optionnel) — Données de démo** : refais avec `supabase/seed.sql` pour avoir 15 annonces pré-remplies pendant que tu testes

## 1.3 — Vérifier

- Sidebar → **Database > Tables** : tu dois voir `profiles`, `listings`, `listing_photos`, `favorites`, `reviews`, `reports`.
- Sidebar → **Storage** : tu dois voir un bucket **`book-photos`** (public).

## 1.4 — Personnaliser l'email de connexion

1. Sidebar → **Authentication > Email Templates** → **Magic Link**
2. Remplace par :
   ```
   Sujet : Connexion à TrocLivres

   Bonjour,

   Clique ici pour te connecter à TrocLivres :
   {{ .ConfirmationURL }}

   Ce lien expire dans 1 heure.
   ```
3. Clique **"Save"**

## 1.5 — Récupérer tes clés (TRÈS IMPORTANT)

1. Sidebar → **Project Settings** (⚙ en bas) → **API**
2. **Note ces 2 valeurs**, tu en auras besoin à l'étape 3 :
   - **Project URL** : `https://xxxxx.supabase.co`
   - **anon public** (clé) : `eyJhbGciOiJIUzI1...` (très long)

> ⚠ **Ne partage JAMAIS** la clé `service_role` (juste en dessous). Elle contourne toutes les sécurités.

---

# ÉTAPE 2 — Pousser ton code sur GitHub

## 2.1 — Créer un compte GitHub (si tu n'en as pas)

Va sur **https://github.com** → **"Sign up"** → suis les étapes.

## 2.2 — Créer un dépôt vide

1. En haut à droite : clique le **"+"** → **"New repository"**
2. **Repository name** : `troc-livres`
3. **Description** : *Plateforme solidaire de livres scolaires*
4. Choisis **Public** (ou Private si tu préfères)
5. ⚠ **NE COCHE RIEN** dans "Initialize this repository" (pas de README, pas de .gitignore, pas de license)
6. Clique **"Create repository"**

## 2.3 — Pousser ton code

GitHub t'affiche une page avec des commandes. **Ignore-les**, suis plutôt celles-ci.

Ouvre **Git Bash** ou un terminal :
```bash
cd C:/Users/PC/troc-livres
git remote add origin https://github.com/TON-NOM-UTILISATEUR/troc-livres.git
git branch -M main
git push -u origin main
```

> Remplace `TON-NOM-UTILISATEUR` par ton vrai nom GitHub.

À la première poussée, GitHub peut te demander de te connecter (par navigateur). Suis l'invite.

---

# ÉTAPE 3 — Déployer sur Vercel

## 3.1 — Créer un compte Vercel

1. Va sur **https://vercel.com**
2. Clique **"Start Deploying"** → **"Continue with GitHub"**
3. Autorise Vercel à accéder à tes dépôts.

## 3.2 — Importer le projet

1. Sur le dashboard Vercel : **"Add New..."** → **"Project"**
2. Trouve `troc-livres` dans la liste → clique **"Import"**
3. Vercel détecte automatiquement Next.js. Tu n'as **rien** à changer dans "Build & Output Settings".
4. **Section "Environment Variables"** : ajoute **3 variables** (clique "Add" pour chacune)

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | (le Project URL de l'étape 1.5) |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | (la clé `anon public` de l'étape 1.5) |
   | `NEXT_PUBLIC_SITE_URL` | `https://troc-livres.vercel.app` *(provisoire — on l'ajustera ensuite)* |

5. Clique **"Deploy"**.
6. Le build prend ~2 min. Tu verras une 🎉 quand c'est fini.

## 3.3 — Récupérer ton URL

Vercel t'affiche un lien comme `https://troc-livres-xxxxx.vercel.app`. Copie-le.

---

# ÉTAPE 4 — Relier les 3 services

## 4.1 — Mettre à jour Vercel

1. Vercel → ton projet → **Settings > Environment Variables**
2. Édite `NEXT_PUBLIC_SITE_URL` : mets la **vraie URL** que Vercel t'a donnée
3. Onglet **Deployments** → clique sur le dernier → **⋮ > Redeploy** → confirme

## 4.2 — Mettre à jour Supabase

1. Supabase → **Authentication > URL Configuration**
2. **Site URL** : mets la même URL Vercel (ex : `https://troc-livres-xxxxx.vercel.app`)
3. **Redirect URLs** → **"Add URL"** → ajoute :
   - `https://troc-livres-xxxxx.vercel.app/**`
   - `http://localhost:3000/**` (utile pour développer en local plus tard)
4. **Save**

---

# ÉTAPE 5 — Tester l'application

Ouvre ton URL Vercel sur **ton téléphone** (Chrome ou Safari) :

- [ ] La page d'accueil s'affiche avec le logo et le bouton "Publier"
- [ ] Si tu as exécuté `seed.sql`, tu vois 15 livres de démo
- [ ] Touche **"S'inscrire"** → crée ton compte avec **ton vrai email + numéro WhatsApp**
- [ ] Tu reçois un email "Connexion à TrocLivres" → clique le lien → tu es connecté
- [ ] Touche **"Publier un livre"** → remplis et publie une vraie annonce avec photo
- [ ] L'annonce apparaît sur la page d'accueil
- [ ] Touche le bouton **WhatsApp** sur une annonce → ça ouvre WhatsApp avec le bon message
- [ ] Sur Chrome mobile : menu (⋮) → **"Installer l'application"** → l'app apparaît sur ton écran d'accueil comme une vraie appli

---

# 🎉 Tu y es !

Ton application est en ligne, sécurisée, mobile-first et prête pour le pilote.

## Prochaines actions recommandées

1. **Acheter un nom de domaine** (~10 €/an) sur [Namecheap](https://namecheap.com) ou [OVH](https://ovh.com) — exemple : `troclivres.bj`
   - Vercel → **Settings > Domains** → ajoute ton domaine, suis les instructions DNS
   - Mets à jour `NEXT_PUBLIC_SITE_URL` et l'URL Supabase
2. **Tester avec 5-10 utilisateurs réels** au Bénin (parents d'élèves, étudiants).
3. **Lire les retours**, ajuster.
4. **Communiquer** sur WhatsApp, écoles, paroisses, marchés.

## Maintenance

- Pour modifier le code : édite les fichiers, puis :
  ```bash
  cd C:/Users/PC/troc-livres
  git add .
  git commit -m "Description du changement"
  git push
  ```
  → Vercel redéploie automatiquement en ~2 min.

- Modération (bannir un utilisateur, supprimer une annonce) : voir [MODERATION.md](./MODERATION.md).

- Coûts : voir tableau dans [DEPLOIEMENT.md](./DEPLOIEMENT.md). Tout reste gratuit jusqu'à plusieurs milliers d'utilisateurs.

---

# 🆘 Si quelque chose ne marche pas

| Problème | Solution |
|---|---|
| `git push` demande user/password sans arrêt | Configure un token : https://github.com/settings/tokens |
| Vercel échoue au build | Vérifie que les 3 variables d'environnement sont bien renseignées |
| L'email magic link n'arrive pas | Regarde dans tes **spams**. Vérifie aussi Supabase → Auth → Logs |
| L'email arrive mais "Site URL not allowed" | Refais l'étape 4.2 — l'URL Supabase doit matcher exactement Vercel |
| L'app n'a pas l'icône en couleur sur l'écran d'accueil | Ferme l'onglet, désinstalle, rouvre, réinstalle (le navigateur cache le manifest) |
| `npm run dev` en local affiche une erreur Supabase | Tu dois créer un fichier `.env.local` à la racine avec les 3 variables (regarde `.env.local.example`) |

Pour toute autre question : ouvre une issue sur GitHub ou redemande-moi.

Bon pilote ! 🇧🇯📚
