-- =====================================================================
-- City Estate – Part 5 (final): enquiries, offers, rental applications,
-- viewings. Run in Supabase > SQL Editor AFTER 01, 02, 03 and 04.
-- Can be run again safely.
-- =====================================================================

-- Clean-up of the first version of this file (if it was already run)
drop function if exists public.answer_request(text, bigint, text);


-- ---------------------------------------------------------------------
-- 1. READ: the buyer sees his own rows, the seller / agent the rows
--    of their properties
-- ---------------------------------------------------------------------
drop policy if exists "Read own or managed enquiries" on public.enquiries;
create policy "Read own or managed enquiries" on public.enquiries for select to authenticated
using (
  buyer_id = (select auth.uid())
  or exists (select 1 from public.properties p where p.id = property_id
             and (p.seller_id = (select auth.uid()) or p.agent_id = (select auth.uid())))
);

drop policy if exists "Read own or managed offers" on public.offers;
create policy "Read own or managed offers" on public.offers for select to authenticated
using (
  buyer_id = (select auth.uid())
  or exists (select 1 from public.properties p where p.id = property_id
             and (p.seller_id = (select auth.uid()) or p.agent_id = (select auth.uid())))
);

drop policy if exists "Read own or managed applications" on public.rental_applications;
create policy "Read own or managed applications" on public.rental_applications for select to authenticated
using (
  buyer_id = (select auth.uid())
  or exists (select 1 from public.properties p where p.id = property_id
             and (p.seller_id = (select auth.uid()) or p.agent_id = (select auth.uid())))
);

drop policy if exists "Read own or managed viewings" on public.viewings;
create policy "Read own or managed viewings" on public.viewings for select to authenticated
using (
  buyer_id = (select auth.uid())
  or exists (select 1 from public.properties p where p.id = property_id
             and (p.seller_id = (select auth.uid()) or p.agent_id = (select auth.uid())))
);

-- No more needed (was used by the first version of the policies)
drop function if exists public.manages_property(bigint);


-- ---------------------------------------------------------------------
-- 2. CREATE: only a buyer, for himself
-- ---------------------------------------------------------------------
drop policy if exists "Buyers send enquiries" on public.enquiries;
create policy "Buyers send enquiries" on public.enquiries for insert to authenticated
with check (
  buyer_id = (select auth.uid())
  and (select public.current_user_role()) = 'buyer'
  and status = 'open'
  and exists (select 1 from public.properties p where p.id = property_id and p.status in ('active', 'under_offer'))
);

-- R3: offer only on an active property for sale. R6: amount > 0
drop policy if exists "Buyers make offers" on public.offers;
create policy "Buyers make offers" on public.offers for insert to authenticated
with check (
  buyer_id = (select auth.uid())
  and (select public.current_user_role()) = 'buyer'
  and status = 'pending'
  and amount > 0
  and exists (select 1 from public.properties p where p.id = property_id and p.status = 'active' and p.listing_type = 'sale')
);

-- R3: application only on an active property to rent. R6: move-in date not in the past
drop policy if exists "Buyers apply to rent" on public.rental_applications;
create policy "Buyers apply to rent" on public.rental_applications for insert to authenticated
with check (
  buyer_id = (select auth.uid())
  and (select public.current_user_role()) = 'buyer'
  and status = 'pending'
  and move_in_date >= current_date
  and exists (select 1 from public.properties p where p.id = property_id and p.status = 'active' and p.listing_type = 'rent')
);

-- Bonus: viewing in the future, on a published property
drop policy if exists "Buyers request viewings" on public.viewings;
create policy "Buyers request viewings" on public.viewings for insert to authenticated
with check (
  buyer_id = (select auth.uid())
  and (select public.current_user_role()) = 'buyer'
  and status = 'requested'
  and requested_at > now()
  and exists (select 1 from public.properties p where p.id = property_id and p.status in ('active', 'under_offer'))
);


