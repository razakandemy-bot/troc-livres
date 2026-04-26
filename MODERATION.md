# 🛡️ Modération — TrocLivres

## Mécanismes automatiques

- À **3 signalements distincts**, une annonce passe en `status='masque'` (invisible).
- Le posteur reste propriétaire et peut la corriger/réactiver après vérification.
- Compteur de signalements visible sur chaque annonce (`flag_count`).

## Politique de contenu

### Acceptable
- Manuels scolaires et académiques (cible principale).
- Livres de littérature, jeunesse, professionnels (cible secondaire).
- Annonces honnêtes avec photos réelles.

### Interdit
- Vente à but spéculatif (prix > 2× le neuf en librairie locale).
- Faux livres / contrefaçons.
- Contenu violent, haineux, pornographique.
- Annonces multiples du même livre par la même personne.
- Demandes de paiement avant rencontre physique.

## Procédures admin (SQL)

### Lister les annonces à examiner
```sql
select
  l.id, l.title, l.user_id, l.flag_count, l.status,
  array_agg(distinct r.reason) as raisons
from listings l
join reports r on r.listing_id = l.id and not r.resolved
group by l.id
order by l.flag_count desc;
```

### Décision : valider l'annonce
```sql
update reports set resolved = true where listing_id = 'UUID';
update listings set status = 'actif', flagged = false where id = 'UUID';
```

### Décision : retirer l'annonce
```sql
update listings set status = 'masque' where id = 'UUID';
update reports set resolved = true where listing_id = 'UUID';
```

### Bannir un utilisateur récidiviste
```sql
update profiles set is_banned = true where id = 'UUID';
-- Toutes ses annonces deviennent invisibles automatiquement (filtrage RLS)
```

### Débannir
```sql
update profiles set is_banned = false where id = 'UUID';
```

## Bonnes pratiques

1. **Examiner sous 24-48h** les signalements pour garder confiance.
2. **Contacter le posteur** par email avant retrait définitif (sauf cas évidents).
3. **Communiquer** sur les bannissements importants si la communauté demande de la transparence.
4. **Tenir un journal** des décisions de modération (peut être un Google Sheet partagé entre modérateurs).

## Évolutions futures

- Rôle `moderator` dans Supabase + interface dédiée.
- Notifications email aux modérateurs sur nouveau signalement.
- Système de "score de confiance" basé sur les avis + ancienneté.
