-- =====================================================================
-- TrocLivres — Fonctions et triggers
-- =====================================================================

-- ---------------------------------------------------------------------
-- Création automatique du profil après inscription
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, whatsapp_number, city)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', 'Utilisateur'),
    coalesce(new.raw_user_meta_data->>'whatsapp_number', '+22900000000'),
    coalesce(new.raw_user_meta_data->>'city', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- updated_at automatique
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists profiles_touch on profiles;
create trigger profiles_touch before update on profiles
  for each row execute function touch_updated_at();

drop trigger if exists listings_touch on listings;
create trigger listings_touch before update on listings
  for each row execute function touch_updated_at();

-- ---------------------------------------------------------------------
-- Recalcul de la réputation après nouvel avis
-- ---------------------------------------------------------------------
create or replace function public.recalc_reputation()
returns trigger language plpgsql as $$
begin
  update profiles
  set
    reputation_avg = coalesce((
      select round(avg(rating)::numeric, 2) from reviews where reviewee_id = new.reviewee_id
    ), 0),
    reputation_count = (
      select count(*) from reviews where reviewee_id = new.reviewee_id
    )
  where id = new.reviewee_id;
  return new;
end;
$$;

drop trigger if exists reviews_recalc on reviews;
create trigger reviews_recalc after insert or update or delete on reviews
  for each row execute function recalc_reputation();

-- ---------------------------------------------------------------------
-- Auto-masquage après 3 signalements distincts
-- ---------------------------------------------------------------------
create or replace function public.handle_report()
returns trigger language plpgsql as $$
declare cnt int;
begin
  select count(distinct reporter_id) into cnt from reports where listing_id = new.listing_id;
  update listings
  set flag_count = cnt,
      flagged = (cnt >= 1),
      status = case when cnt >= 3 then 'masque'::listing_status else status end
  where id = new.listing_id;
  return new;
end;
$$;

drop trigger if exists reports_handle on reports;
create trigger reports_handle after insert on reports
  for each row execute function handle_report();

-- ---------------------------------------------------------------------
-- Recherche de proximité — renvoie des annonces actives triées par distance
-- ---------------------------------------------------------------------
create or replace function public.nearby_listings(
  p_lat double precision,
  p_lng double precision,
  p_radius_km double precision default 50,
  p_type listing_type default null,
  p_category book_category default null,
  p_level text default null,
  p_query text default null,
  p_limit int default 30,
  p_offset int default 0
)
returns table (
  id uuid,
  title text,
  author text,
  category book_category,
  subject text,
  level text,
  type listing_type,
  condition book_condition,
  price_xof int,
  city text,
  distance_km double precision,
  created_at timestamptz,
  user_id uuid,
  display_name text,
  reputation_avg numeric,
  cover_photo text
)
language sql stable as $$
  select
    l.id, l.title, l.author, l.category, l.subject, l.level,
    l.type, l.condition, l.price_xof, l.city,
    case
      when l.location is not null then
        st_distance(l.location, st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography) / 1000.0
      else null
    end as distance_km,
    l.created_at,
    p.id as user_id,
    p.display_name,
    p.reputation_avg,
    (select storage_path from listing_photos where listing_id = l.id order by position asc limit 1) as cover_photo
  from listings l
  join profiles p on p.id = l.user_id
  where l.status = 'actif'
    and not p.is_banned
    and (p_type is null or l.type = p_type)
    and (p_category is null or l.category = p_category)
    and (p_level is null or l.level = p_level)
    and (
      p_query is null or
      l.title ilike '%'||p_query||'%' or
      l.subject ilike '%'||p_query||'%' or
      l.author ilike '%'||p_query||'%'
    )
    and (
      l.location is null
      or st_dwithin(
        l.location,
        st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography,
        p_radius_km * 1000
      )
    )
  order by distance_km asc nulls last, l.created_at desc
  limit p_limit offset p_offset;
$$;

-- ---------------------------------------------------------------------
-- Définir la position d'une annonce (le client JS ne peut pas écrire un geography directement)
-- ---------------------------------------------------------------------
create or replace function public.set_listing_location(
  p_listing uuid,
  p_lat double precision,
  p_lng double precision
)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from listings where id = p_listing and user_id = auth.uid()) then
    raise exception 'forbidden';
  end if;
  update listings
  set location = st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography
  where id = p_listing;
end;
$$;

-- Idem pour le profil (position par défaut)
create or replace function public.set_profile_location(
  p_lat double precision,
  p_lng double precision
)
returns void
language plpgsql security definer set search_path = public as $$
begin
  update profiles
  set default_location = st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography
  where id = auth.uid();
end;
$$;

-- ---------------------------------------------------------------------
-- Incrémenter compteurs (vues, contacts WhatsApp)
-- ---------------------------------------------------------------------
create or replace function public.increment_view(p_listing uuid)
returns void language sql security definer as $$
  update listings set views = views + 1 where id = p_listing;
$$;

create or replace function public.increment_contact(p_listing uuid)
returns void language sql security definer as $$
  update listings set contact_count = contact_count + 1 where id = p_listing;
$$;
