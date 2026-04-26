-- =====================================================================
-- TrocLivres — Données de démo pour la phase pilote (Bénin)
--
-- À exécuter dans Supabase SQL Editor APRÈS les 3 migrations.
--
-- ⚠ Ce script crée 5 utilisateurs fictifs et ~15 annonces réparties
-- entre Cotonou, Porto-Novo, Parakou et Abomey-Calavi, pour montrer
-- l'app vivante avant l'arrivée des vrais utilisateurs.
--
-- Pour purger les données de démo plus tard :
--   delete from auth.users where email like '%@demo.troclivres.local';
-- =====================================================================

-- Désactive temporairement le trigger handle_new_user pour insérer manuellement
do $$ begin
  -- 5 utilisateurs fictifs
  insert into auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data, aud, role)
  values
    ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000000', 'aminata@demo.troclivres.local', crypt('demo123!', gen_salt('bf')), now(), now(), now(), '{"provider":"email"}', '{"display_name":"Aminata K.","whatsapp_number":"+22997112233","city":"Cotonou"}', 'authenticated', 'authenticated'),
    ('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000000', 'jean@demo.troclivres.local',    crypt('demo123!', gen_salt('bf')), now(), now(), now(), '{"provider":"email"}', '{"display_name":"Jean A.",   "whatsapp_number":"+22996223344","city":"Porto-Novo"}',  'authenticated', 'authenticated'),
    ('33333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000000', 'fatou@demo.troclivres.local',   crypt('demo123!', gen_salt('bf')), now(), now(), now(), '{"provider":"email"}', '{"display_name":"Fatou D.",  "whatsapp_number":"+22995334455","city":"Parakou"}',     'authenticated', 'authenticated'),
    ('44444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-000000000000', 'koffi@demo.troclivres.local',   crypt('demo123!', gen_salt('bf')), now(), now(), now(), '{"provider":"email"}', '{"display_name":"Koffi M.",  "whatsapp_number":"+22994445566","city":"Abomey-Calavi"}', 'authenticated', 'authenticated'),
    ('55555555-5555-5555-5555-555555555555', '00000000-0000-0000-0000-000000000000', 'sonia@demo.troclivres.local',   crypt('demo123!', gen_salt('bf')), now(), now(), now(), '{"provider":"email"}', '{"display_name":"Sonia B.",  "whatsapp_number":"+22993556677","city":"Cotonou"}',     'authenticated', 'authenticated')
  on conflict (id) do nothing;
exception when others then
  raise notice 'Création utilisateurs : %', sqlerrm;
end $$;

-- Profils (le trigger les crée auto sauf si désactivé — on s'assure qu'ils existent)
insert into public.profiles (id, display_name, whatsapp_number, city, bio)
values
  ('11111111-1111-1111-1111-111111111111', 'Aminata K.', '+22997112233', 'Cotonou',       'Mère de 3 enfants, je donne chaque année les manuels de mes enfants.'),
  ('22222222-2222-2222-2222-222222222222', 'Jean A.',    '+22996223344', 'Porto-Novo',    'Étudiant en droit, je troque mes anciens manuels pour de nouveaux.'),
  ('33333333-3333-3333-3333-333333333333', 'Fatou D.',   '+22995334455', 'Parakou',       'Enseignante de français au collège.'),
  ('44444444-4444-4444-4444-444444444444', 'Koffi M.',   '+22994445566', 'Abomey-Calavi', 'Étudiant en informatique, je revends à petit prix.'),
  ('55555555-5555-5555-5555-555555555555', 'Sonia B.',   '+22993556677', 'Cotonou',       'Bibliothécaire passionnée.')
on conflict (id) do update
set display_name = excluded.display_name,
    whatsapp_number = excluded.whatsapp_number,
    city = excluded.city,
    bio = excluded.bio;

-- Position approximative des profils (centre de chaque ville)
update profiles set default_location = st_setsrid(st_makepoint(2.4188, 6.3654), 4326)::geography where city = 'Cotonou';
update profiles set default_location = st_setsrid(st_makepoint(2.6225, 6.4969), 4326)::geography where city = 'Porto-Novo';
update profiles set default_location = st_setsrid(st_makepoint(2.6303, 9.3372), 4326)::geography where city = 'Parakou';
update profiles set default_location = st_setsrid(st_makepoint(2.3556, 6.4486), 4326)::geography where city = 'Abomey-Calavi';

