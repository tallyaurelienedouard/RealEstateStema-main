-- =====================================================================
-- City Estate – Part 3: test data (seed)
--
-- BEFORE running this script, create these 5 accounts in
-- Supabase > Authentication > Users > "Add user" > "Create new user"
-- (tick "Auto Confirm User"), with the password of your choice:
--
--   alice.agent@cityestate.test     -> becomes an AGENT
--   ben.agent@cityestate.test       -> becomes an AGENT
--   sam.seller@cityestate.test      -> becomes a SELLER
--   sophie.seller@cityestate.test   -> becomes a SELLER
--   tom.buyer@cityestate.test       -> stays a BUYER
--
-- Then run this whole file ONCE in Supabase > SQL Editor.
-- =====================================================================


-- 1. Stop with a clear message if an account is missing
do $$
declare
  missing text;
begin
  select string_agg(e, ', ') into missing
  from unnest(array[
    'alice.agent@cityestate.test', 'ben.agent@cityestate.test',
    'sam.seller@cityestate.test', 'sophie.seller@cityestate.test',
    'tom.buyer@cityestate.test'
  ]) as e
  where not exists (select 1 from public.profiles p where p.email = e);

  if missing is not null then
    raise exception 'Create these accounts first (Authentication > Users > Add user): %', missing;
  end if;
end $$;


-- 2. Names and roles of the test accounts
update public.profiles p
set full_name = v.full_name,
    role      = v.role
from (values
  ('alice.agent@cityestate.test',   'Alice Martin',   'agent'),
  ('ben.agent@cityestate.test',     'Ben Carter',     'agent'),
  ('sam.seller@cityestate.test',    'Sam Taylor',     'seller'),
  ('sophie.seller@cityestate.test', 'Sophie Laurent', 'seller'),
  ('tom.buyer@cityestate.test',     'Tom Wilson',     'buyer')
) as v(email, full_name, role)
where p.email = v.email;


-- 3. Eight properties (sale and rent, several types, several statuses)
--    Rent prices are per month.
insert into public.properties
  (seller_id, agent_id, title, description, price, listing_type, property_type, location, status)
select s.id, a.id, v.title, v.description, v.price, v.listing_type, v.property_type, v.location, v.status
from (values
  ('sam.seller@cityestate.test', 'alice.agent@cityestate.test',
   'Bright 2-bed flat in Camden',
   'Second-floor flat with a large living room, two double bedrooms and a balcony. 5 minutes from Camden Town station.',
   625000, 'sale', 'flat', 'Camden, London', 'active'),
  ('sophie.seller@cityestate.test', 'ben.agent@cityestate.test',
   'Victorian family house in Clapham',
   'Four-bedroom Victorian house with original features, a south-facing garden and a modern kitchen.',
   1150000, 'sale', 'house', 'Clapham, London', 'active'),
  ('sam.seller@cityestate.test', 'alice.agent@cityestate.test',
   'Modern studio near King''s Cross',
   'Furnished studio in a recent building with concierge and gym. Ideal for a student or young professional.',
   1650, 'rent', 'studio', 'King''s Cross, London', 'active'),
  ('sophie.seller@cityestate.test', 'alice.agent@cityestate.test',
   'Riverside flat in Greenwich',
   'Two-bedroom flat with river views, open-plan kitchen and secure parking.',
   2400, 'rent', 'flat', 'Greenwich, London', 'active'),
  ('sam.seller@cityestate.test', 'ben.agent@cityestate.test',
   'Townhouse in Islington',
   'Three-storey townhouse close to Upper Street, with a roof terrace and three bedrooms.',
   1450000, 'sale', 'house', 'Islington, London', 'under_offer'),
  ('sophie.seller@cityestate.test', 'ben.agent@cityestate.test',
   'Garden flat in Brixton',
   'Ground-floor flat with a private garden, one bedroom and a bright reception room.',
   2100, 'rent', 'flat', 'Brixton, London', 'active'),
  ('sam.seller@cityestate.test', 'alice.agent@cityestate.test',
   'Penthouse in Canary Wharf',
   'Two-bedroom penthouse with floor-to-ceiling windows. Listing still being prepared.',
   980000, 'sale', 'flat', 'Canary Wharf, London', 'draft'),
  ('sophie.seller@cityestate.test', 'ben.agent@cityestate.test',
   'Cottage in Richmond',
   'Charming two-bedroom cottage near Richmond Park.',
   875000, 'sale', 'house', 'Richmond, London', 'sold')
) as v(seller_email, agent_email, title, description, price, listing_type, property_type, location, status)
join public.profiles s on s.email = v.seller_email
join public.profiles a on a.email = v.agent_email;


-- 4. Two mock images per property (the brief allows mocked images).
--    picsum.photos returns a stable placeholder photo for each "seed" name.
insert into public.property_images (property_id, image_url, position)
select p.id,
       'https://picsum.photos/seed/cityestate-' || p.id || '-' || n || '/800/600',
       n - 1
from public.properties p
cross join generate_series(1, 2) as n;


-- 5. Quick check: should show 8 properties, 16 images, 5 profiles
select
  (select count(*) from public.properties)      as properties,
  (select count(*) from public.property_images) as images,
  (select count(*) from public.profiles)        as profiles;
