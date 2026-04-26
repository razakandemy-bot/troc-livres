# 📚 TrocLivres

> Plateforme solidaire de **don, troc et vente à coût réduit** de livres scolaires et académiques.
> Lancée en phase pilote au **Bénin**, conçue pour l'Afrique francophone.

## 🎯 Objectifs

- **Égalité d'accès** à la connaissance pour tous les élèves et étudiants.
- Lutter contre le **gaspillage** des ressources didactiques.
- Tisser une **chaîne de solidarité** entre parents, élèves et étudiants.
- **Échanges de proximité** facilités par WhatsApp.

## 🛠 Stack technique

| Couche | Technologie | Pourquoi |
|---|---|---|
| Frontend | **Next.js 15 (App Router)** + React 19 | SSR rapide, faible bundle JS, bon SEO |
| Style | **Tailwind CSS** | Léger, mobile-first |
| PWA | Service Worker + Manifest | Installable, fonctionne offline |
| Backend | **Supabase** (Postgres + Auth + Storage) | Gratuit jusqu'à un trafic conséquent, RLS robuste |
| Géo | **PostGIS** (extension Postgres) | Recherche par proximité |
| Hébergement | **Vercel** (gratuit pour le pilote) | CI/CD natif, edge global |
| Contact | Lien `wa.me` (deep link WhatsApp) | Pas d'API payante au pilote |

## 📂 Structure

```
troc-livres/
├── app/                      # Pages Next.js (App Router)
│   ├── (auth)/               # Connexion, inscription
│   ├── livre/[id]/           # Fiche d'un livre
│   ├── publier/              # Publication d'annonce (auth requis)
│   ├── recherche/            # Recherche + filtres
│   ├── profil/               # Profil utilisateur
│   ├── mes-annonces/         # Gestion annonces
│   ├── favoris/              # Favoris
│   ├── auth/callback/        # OAuth callback (magic link)
│   ├── manifest.ts           # Manifest PWA
│   └── layout.tsx
├── components/               # Composants React partagés
├── lib/
│   ├── supabase/             # Clients Supabase (browser/server/middleware)
│   ├── types.ts
│   ├── constants.ts          # Niveaux scolaires Bénin, villes, etc.
│   └── utils.ts              # WhatsApp, format prix FCFA, géoloc...
├── supabase/migrations/      # SQL : schéma, fonctions, RLS
├── public/
│   ├── sw.js                 # Service worker offline
│   └── icons/                # Icônes PWA
├── middleware.ts             # Auth + protection des routes
├── next.config.ts
└── tailwind.config.ts
```

## 🚀 Démarrage rapide

> **Pré-requis** : Node.js ≥ 18.18 et un compte Supabase (gratuit).

### 1. Installer Node.js (si pas déjà fait)

Télécharge depuis [nodejs.org](https://nodejs.org/fr/download/) (version LTS recommandée).

Vérifie :
```bash
node --version  # >= 18.18
npm --version
```

### 2. Cloner et installer

```bash
cd troc-livres
npm install
```

### 3. Configurer Supabase

Voir le guide détaillé : [DEPLOIEMENT.md](./DEPLOIEMENT.md).

Créer un projet sur [supabase.com](https://supabase.com), puis exécuter les 3 migrations
dans **SQL Editor** dans l'ordre :

1. `supabase/migrations/001_schema.sql`
2. `supabase/migrations/002_functions.sql`
3. `supabase/migrations/003_rls.sql`

### 4. Variables d'environnement

Copie `.env.local.example` vers `.env.local` et renseigne :

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJI...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

(Récupère URL et anon key dans **Project Settings > API** sur Supabase.)

### 5. Lancer en dev

```bash
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

## 📦 Déploiement production

Voir [DEPLOIEMENT.md](./DEPLOIEMENT.md) — déploiement Vercel + Supabase, en ~15 min.

## 🌍 Adaptations au contexte africain

### Réseau & data
- **Photos compressées côté client** (≤ 500 Ko, format WebP) avant upload.
- **Service worker** : cache des pages visitées + photos pour usage hors-ligne.
- **Bundles JS minimes** : la majorité du rendu est en Server Components.

### Appareils
- Conçu **mobile-first**, testé pour des écrans 360×640 (Android entrée de gamme).
- Touch targets ≥ 44 px pour la précision tactile.
- `<meta viewport>` + `safe-area-inset` pour les écrans à encoche.

### Habitudes locales
- **WhatsApp** comme canal de contact principal (deep link `wa.me`).
- Numéros de téléphone normalisés au format Bénin (+229) par défaut.
- Liste des **niveaux scolaires** alignée sur le système éducatif béninois.
- Liste des **villes** béninoises pour auto-complétion.
- Prix en **FCFA (XOF)** affichés avec séparateurs français.

### Sécurité & confiance
- **RLS** strict : un utilisateur ne peut éditer que ses propres données.
- **Magic link** par email (pas de mot de passe à retenir/perdre).
- **Système de signalement** + auto-masquage après 3 signalements distincts.
- **Notes & avis** pour bâtir la réputation des contributeurs.
- **Position approximative** stockée — jamais l'adresse exacte.
- Headers de sécurité : `X-Frame-Options`, `Permissions-Policy`, etc.

## 🛡️ Modération

- Tout signalement crée un événement dans la table `reports`.
- À 3 signalements distincts, l'annonce passe en `status='masque'` (invisible).
- Voir `MODERATION.md` pour les procédures admin.

## 📜 Licence

À définir avec les porteurs du projet (suggestion : MIT pour le code, CC-BY-SA pour le contenu).

## 🤝 Contribuer

C'est un projet à but social. Toute contribution (code, tests sur le terrain, retours UX béninois) est bienvenue.
