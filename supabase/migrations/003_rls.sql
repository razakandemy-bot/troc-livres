-- =====================================================================
-- TrocLivres — Row Level Security (RLS)
-- =====================================================================

alter table profiles enable row level security;
alter table listings enable row level security;
alter table listing_photos enable row level security;
alter table favorites enable row level security;
alter table reviews enable row level security;
alter table reports enable row level security;

-- ---------------------------------------------------------------------
-- profiles : tout le monde peut lire les profils non bannis,
-- chacun ne peut éditer que le sien.
-- ---------------------------------------------------------------------
drop policy if exists profiles_read on profiles;
create policy profiles_read on profiles
  for select using (not is_banned);

drop policy if exists profiles_insert_self on profiles;
create policy profiles_insert_self on profiles
  for insert with check (auth.uid() = id);

drop policy if exists profiles_update_self on profiles;
create policy profiles_update_self on profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- ---------------------------------------------------------------------
-- listings : lecture publique des annonces actives ;
-- propriétaire voit/édite les siennes (tous statuts).
-- ---------------------------------------------------------------------
drop policy if exists listings_read_public on listings;
create policy listings_read_public on listings
  for select using (status = 'actif' or auth.uid() = user_id);

drop policy if exists listings_insert_own on listings;
create policy listings_insert_own on listings
  for insert with check (auth.uid() = user_id);

drop policy if exists listings_update_own on listings;
create policy listings_update_own on listings
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists listings_delete_own on listings;
create policy listings_delete_own on listings
  for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- listing_photos : lecture publique, écriture par le propriétaire
-- ---------------------------------------------------------------------
drop policy if exists photos_read on listing_photos;
create policy photos_read on listing_photos for select using (true);

drop policy if exists photos_write_owner on listing_photos;
create policy photos_write_owner on listing_photos
  for all
  using (exists (select 1 from listings l where l.id = listing_id and l.user_id = auth.uid()))
  with check (exists (select 1 from listings l where l.id = listing_id and l.user_id = auth.uid()));

-- ---------------------------------------------------------------------
-- favorites : chacun gère les siens
-- ---------------------------------------------------------------------
drop policy if exists fav_select_own on favorites;
create policy fav_select_own on favorites for select using (auth.uid() = user_id);

drop policy if exists fav_write_own on favorites;
create policy fav_write_own on favorites for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- reviews : lecture publique ; écriture par utilisateur authentifié
-- (pas d'auto-évaluation, contrôle par check côté table)
-- ---------------------------------------------------------------------
drop policy if exists reviews_read on reviews;
create policy reviews_read on reviews for select using (true);

drop policy if exists reviews_insert on reviews;
create policy reviews_insert on reviews
  for insert with check (auth.uid() = reviewer_id);

drop policy if exists reviews_update_own on reviews;
create policy reviews_update_own on reviews
  for update using (auth.uid() = reviewer_id) with check (auth.uid() = reviewer_id);

drop policy if exists reviews_delete_own on reviews;
create policy reviews_delete_own on reviews
  for delete using (auth.uid() = reviewer_id);

-- ---------------------------------------------------------------------
-- reports : tout utilisateur authentifié peut signaler ;
-- seul l'auteur du signalement peut le relire.
-- ---------------------------------------------------------------------
drop policy if exists reports_insert on reports;
create policy reports_insert on reports
  for insert with check (auth.uid() = reporter_id);

drop policy if exists reports_read_own on reports;
create policy reports_read_own on reports
  for select using (auth.uid() = reporter_id);

-- ---------------------------------------------------------------------
-- Storage bucket : photos d'annonces (à créer manuellement ou via SQL)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'book-photos',
  'book-photos',
  true,
  3 * 1024 * 1024,  -- 3 Mo max (compression côté client avant upload)
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- Politique storage : upload uniquement par utilisateur authentifié, dans son propre dossier
drop policy if exists "book-photos auth upload" on storage.objects;
create policy "book-photos auth upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'book-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "book-photos auth delete" on storage.objects;
create policy "book-photos auth delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'book-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "book-photos public read" on storage.objects;
create policy "book-photos public read" on storage.objects
  for select using (bucket_id = 'book-photos');
