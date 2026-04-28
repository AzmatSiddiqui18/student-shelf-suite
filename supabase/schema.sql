-- =====================================================================
-- HostelKart — Full Schema
-- Run this in the Supabase SQL Editor for project kniahmmqknftnboqener
-- =====================================================================

-- Extensions
create extension if not exists "pgcrypto";

-- ---------- ENUM TYPES ----------
do $$ begin
  create type user_role as enum ('student','vendor','admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum ('pending','confirmed','packed','out_for_delivery','delivered','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_method as enum ('mock_upi','mock_card','cash_on_delivery');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('pending','paid','refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type group_order_status as enum ('open','locked','paid','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type group_member_status as enum ('pending','confirmed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type complaint_type as enum ('delivery','product_quality','payment','vendor','other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type complaint_status as enum ('open','in_review','resolved','closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type contact_status as enum ('new','read','replied');
exception when duplicate_object then null; end $$;

-- ---------- PROFILES ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  hostel_name text,
  room_number text,
  avatar_url text,
  role user_role not null default 'student',
  created_at timestamptz not null default now()
);

-- ---------- CATEGORIES ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  icon_url text,
  display_order int not null default 0,
  is_active boolean not null default true
);

-- ---------- VENDORS ----------
create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  shop_name text not null,
  description text,
  logo_url text,
  contact_email text,
  contact_phone text,
  is_verified boolean not null default false,
  rating_average numeric(3,2) not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- PRODUCTS ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text,
  long_description text,
  price numeric(10,2) not null check (price >= 0),
  discount_percent int not null default 0 check (discount_percent between 0 and 90),
  stock_quantity int not null default 0,
  sku text,
  images text[] not null default '{}',
  tags text[] not null default '{}',
  rating_average numeric(3,2) not null default 0,
  review_count int not null default 0,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  weight_grams int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_vendor_idx on public.products(vendor_id);
create index if not exists products_featured_idx on public.products(is_featured) where is_featured;

-- ---------- PRODUCT REVIEWS ----------
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  title text,
  body text,
  is_verified_purchase boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists reviews_product_idx on public.product_reviews(product_id);

-- ---------- DELIVERY SLOTS ----------
create table if not exists public.delivery_slots (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  start_time time not null,
  end_time time not null,
  capacity int not null default 50,
  is_active boolean not null default true
);

-- ---------- CART ITEMS ----------
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  added_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- ---------- ORDERS ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  status order_status not null default 'pending',
  total_amount numeric(10,2) not null default 0,
  delivery_address jsonb,
  delivery_slot_id uuid references public.delivery_slots(id),
  payment_method payment_method not null default 'cash_on_delivery',
  payment_status payment_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders(user_id);

-- ---------- ORDER ITEMS ----------
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity int not null check (quantity > 0),
  unit_price numeric(10,2) not null,
  subtotal numeric(10,2) not null
);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- ---------- GROUP ORDERS ----------
create table if not exists public.group_orders (
  id uuid primary key default gen_random_uuid(),
  leader_id uuid not null references public.profiles(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  join_code text not null unique,
  status group_order_status not null default 'open',
  max_members int not null default 5,
  split_delivery_cost boolean not null default true,
  delivery_slot_id uuid references public.delivery_slots(id),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- GROUP ORDER MEMBERS ----------
create table if not exists public.group_order_members (
  id uuid primary key default gen_random_uuid(),
  group_order_id uuid not null references public.group_orders(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status group_member_status not null default 'pending',
  joined_at timestamptz not null default now(),
  individual_cart jsonb,
  individual_total numeric(10,2) not null default 0,
  unique (group_order_id, user_id)
);

-- ---------- COMPLAINTS ----------
create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  type complaint_type not null default 'other',
  subject text not null,
  description text not null,
  status complaint_status not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- ---------- FEEDBACK ----------
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  name text,
  email text,
  rating int check (rating between 1 and 5),
  message text not null,
  page_context text,
  created_at timestamptz not null default now()
);

-- ---------- CONTACT MESSAGES ----------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  status contact_status not null default 'new',
  created_at timestamptz not null default now()
);

-- =====================================================================
-- ROLE HELPER (security definer to avoid recursive RLS)
-- =====================================================================
create or replace function public.has_role(_user_id uuid, _role user_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = _user_id and role = _role
  );
$$;

create or replace function public.is_admin(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles where id = _user_id and role = 'admin');
$$;

-- =====================================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, hostel_name, room_number)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    new.email,
    new.raw_user_meta_data->>'hostel_name',
    new.raw_user_meta_data->>'room_number'
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.vendors enable row level security;
alter table public.products enable row level security;
alter table public.product_reviews enable row level security;
alter table public.delivery_slots enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.group_orders enable row level security;
alter table public.group_order_members enable row level security;
alter table public.complaints enable row level security;
alter table public.feedback enable row level security;
alter table public.contact_messages enable row level security;

-- profiles
drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin(auth.uid()));
drop policy if exists "profiles read public basic" on public.profiles;
create policy "profiles read public basic" on public.profiles
  for select using (true); -- needed for vendor names, reviewer names; keep schema lean
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles
  for insert with check (auth.uid() = id);

