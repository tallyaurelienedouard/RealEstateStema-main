-- =====================================================================
-- City Estate – Part 2: accounts, automatic history and access rules
-- Run ONCE in Supabase > SQL Editor, AFTER 01_schema.sql (part 1).
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Create a profile automatically for every new account
--    When someone signs up (Supabase Auth inserts a row in auth.users),
--    this trigger inserts the matching row in public.profiles.
--    Only 'buyer' and 'seller' can be chosen at sign-up: agent accounts
--    are given their role by the agency (see 03_seed_data.sql).
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text := new.raw_user_meta_data ->> 'role';
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
             split_part(new.email, '@', 1)),
    new.email,
    case when requested_role in ('buyer', 'seller') then requested_role else 'buyer' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ---------------------------------------------------------------------
-- 2. Role of the logged-in user (used inside the access rules)
--    SECURITY DEFINER lets it read profiles without triggering the
--    profiles access rules again.
-- ---------------------------------------------------------------------
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = auth.uid();
$$;


-- ---------------------------------------------------------------------
-- 3. Status history: first line written automatically
--    when a property is created (brief: "must track status history").
-- ---------------------------------------------------------------------
create or replace function public.log_initial_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.status_history (property_id, old_status, new_status, changed_by)
  values (new.id, null, new.status, auth.uid());
  return new;
end;
$$;

create trigger on_property_created
  after insert on public.properties
  for each row execute function public.log_initial_status();


-- ---------------------------------------------------------------------
-- 4. Keep updated_at up to date automatically
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger properties_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();

create trigger offers_updated_at
  before update on public.offers
  for each row execute function public.set_updated_at();

create trigger rental_applications_updated_at
  before update on public.rental_applications
  for each row execute function public.set_updated_at();


-- ---------------------------------------------------------------------
-- 5. ACCESS RULES (Row Level Security policies)
--    RLS is already enabled on every table (schema.sql). Without these
--    policies the app cannot read anything. Rules for offers, favourites,
--    enquiries, applications and viewings are added in later weeks.
-- ---------------------------------------------------------------------

-- PROFILES: any logged-in user can read names and roles
-- (needed to show seller / agent names and the list of agents)
create policy "Logged-in users can read profiles"
  on public.profiles for select
  to authenticated
  using (true);

-- PROPERTIES
-- Read: published listings (active / under offer) are visible to everyone
-- logged in; a seller also sees all of their own listings, and an agent
-- all the listings assigned to them (drafts, sold, rented included).
create policy "Read published, own or assigned properties"
  on public.properties for select
  to authenticated
  using (
    status in ('active', 'under_offer')
    or seller_id = (select auth.uid())
    or agent_id  = (select auth.uid())
  );

-- Create: only a seller, only for themselves, always as a draft
create policy "Sellers create their own draft listings"
  on public.properties for insert
  to authenticated
  with check (
    seller_id = (select auth.uid())
    and (select public.current_user_role()) = 'seller'
    and status = 'draft'
  );

-- Update: the seller of the property or its assigned agent
create policy "Seller or assigned agent update a property"
  on public.properties for update
  to authenticated
  using (seller_id = (select auth.uid()) or agent_id = (select auth.uid()))
  with check (seller_id = (select auth.uid()) or agent_id = (select auth.uid()));

-- Delete: the seller only, and only while draft or active
create policy "Sellers delete their draft or active listings"
  on public.properties for delete
  to authenticated
  using (seller_id = (select auth.uid()) and status in ('draft', 'active'));

-- PROPERTY IMAGES
-- Read: the images of any property the user is allowed to see
-- (the sub-query is itself filtered by the properties rules above)
create policy "Read images of visible properties"
  on public.property_images for select
  to authenticated
  using (exists (select 1 from public.properties p where p.id = property_id));

create policy "Seller or agent add images"
  on public.property_images for insert
  to authenticated
  with check (exists (
    select 1 from public.properties p
    where p.id = property_id
      and (p.seller_id = (select auth.uid()) or p.agent_id = (select auth.uid()))
  ));

create policy "Seller or agent delete images"
  on public.property_images for delete
  to authenticated
  using (exists (
    select 1 from public.properties p
    where p.id = property_id
      and (p.seller_id = (select auth.uid()) or p.agent_id = (select auth.uid()))
  ));

-- STATUS HISTORY: readable by the seller and the agent of the property.
-- No insert / update / delete rule on purpose: lines are only written by
-- the database itself (trigger above, status-change function in week 3).
create policy "Seller or agent read the status history"
  on public.status_history for select
  to authenticated
  using (exists (
    select 1 from public.properties p
    where p.id = property_id
      and (p.seller_id = (select auth.uid()) or p.agent_id = (select auth.uid()))
  ));


-- ---------------------------------------------------------------------
-- 6. Accounts created BEFORE this script was run have no profile yet:
--    create one for each of them (role buyer by default).
-- ---------------------------------------------------------------------
insert into public.profiles (id, full_name, email, role)
select u.id,
       coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(u.email, '@', 1)),
       u.email,
       case when u.raw_user_meta_data ->> 'role' in ('buyer', 'seller')
            then u.raw_user_meta_data ->> 'role' else 'buyer' end
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);
