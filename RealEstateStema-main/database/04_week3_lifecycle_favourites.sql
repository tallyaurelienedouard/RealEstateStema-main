-- =====================================================================
-- City Estate – Part 4 (week 3): listing lifecycle, locked fields, favourites
-- Run in Supabase > SQL Editor, AFTER 01_schema.sql, 02_auth_and_security.sql
-- and 03_seed_data.sql. It can safely be run again (create or replace /
-- drop ... if exists).
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Allowed status changes (brief: "valid state transitions only")
--
--    draft        -> active                       (publish)
--    active       -> draft                        (unpublish)
--    under_offer  -> active                       (the deal falls through)
--    under_offer  -> sold    (sale only)
--    under_offer  -> rented  (rent only)
--    sold, rented -> nothing (final states: "Sold -> Active" is impossible)
--
--    active -> under_offer is NOT allowed here: in week 4 it happens
--    automatically when an offer / rental application is accepted.
-- ---------------------------------------------------------------------
create or replace function public.is_valid_transition(p_old text, p_new text, p_listing_type text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when p_old = 'draft'       then p_new = 'active'
    when p_old = 'active'      then p_new = 'draft'
    when p_old = 'under_offer' then p_new = 'active'
                                 or (p_new = 'sold'   and p_listing_type = 'sale')
                                 or (p_new = 'rented' and p_listing_type = 'rent')
    else false
  end;
$$;


-- ---------------------------------------------------------------------
-- 2. change_status(): the ONLY way to change the status of a property.
--    Called from the app with supabase.rpc('change_status', {...}).
--    It checks who is calling, checks the transition, updates the status
--    and writes the change in status_history, all in one transaction.
--    SECURITY DEFINER: it can write in status_history, which the app
--    itself is not allowed to do (no insert policy on that table).
-- ---------------------------------------------------------------------
create or replace function public.change_status(p_property_id bigint, p_new_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  prop public.properties%rowtype;
  caller uuid := (select auth.uid());
begin
  -- "for update" locks the row until the end of the transaction
  select * into prop from public.properties where id = p_property_id for update;

  if not found or caller is null or (prop.seller_id <> caller and prop.agent_id <> caller) then
    raise exception 'Only the seller or the agent of this property can change its status.';
  end if;

  if not public.is_valid_transition(prop.status, p_new_status, prop.listing_type) then
    raise exception 'Status change not allowed: % -> %.', prop.status, p_new_status;
  end if;

  -- A published listing with requests waiting for an answer cannot be unpublished
  if p_new_status = 'draft' and (
       exists (select 1 from public.offers o
               where o.property_id = p_property_id and o.status = 'pending')
    or exists (select 1 from public.rental_applications a
               where a.property_id = p_property_id and a.status = 'pending')) then
    raise exception 'This listing has pending offers or applications: it cannot go back to draft.';
  end if;

  -- Tells the trigger below that this status change comes from change_status()
  perform set_config('cityestate.status_change', 'on', true);
  update public.properties set status = p_new_status where id = p_property_id;
  perform set_config('cityestate.status_change', 'off', true);

  insert into public.status_history (property_id, old_status, new_status, changed_by)
  values (p_property_id, prop.status, p_new_status, caller);
end;
$$;

-- Only logged-in users may call it (not the anonymous key)
revoke execute on function public.change_status(bigint, text) from public, anon;
grant execute on function public.change_status(bigint, text) to authenticated;


-- ---------------------------------------------------------------------
-- 3. Checks done by the database on every new or modified property,
--    whatever the app sends (so the rules cannot be bypassed):
--    - the chosen agent must be an agent account
--    - the seller of a property never changes
--    - the status only changes through change_status()
--    - R4: once under offer (and when sold / rented), title, price,
--      listing type, property type and location are locked
--      (description and images stay editable)
--    - only the seller can choose another agent
-- ---------------------------------------------------------------------
create or replace function public.check_property_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (select 1 from public.profiles p where p.id = new.agent_id and p.role = 'agent') then
    raise exception 'The chosen agent is not an agent account.';
  end if;

  if tg_op = 'UPDATE' then
    if new.seller_id <> old.seller_id then
      raise exception 'The seller of a property cannot be changed.';
    end if;

    if new.status is distinct from old.status
       and coalesce(current_setting('cityestate.status_change', true), 'off') <> 'on' then
      raise exception 'The status can only be changed with change_status().';
    end if;

    if old.status in ('under_offer', 'sold', 'rented') and (
         new.title         is distinct from old.title
      or new.price         is distinct from old.price
      or new.listing_type  is distinct from old.listing_type
      or new.property_type is distinct from old.property_type
      or new.location      is distinct from old.location) then
      raise exception 'This listing is %: title, price, types and location are locked.', old.status;
    end if;

    if new.agent_id <> old.agent_id
       and (select auth.uid()) is not null
       and (select auth.uid()) <> old.seller_id then
      raise exception 'Only the seller can choose another agent.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists properties_check_changes on public.properties;
create trigger properties_check_changes
  before insert or update on public.properties
  for each row execute function public.check_property_changes();


-- ---------------------------------------------------------------------
-- 4. FAVOURITES – access rules (RLS was enabled in 01_schema.sql, but
--    no policy existed yet, so the app could not use this table)
-- ---------------------------------------------------------------------
drop policy if exists "Buyers read their favourites" on public.favourites;
create policy "Buyers read their favourites"
  on public.favourites for select
  to authenticated
  using (buyer_id = (select auth.uid()));

-- A buyer saves a property for themselves, only if they can see it
-- (the sub-query is filtered by the properties read rule)
drop policy if exists "Buyers save favourites" on public.favourites;
create policy "Buyers save favourites"
  on public.favourites for insert
  to authenticated
  with check (
    buyer_id = (select auth.uid())
    and (select public.current_user_role()) = 'buyer'
    and exists (select 1 from public.properties p where p.id = property_id)
  );

drop policy if exists "Buyers remove favourites" on public.favourites;
create policy "Buyers remove favourites"
  on public.favourites for delete
  to authenticated
  using (buyer_id = (select auth.uid()));


-- ---------------------------------------------------------------------
-- 5. Quick check: should show 1 | 1 | 3
--    (change_status exists, the trigger exists, 3 favourites policies)
-- ---------------------------------------------------------------------
select
  (select count(*) from pg_proc where proname = 'change_status')                  as change_status_function,
  (select count(*) from pg_trigger where tgname = 'properties_check_changes')     as check_trigger,
  (select count(*) from pg_policies where tablename = 'favourites')               as favourites_policies;
