# 🚀 Guide de déploiement — TrocLivres

Déploiement complet en ~15 minutes. Tout est gratuit pour le pilote (~10 000 utilisateurs).

---

## Étape 1 — Créer le projet Supabase

1. Va sur [supabase.com](https://supabase.com) → **Start your project**.
2. Crée un compte (GitHub recommandé).
3. **New project** :
   - Nom : `troclivres-pilote`
   - Mot de passe DB : génère-en un fort, sauvegarde-le dans un coffre-fort
   - Région : **West EU (Paris)** — meilleure latence depuis le Bénin
   - Plan : **Free**
4. Patiente ~2 min que le projet se provisionne.

## Étape 2 — Activer PostGIS et exécuter les migrations

1. Dans la sidebar Supabase → **SQL Editor** → **New query**.
2. Copie-colle dans l'ordre **chacun des 3 fichiers** du dossier `supabase/migrations/` puis clique **Run**.
   - `001_schema.sql` (extensions + tables + index)
   - `002_functions.sql` (fonctions RPC + triggers)
   - `003_rls.sql` (Row Level Security + bucket photos)
3. Vérifie dans **Database > Tables** que les tables `profiles`, `listings`, `listing_photos`, `favorites`, `reviews`, `reports` existent.
4. Vérifie dans **Storage** que le bucket `book-photos` existe et est **public**.

## Étape 3 — Configurer l'authentification email

1. **Authentication > Providers** → désactive tous les providers SAUF **Email**.
2. **Authentication > Email Templates** → personnalise le template "Magic Link" en français :

   ```
   Sujet : Connexion à TrocLivres
   Corps :
   Bonjour,

   Clique ci-dessous pour te connecter à TrocLivres :
   {{ .ConfirmationURL }}

   Ce lien expire dans 1 heure.
   À bientôt sur la plateforme !
   ```

3. **Authentication > URL Configuration** :
   - **Site URL** : `https://VOTRE-DOMAINE.vercel.app` (à mettre à jour après l'étape 4)
   - **Redirect URLs** : ajoute aussi `http://localhost:3000/**` pour le développement.

## Étape 4 — Récupérer les clés

**Project Settings > API**, copie :
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

(Ne diffuse JAMAIS la `service_role` key — elle contourne RLS.)

## Étape 5 — Pousser le code sur GitHub

```bash
cd C:/Users/PC/troc-livres
git init
git add .
git commit -m "Initial commit — TrocLivres MVP"
gh repo create troc-livres --public --source=. --push
```

(Ou via l'interface GitHub si `gh` n'est pas installé.)

## Étape 6 — Déployer sur Vercel

1. Va sur [vercel.com](https://vercel.com) → **Add New > Project**.
2. Importe ton dépôt GitHub `troc-livres`.
3. **Framework preset** : Next.js (auto-détecté).
4. **Environment Variables** : ajoute
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (URL Vercel : `https://troc-livres.vercel.app` après le 1er déploiement, à mettre à jour)
5. **Deploy**. Le build prend ~2 min.

## Étape 7 — Mettre à jour les URLs

1. Récupère l'URL finale de ton app Vercel (ex : `https://troc-livres.vercel.app`).
2. Dans Vercel : édite la variable `NEXT_PUBLIC_SITE_URL` avec cette URL et **redeploy**.
3. Dans Supabase :
   - **Authentication > URL Configuration > Site URL** → mets l'URL Vercel.
   - **Redirect URLs** → ajoute `https://troc-livres.vercel.app/**`.

## Étape 8 — Générer les icônes PWA

Dans `public/icons/`, place 3 fichiers PNG :
- `icon-192.png` (192×192)
- `icon-512.png` (512×512)
- `icon-maskable.png` (512×512, safe zone au centre)

Générateur rapide :
```bash
npx pwa-asset-generator votre-logo.png ./public/icons \
  --background "#fef7ec" --padding "10%"
```

Ou utilise [maskable.app](https://maskable.app/editor) pour le maskable.

Recommit + push, Vercel redeploie automatiquement.

## ✅ Tests post-déploiement

Sur l'URL en production :
- [ ] Page d'accueil charge
- [ ] Inscription : tu reçois un magic link par email
- [ ] Clic sur le lien → tu es connecté + redirigé vers `/profil`
- [ ] Publier un livre fonctionne (avec photo)
- [ ] L'annonce apparaît sur l'accueil + recherche
- [ ] Bouton WhatsApp ouvre wa.me avec message pré-rempli
- [ ] L'app est installable (Chrome → menu → "Installer l'application")
- [ ] Mode hors-ligne : les pages déjà visitées s'affichent

## 🔧 Maintenance — actions admin

### Bannir un utilisateur
```sql
update profiles set is_banned = true where id = 'UUID_USER';
```

### Voir les annonces signalées
```sql
select l.id, l.title, count(distinct r.reporter_id) as nb_signalements
from reports r
join listings l on l.id = r.listing_id
where not r.resolved
group by l.id, l.title
order by nb_signalements desc;
```

### Supprimer une annonce
```sql
delete from listings where id = 'UUID_LISTING';
-- Les photos dans Storage doivent être supprimées séparément (UI Storage)
```

## 💰 Coûts à surveiller

| Service | Plan gratuit | Quand passer payant |
|---|---|---|
| Vercel Hobby | 100 GB bandwidth/mois | Si > 50 000 visites/mois |
| Supabase Free | 500 Mo DB + 1 Go Storage + 50k MAU | Si la DB > 400 Mo ou stockage photos > 800 Mo |

Pour le **pilote Bénin** (objectif 500-2000 utilisateurs sur 6 mois), tout reste largement gratuit.

## 🆘 Troubleshooting

### "Failed to fetch" en local
→ Vérifie que `.env.local` est bien rempli et que tu as redémarré `npm run dev`.

### Le bucket `book-photos` n'existe pas
→ Re-exécute `003_rls.sql` (la création du bucket est dedans).

### Erreur "extension postgis does not exist"
→ Sur Supabase, va dans **Database > Extensions** et active manuellement `postgis`.

### Magic link redirige vers localhost en prod
→ Site URL non mis à jour dans Supabase. Refaire l'étape 7.
