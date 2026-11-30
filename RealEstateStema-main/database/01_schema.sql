-- =====================================================================
-- City Estate – Database schema (Supabase / PostgreSQL)
-- Team: Ema & Stan – Application Development project
--
-- HOW TO USE: Supabase Dashboard > SQL Editor > New query
--             paste this whole file > Run (only ONCE, by ONE person)
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. PROFILES – one row per user account (buyer, seller or agent)
--    Emails and passwords are stored by Supabase Auth (auth.users).
--    This table only adds the name and the role of each account.
-- ---------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null,
  email       text not null,
  role        text not null check (role in ('buyer', 'seller', 'agent')),
  created_at  timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 2. PROPERTIES – the listings (central table of the app)
-- ---------------------------------------------------------------------
create table public.properties (
  id             bigint generated always as identity primary key,
  seller_id      uuid not null references public.profiles (id),
  agent_id       uuid not null references public.profiles (id),
  title          text not null,
  description    text,
  price          numeric(12, 2) not null check (price > 0),
  listing_type   text not null check (listing_type in ('sale', 'rent')),
  property_type  text not null check (property_type in ('house', 'flat', 'studio', 'other')),
  location       text not null,
  status         text not null default 'draft'
                 check (status in ('draft', 'active', 'under_offer', 'sold', 'rented')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),

  -- A property for rent can never be "sold", a property for sale can never be "rented"
  constraint status_matches_listing_type check (
    not (status = 'sold'   and listing_type = 'rent') and
    not (status = 'rented' and listing_type = 'sale')
  )
);


-- ---------------------------------------------------------------------
-- 3. PROPERTY_IMAGES – several images per property (1–N)
-- ---------------------------------------------------------------------
create table public.property_images (
  id           bigint generated always as identity primary key,
  property_id  bigint not null references public.properties (id) on delete cascade,
  image_url    text not null,
  position     int not null default 0          -- display order
);


-- ---------------------------------------------------------------------
-- 4. STATUS_HISTORY – every status change of a property (append-only)
-- ---------------------------------------------------------------------
create table public.status_history (
  id           bigint generated always as identity primary key,
  property_id  bigint not null references public.properties (id) on delete cascade,
  old_status   text,                            -- empty when the listing is created
  new_status   text not null,
  changed_by   uuid references public.profiles (id),
  changed_at   timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 5. FAVOURITES – junction table buyers <-> properties (N–N)
--    The composite primary key makes it impossible to save
--    the same property twice (business rule R7).
-- ---------------------------------------------------------------------
create table public.favourites (
  buyer_id     uuid   not null references public.profiles (id)   on delete cascade,
  property_id  bigint not null references public.properties (id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (buyer_id, property_id)
);


-- ---------------------------------------------------------------------
-- 6. ENQUIRIES – questions from buyers, answered by the agent
-- ---------------------------------------------------------------------
create table public.enquiries (
  id           bigint generated always as identity primary key,
  property_id  bigint not null references public.properties (id) on delete cascade,
  buyer_id     uuid   not null references public.profiles (id)   on delete cascade,
  message      text not null,
  reply        text,                            -- empty until the agent answers
  replied_by   uuid references public.profiles (id),
  status       text not null default 'open' check (status in ('open', 'answered')),
  created_at   timestamptz not null default now(),
  answered_at  timestamptz
);


-- ---------------------------------------------------------------------
-- 7. OFFERS – purchase offers (properties for SALE)
-- ---------------------------------------------------------------------
create table public.offers (
  id           bigint generated always as identity primary key,
  property_id  bigint not null references public.properties (id) on delete cascade,
  buyer_id     uuid   not null references public.profiles (id)   on delete cascade,
  amount       numeric(12, 2) not null check (amount > 0),
  status       text not null default 'pending'
               check (status in ('pending', 'accepted', 'rejected', 'withdrawn')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- R1: only ONE accepted offer per property
create unique index offers_one_accepted_per_property
  on public.offers (property_id)
  where status = 'accepted';

-- R5: a buyer can only have ONE pending offer per property
create unique index offers_one_pending_per_buyer
  on public.offers (property_id, buyer_id)
  where status = 'pending';


-- ---------------------------------------------------------------------
-- 8. RENTAL_APPLICATIONS – applications (properties for RENT)
-- ---------------------------------------------------------------------
create table public.rental_applications (
  id            bigint generated always as identity primary key,
  property_id   bigint not null references public.properties (id) on delete cascade,
  buyer_id      uuid   not null references public.profiles (id)   on delete cascade,
  move_in_date  date not null,
  notes         text,
  status        text not null default 'pending'
                check (status in ('pending', 'accepted', 'rejected', 'withdrawn')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Same rules as offers: one accepted application per property,
-- one pending application per buyer per property
create unique index applications_one_accepted_per_property
  on public.rental_applications (property_id)
  where status = 'accepted';

create unique index applications_one_pending_per_buyer
  on public.rental_applications (property_id, buyer_id)
  where status = 'pending';


-- ---------------------------------------------------------------------
-- 9. VIEWINGS – (bonus feature) viewing requests
-- ---------------------------------------------------------------------
create table public.viewings (
  id            bigint generated always as identity primary key,
  property_id   bigint not null references public.properties (id) on delete cascade,
  buyer_id      uuid   not null references public.profiles (id)   on delete cascade,
  requested_at  timestamptz not null,           -- requested date and time
  status        text not null default 'requested'
                check (status in ('requested', 'confirmed', 'declined', 'cancelled')),
  created_at    timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 10. ROW LEVEL SECURITY
--     Tables created with SQL do NOT have RLS enabled automatically.
--     Enabling it protects the data. Until access policies are added
--     (next step), the app will not see any data – this is expected.
-- ---------------------------------------------------------------------
alter table public.profiles            enable row level security;
alter table public.properties          enable row level security;
alter table public.property_images     enable row level security;
alter table public.status_history      enable row level security;
alter table public.favourites          enable row level security;
alter table public.enquiries           enable row level security;
alter table public.offers              enable row level security;
alter table public.rental_applications enable row level security;
alter table public.viewings            enable row level security;
