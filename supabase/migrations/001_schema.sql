-- =====================================================================
-- TrocLivres — Schéma initial
-- Pré-requis : extensions postgis (proximité géo) et pg_trgm (recherche)
-- =====================================================================

create extension if not exists postgis;
create extension if not exists pg_trgm;
create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------
-- Types énumérés
-- ---------------------------------------------------------------------
do $$ begin
  create type listing_type as enum ('don', 'troc', 'vente');
exception when duplicate_object then null; end $$;

do $$ begin
  create type book_condition as enum ('neuf', 'tres_bon', 'bon', 'usage');
exception when duplicate_object then null; end $$;

do $$ begin
  create type listing_status as enum ('actif', 'reserve', 'cloture', 'masque');
exception when duplicate_object then null; end $$;

do $$ begin
  create type book_category as enum (
    'manuel_scolaire',     -- primaire, collège, lycée
    'parascolaire',        -- annales, exos corrigés, BEPC/BAC
    'universitaire',       -- licence, master, BTS, IUT
    'professionnel',       -- formations pro, langues
    'jeunesse',            -- albums, romans jeunesse
    'litterature',         -- romans, essais
    'autre'
  );
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- Profils (étend auth.users)
-- ---------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 60),
  -- Numéro WhatsApp au format international E.164 (ex: +22997123456)
  whatsapp_number text not null check (whatsapp_number ~ '^\+[1-9][0-9]{7,14}$'),
  avatar_url text,
  city text,
  -- Localisation par défaut (centre du quartier, pas l'adresse exacte)
  default_location geography(Point, 4326),
  bio text check (char_length(bio) <= 280),
  reputation_avg numeric(3,2) not null default 0,
  reputation_count integer not null default 0,
  is_banned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Annonces
-- ---------------------------------------------------------------------
create table if not exists listings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120),
  author text check (char_length(author) <= 120),
  category book_category not null default 'manuel_scolaire',
  subject text,            -- ex: 'Mathématiques', 'Français', 'Physique'
  level text,              -- ex: 'CM1', '6ème', '2nde', 'Terminale D', 'Licence 1'
  description text check (char_length(description) <= 2000),
  type listing_type not null,
  condition book_condition not null,
  -- Prix en FCFA (XOF). NULL pour 'don' et 'troc'.
  price_xof integer check (price_xof is null or (price_xof >= 0 and price_xof <= 1000000)),
  -- Ce que le posteur souhaite en échange (pour type='troc')
  trade_for text check (char_length(trade_for) <= 300),
  city text not null,
  -- Géoloc approximative (pas d'adresse exacte, on garde le quartier)
  location geography(Point, 4326),
  status listing_status not null default 'actif',
  views integer not null default 0,
  contact_count integer not null default 0,
  -- Modération
  flagged boolean not null default false,
  flag_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Cohérence : un don/troc n'a pas de prix
  constraint price_only_for_sale check (
    (type = 'vente' and price_xof is not null and price_xof >= 0)
    or (type in ('don', 'troc') and price_xof is null)
  )
);

create index if not exists listings_location_idx on listings using gist(location);
create index if not exists listings_status_idx on listings(status) where status = 'actif';
create index if not exists listings_type_idx on listings(type);
create index if not exists listings_category_idx on listings(category);
create index if not exists listings_level_idx on listings(level);
create index if not exists listings_user_idx on listings(user_id);
create index if not exists listings_title_trgm on listings using gin(title gin_trgm_ops);
create index if not exists listings_subject_trgm on listings using gin(subject gin_trgm_ops);

-- ---------------------------------------------------------------------
-- Photos d'annonces (max 4 par annonce, géré côté app)
-- ---------------------------------------------------------------------
create table if not exists listing_photos (
  id uuid primary key default uuid_generate_v4(),
  listing_id uuid not null references listings(id) on delete cascade,
  storage_path text not null,
  position smallint not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists listing_photos_listing_idx on listing_photos(listing_id);

-- ---------------------------------------------------------------------
-- Favoris
-- ---------------------------------------------------------------------
create table if not exists favorites (
  user_id uuid not null references profiles(id) on delete cascade,
  listing_id uuid not null references listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create index if not exists favorites_listing_idx on favorites(listing_id);

-- ---------------------------------------------------------------------
-- Avis / réputation
-- ---------------------------------------------------------------------
create table if not exists reviews (
  id uuid primary key default uuid_generate_v4(),
  reviewer_id uuid not null references profiles(id) on delete cascade,
  reviewee_id uuid not null references profiles(id) on delete cascade,
  listing_id uuid references listings(id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 500),
  created_at timestamptz not null default now(),
  unique(reviewer_id, listing_id),
  check (reviewer_id <> reviewee_id)
);

create index if not exists reviews_reviewee_idx on reviews(reviewee_id);

-- ---------------------------------------------------------------------
-- Signalements
-- ---------------------------------------------------------------------
create table if not exists reports (
  id uuid primary key default uuid_generate_v4(),
  listing_id uuid not null references listings(id) on delete cascade,
  reporter_id uuid references profiles(id) on delete set null,
  reason text not null check (reason in ('arnaque', 'contenu_inapproprie', 'doublon', 'vendu_ailleurs', 'autre')),
  details text check (char_length(details) <= 500),
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists reports_listing_idx on reports(listing_id);
create index if not exists reports_unresolved_idx on reports(resolved) where resolved = false;