-- Annonces de démonstration
insert into listings (user_id, title, author, category, subject, level, description, type, condition, price_xof, trade_for, city, location)
values
  -- DONS
  ('11111111-1111-1111-1111-111111111111', 'Mathématiques 6ème — CIAM', 'CIAM', 'manuel_scolaire', 'Mathématiques', '6ème', 'Manuel utilisé une année par mon fils. Quelques annotations au crayon.', 'don', 'bon', null, null, 'Cotonou', st_setsrid(st_makepoint(2.4188, 6.3654), 4326)::geography),
  ('11111111-1111-1111-1111-111111111111', 'Histoire-Géo CM2 — Hatier', 'Hatier', 'manuel_scolaire', 'Histoire-Géographie', 'CM2', 'En très bon état.', 'don', 'tres_bon', null, null, 'Cotonou', st_setsrid(st_makepoint(2.4250, 6.3700), 4326)::geography),
  ('33333333-3333-3333-3333-333333333333', 'Le Petit Prince — Antoine de Saint-Exupéry', 'Saint-Exupéry', 'litterature', 'Français', null, 'Édition Folio.', 'don', 'bon', null, null, 'Parakou', st_setsrid(st_makepoint(2.6303, 9.3372), 4326)::geography),
  ('55555555-5555-5555-5555-555555555555', 'Bescherelle — La conjugaison', 'Hatier', 'parascolaire', 'Français', null, 'Indispensable. Quelques pages cornées.', 'don', 'bon', null, null, 'Cotonou', st_setsrid(st_makepoint(2.4350, 6.3500), 4326)::geography),

  -- TROCS
  ('22222222-2222-2222-2222-222222222222', 'Code civil 2023 — Dalloz', 'Dalloz', 'universitaire', 'Droit', 'Licence 2', 'Édition à jour.', 'troc', 'tres_bon', null, 'Code de procédure pénale ou Code du travail récent', 'Porto-Novo', st_setsrid(st_makepoint(2.6225, 6.4969), 4326)::geography),
  ('22222222-2222-2222-2222-222222222222', 'Introduction au droit constitutionnel', 'Boucobza', 'universitaire', 'Droit', 'Licence 1', 'Cours complet.', 'troc', 'bon', null, 'Manuel de droit administratif L2 ou L3', 'Porto-Novo', st_setsrid(st_makepoint(2.6280, 6.4900), 4326)::geography),
  ('44444444-4444-4444-4444-444444444444', 'Algorithmique en Python — Liris', 'Liris', 'universitaire', 'Informatique', 'Licence 1', 'Très bon ouvrage d''introduction.', 'troc', 'tres_bon', null, 'Manuel de bases de données ou réseaux', 'Abomey-Calavi', st_setsrid(st_makepoint(2.3556, 6.4486), 4326)::geography),

  -- VENTES
  ('33333333-3333-3333-3333-333333333333', 'Annales BAC C 2022', 'Vuibert', 'parascolaire', 'Mathématiques', 'Terminale C', 'Sujets corrigés des 5 dernières années.', 'vente', 'tres_bon', 2500, null, 'Parakou', st_setsrid(st_makepoint(2.6300, 9.3300), 4326)::geography),
  ('33333333-3333-3333-3333-333333333333', 'Annales BEPC 2023', 'CNDP', 'parascolaire', null, '3ème', 'Toutes matières.', 'vente', 'tres_bon', 1500, null, 'Parakou', st_setsrid(st_makepoint(2.6320, 9.3380), 4326)::geography),
  ('44444444-4444-4444-4444-444444444444', 'Physique-Chimie Terminale D — CIAM', 'CIAM', 'manuel_scolaire', 'Physique-Chimie', 'Terminale D', 'Couverture un peu usée mais intérieur impeccable.', 'vente', 'bon', 3000, null, 'Abomey-Calavi', st_setsrid(st_makepoint(2.3590, 6.4500), 4326)::geography),
  ('44444444-4444-4444-4444-444444444444', 'SVT 1ère D — Bordas', 'Bordas', 'manuel_scolaire', 'SVT', '1ère D', 'Comme neuf.', 'vente', 'tres_bon', 4000, null, 'Abomey-Calavi', st_setsrid(st_makepoint(2.3520, 6.4470), 4326)::geography),
  ('55555555-5555-5555-5555-555555555555', 'English in Mind — Cambridge', 'Cambridge', 'manuel_scolaire', 'Anglais', '4ème', 'Avec CD audio.', 'vente', 'bon', 2000, null, 'Cotonou', st_setsrid(st_makepoint(2.4180, 6.3650), 4326)::geography),

  -- DONS supplémentaires
  ('11111111-1111-1111-1111-111111111111', 'Cahiers d''activités CP', 'Hachette', 'manuel_scolaire', 'Français', 'CP', 'Lot de 3 cahiers neufs (offerts par l''école).', 'don', 'neuf', null, null, 'Cotonou', st_setsrid(st_makepoint(2.4200, 6.3680), 4326)::geography),
  ('55555555-5555-5555-5555-555555555555', 'Atlas Mondial — Larousse', 'Larousse', 'autre', 'Histoire-Géographie', null, 'Un peu daté (2015) mais utile.', 'don', 'bon', null, null, 'Cotonou', st_setsrid(st_makepoint(2.4400, 6.3700), 4326)::geography),
  ('22222222-2222-2222-2222-222222222222', 'Le Bourgeois Gentilhomme — Molière', 'Molière', 'litterature', 'Français', '2nde A', 'Édition scolaire annotée.', 'don', 'bon', null, null, 'Porto-Novo', st_setsrid(st_makepoint(2.6225, 6.4969), 4326)::geography);

select count(*) as nb_annonces_creees from listings;