-- categories: public read, admin write
drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories for select using (true);
drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write" on public.categories
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- vendors: public read, owner/admin write
drop policy if exists "vendors public read" on public.vendors;
create policy "vendors public read" on public.vendors for select using (true);
drop policy if exists "vendors owner write" on public.vendors;
create policy "vendors owner write" on public.vendors
  for all using (auth.uid() = user_id or public.is_admin(auth.uid()))
  with check (auth.uid() = user_id or public.is_admin(auth.uid()));

-- products: public read, vendor/admin write
drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products for select using (true);
drop policy if exists "products vendor write" on public.products;
create policy "products vendor write" on public.products
  for all using (
    public.is_admin(auth.uid())
    or exists(select 1 from public.vendors v where v.id = vendor_id and v.user_id = auth.uid())
  ) with check (
    public.is_admin(auth.uid())
    or exists(select 1 from public.vendors v where v.id = vendor_id and v.user_id = auth.uid())
  );

-- reviews: public read, author write
drop policy if exists "reviews public read" on public.product_reviews;
create policy "reviews public read" on public.product_reviews for select using (true);
drop policy if exists "reviews author insert" on public.product_reviews;
create policy "reviews author insert" on public.product_reviews
  for insert with check (auth.uid() = user_id);
drop policy if exists "reviews author update" on public.product_reviews;
create policy "reviews author update" on public.product_reviews
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "reviews author delete" on public.product_reviews;
create policy "reviews author delete" on public.product_reviews
  for delete using (auth.uid() = user_id or public.is_admin(auth.uid()));

-- delivery_slots: public read, admin write
drop policy if exists "slots public read" on public.delivery_slots;
create policy "slots public read" on public.delivery_slots for select using (true);
drop policy if exists "slots admin write" on public.delivery_slots;
create policy "slots admin write" on public.delivery_slots
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- cart_items: own only
drop policy if exists "cart own all" on public.cart_items;
create policy "cart own all" on public.cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- orders: own + admin
drop policy if exists "orders read own or admin" on public.orders;
create policy "orders read own or admin" on public.orders
  for select using (auth.uid() = user_id or public.is_admin(auth.uid()));
drop policy if exists "orders insert own" on public.orders;
create policy "orders insert own" on public.orders
  for insert with check (auth.uid() = user_id);
drop policy if exists "orders update own or admin" on public.orders;
create policy "orders update own or admin" on public.orders
  for update using (auth.uid() = user_id or public.is_admin(auth.uid()))
  with check (auth.uid() = user_id or public.is_admin(auth.uid()));

-- order_items: read if owns parent order; insert if owns parent order
drop policy if exists "order_items read own" on public.order_items;
create policy "order_items read own" on public.order_items
  for select using (
    exists(select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin(auth.uid())))
  );
drop policy if exists "order_items insert own" on public.order_items;
create policy "order_items insert own" on public.order_items
  for insert with check (
    exists(select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

-- group_orders: anyone authed can read (to discover by code), leader/members write
drop policy if exists "group_orders read" on public.group_orders;
create policy "group_orders read" on public.group_orders for select using (true);
drop policy if exists "group_orders leader insert" on public.group_orders;
create policy "group_orders leader insert" on public.group_orders
  for insert with check (auth.uid() = leader_id);
drop policy if exists "group_orders leader update" on public.group_orders;
create policy "group_orders leader update" on public.group_orders
  for update using (auth.uid() = leader_id or public.is_admin(auth.uid()))
  with check (auth.uid() = leader_id or public.is_admin(auth.uid()));

-- group_order_members: read all, insert/update own
drop policy if exists "gom read" on public.group_order_members;
create policy "gom read" on public.group_order_members for select using (true);
drop policy if exists "gom insert own" on public.group_order_members;
create policy "gom insert own" on public.group_order_members
  for insert with check (auth.uid() = user_id);
drop policy if exists "gom update own" on public.group_order_members;
create policy "gom update own" on public.group_order_members
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- complaints: insert anyone, read own + admin
drop policy if exists "complaints insert" on public.complaints;
create policy "complaints insert" on public.complaints for insert with check (true);
drop policy if exists "complaints read own or admin" on public.complaints;
create policy "complaints read own or admin" on public.complaints
  for select using (user_id is null or auth.uid() = user_id or public.is_admin(auth.uid()));
drop policy if exists "complaints admin update" on public.complaints;
create policy "complaints admin update" on public.complaints
  for update using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- feedback: insert anyone, read admin
drop policy if exists "feedback insert" on public.feedback;
create policy "feedback insert" on public.feedback for insert with check (true);
drop policy if exists "feedback admin read" on public.feedback;
create policy "feedback admin read" on public.feedback for select using (public.is_admin(auth.uid()));

-- contact_messages: insert anyone, read admin
drop policy if exists "contact insert" on public.contact_messages;
create policy "contact insert" on public.contact_messages for insert with check (true);
drop policy if exists "contact admin read" on public.contact_messages;
create policy "contact admin read" on public.contact_messages for select using (public.is_admin(auth.uid()));

-- Realtime publication for group orders + members
alter publication supabase_realtime add table public.group_orders;
alter publication supabase_realtime add table public.group_order_members;