-- ---------------------------------------------------------------------
-- 3. ACCEPT (R1 + R2), in one transaction:
--    accepted offer + other pending offers rejected + property under offer
-- ---------------------------------------------------------------------
create or replace function public.accept_offer(p_offer_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare
  off  public.offers%rowtype;
  prop public.properties%rowtype;
begin
  select * into off from public.offers where id = p_offer_id;
  select * into prop from public.properties where id = off.property_id for update;

  if not found or (prop.seller_id <> auth.uid() and prop.agent_id <> auth.uid()) then
    raise exception 'Only the seller or the agent can accept an offer.';
  end if;
  if off.status <> 'pending' or prop.status <> 'active' then
    raise exception 'This offer cannot be accepted any more.';
  end if;

  update public.offers set status = 'accepted' where id = p_offer_id;
  update public.offers set status = 'rejected' where property_id = prop.id and status = 'pending';

  perform set_config('cityestate.status_change', 'on', true);
  update public.properties set status = 'under_offer' where id = prop.id;
  perform set_config('cityestate.status_change', 'off', true);

  insert into public.status_history (property_id, old_status, new_status, changed_by)
  values (prop.id, 'active', 'under_offer', auth.uid());
end;
$$;

create or replace function public.accept_application(p_application_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare
  app  public.rental_applications%rowtype;
  prop public.properties%rowtype;
begin
  select * into app from public.rental_applications where id = p_application_id;
  select * into prop from public.properties where id = app.property_id for update;

  if not found or (prop.seller_id <> auth.uid() and prop.agent_id <> auth.uid()) then
    raise exception 'Only the seller or the agent can accept an application.';
  end if;
  if app.status <> 'pending' or prop.status <> 'active' then
    raise exception 'This application cannot be accepted any more.';
  end if;

  update public.rental_applications set status = 'accepted' where id = p_application_id;
  update public.rental_applications set status = 'rejected' where property_id = prop.id and status = 'pending';

  perform set_config('cityestate.status_change', 'on', true);
  update public.properties set status = 'under_offer' where id = prop.id;
  perform set_config('cityestate.status_change', 'off', true);

  insert into public.status_history (property_id, old_status, new_status, changed_by)
  values (prop.id, 'active', 'under_offer', auth.uid());
end;
$$;


-- ---------------------------------------------------------------------
-- 4. REJECT (seller / agent) and WITHDRAW (buyer) a pending request
-- ---------------------------------------------------------------------
create or replace function public.reject_offer(p_offer_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.offers o set status = 'rejected'
  from public.properties p
  where o.id = p_offer_id and p.id = o.property_id and o.status = 'pending'
    and (p.seller_id = auth.uid() or p.agent_id = auth.uid());
  if not found then
    raise exception 'This offer cannot be rejected.';
  end if;
end;
$$;

create or replace function public.withdraw_offer(p_offer_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.offers set status = 'withdrawn'
  where id = p_offer_id and buyer_id = auth.uid() and status = 'pending';
  if not found then
    raise exception 'This offer cannot be withdrawn.';
  end if;
end;
$$;

create or replace function public.reject_application(p_application_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.rental_applications a set status = 'rejected'
  from public.properties p
  where a.id = p_application_id and p.id = a.property_id and a.status = 'pending'
    and (p.seller_id = auth.uid() or p.agent_id = auth.uid());
  if not found then
    raise exception 'This application cannot be rejected.';
  end if;
end;
$$;

create or replace function public.withdraw_application(p_application_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.rental_applications set status = 'withdrawn'
  where id = p_application_id and buyer_id = auth.uid() and status = 'pending';
  if not found then
    raise exception 'This application cannot be withdrawn.';
  end if;
end;
$$;


-- ---------------------------------------------------------------------
-- 5. REPLY to an enquiry (agent / seller of the property)
-- ---------------------------------------------------------------------
create or replace function public.reply_enquiry(p_enquiry_id bigint, p_reply text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.enquiries e
  set reply = p_reply, replied_by = auth.uid(), status = 'answered', answered_at = now()
  from public.properties p
  where e.id = p_enquiry_id and p.id = e.property_id and e.status = 'open'
    and (p.seller_id = auth.uid() or p.agent_id = auth.uid());
  if not found then
    raise exception 'You cannot reply to this question.';
  end if;
end;
$$;


-- ---------------------------------------------------------------------
-- 6. VIEWINGS (bonus): confirm / decline (seller, agent), cancel (buyer)
-- ---------------------------------------------------------------------
create or replace function public.answer_viewing(p_viewing_id bigint, p_new_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_new_status = 'cancelled' then
    update public.viewings set status = 'cancelled'
    where id = p_viewing_id and buyer_id = auth.uid() and status in ('requested', 'confirmed');
  elsif p_new_status in ('confirmed', 'declined') then
    update public.viewings v set status = p_new_status
    from public.properties p
    where v.id = p_viewing_id and p.id = v.property_id and v.status = 'requested'
      and (p.seller_id = auth.uid() or p.agent_id = auth.uid());
  end if;
  if not found then
    raise exception 'This viewing cannot be changed.';
  end if;
end;
$$;


-- ---------------------------------------------------------------------
-- 7. change_status() from 04 + one rule: back on the market
--    (under_offer -> active) cancels the accepted offer / application
-- ---------------------------------------------------------------------
create or replace function public.change_status(p_property_id bigint, p_new_status text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  prop public.properties%rowtype;
begin
  select * into prop from public.properties where id = p_property_id for update;

  if not found or (prop.seller_id <> auth.uid() and prop.agent_id <> auth.uid()) then
    raise exception 'Only the seller or the agent of this property can change its status.';
  end if;
  if not public.is_valid_transition(prop.status, p_new_status, prop.listing_type) then
    raise exception 'Status change not allowed: % -> %.', prop.status, p_new_status;
  end if;
  if p_new_status = 'draft' and (
       exists (select 1 from public.offers where property_id = p_property_id and status = 'pending')
    or exists (select 1 from public.rental_applications where property_id = p_property_id and status = 'pending')) then
    raise exception 'This listing has pending offers or applications: it cannot go back to draft.';
  end if;

  if prop.status = 'under_offer' and p_new_status = 'active' then
    update public.offers set status = 'rejected' where property_id = p_property_id and status = 'accepted';
    update public.rental_applications set status = 'rejected' where property_id = p_property_id and status = 'accepted';
  end if;

  perform set_config('cityestate.status_change', 'on', true);
  update public.properties set status = p_new_status where id = p_property_id;
  perform set_config('cityestate.status_change', 'off', true);

  insert into public.status_history (property_id, old_status, new_status, changed_by)
  values (p_property_id, prop.status, p_new_status, auth.uid());
end;
$$;


-- ---------------------------------------------------------------------
-- 8. Only logged-in users can call the functions
-- ---------------------------------------------------------------------
revoke execute on function public.accept_offer(bigint), public.accept_application(bigint),
  public.reject_offer(bigint), public.withdraw_offer(bigint),
  public.reject_application(bigint), public.withdraw_application(bigint),
  public.reply_enquiry(bigint, text), public.answer_viewing(bigint, text),
  public.change_status(bigint, text)
from public, anon;

grant execute on function public.accept_offer(bigint), public.accept_application(bigint),
  public.reject_offer(bigint), public.withdraw_offer(bigint),
  public.reject_application(bigint), public.withdraw_application(bigint),
  public.reply_enquiry(bigint, text), public.answer_viewing(bigint, text),
  public.change_status(bigint, text)
to authenticated;


-- ---------------------------------------------------------------------
-- 9. Demo data (added once): a question and an offer from Tom
-- ---------------------------------------------------------------------
insert into public.enquiries (property_id, buyer_id, message)
select p.id, b.id, 'Hello, is the balcony south-facing? Could I visit on a Saturday?'
from public.properties p, public.profiles b
where p.title = 'Bright 2-bed flat in Camden' and b.email = 'tom.buyer@cityestate.test'
  and not exists (select 1 from public.enquiries e where e.property_id = p.id and e.buyer_id = b.id);

insert into public.offers (property_id, buyer_id, amount)
select p.id, b.id, p.price - 15000
from public.properties p, public.profiles b
where p.title like '%Clapham%' and p.status = 'active' and b.email = 'tom.buyer@cityestate.test'
  and not exists (select 1 from public.offers o where o.property_id = p.id and o.buyer_id = b.id);


-- Check: should show 8 | 8 (8 functions, 8 policies)
select
  (select count(*) from pg_proc where proname in ('accept_offer', 'accept_application', 'reject_offer',
     'withdraw_offer', 'reject_application', 'withdraw_application', 'reply_enquiry', 'answer_viewing')) as functions,
  (select count(*) from pg_policies where tablename in ('enquiries', 'offers', 'rental_applications', 'viewings')) as policies;
