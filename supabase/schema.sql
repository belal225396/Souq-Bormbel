-- ============================================================================
-- سوق البرمبل (Souq El Bermbel) — Supabase Database Schema & RLS Policies
-- Village: البرمبل، مركز أطفيح، محافظة الجيزة
-- Project URL: https://ncxpotjrwhirfrykrfgn.supabase.co
-- Run this entire file in Supabase Dashboard -> SQL Editor
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (linked to auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text not null default '',
  phone text not null default '',
  address text not null default '',
  role text not null default 'customer' check (role in ('customer', 'merchant', 'admin')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe helper function to check admin role without RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Safe helper function to check merchant role
create or replace function public.is_merchant()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('merchant', 'admin')
  );
$$;

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile on signup.
-- SECURITY: Clients can choose 'customer' or 'merchant' at signup, NEVER 'admin'.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'customer');
  if requested_role not in ('customer', 'merchant') then
    requested_role := 'customer';
  end if;

  insert into public.profiles (id, email, full_name, phone, address, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.raw_user_meta_data ->> 'address', ''),
    requested_role
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. CATEGORIES (10 marketplace sections)
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  description_ar text not null default '',
  image_url text not null default '',
  icon_name text not null default 'shopping-bag',
  subcategories jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. STORES & RESTAURANTS
-- ----------------------------------------------------------------------------
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  slug text unique not null,
  name text not null,
  description text not null default '',
  category_slug text references public.categories (slug) on update cascade on delete set null,
  store_type text not null default 'shop' check (store_type in ('shop', 'restaurant')),
  phone text not null default '',
  whatsapp text not null default '',
  address text not null default 'قرية البرمبل، أطفيح، الجيزة',
  logo_url text not null default '',
  cover_url text not null default '',
  rating numeric(2,1) not null default 5.0 check (rating >= 0 and rating <= 5),
  delivery_time text not null default '25 - 40 دقيقة',
  delivery_fee numeric(10,2) not null default 15.00 check (delivery_fee >= 0),
  opening_hours text not null default 'يومياً من 9 صباحاً حتى 12 منتصف الليل',
  is_featured boolean not null default false,
  is_approved boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_stores_updated on public.stores;
create trigger trg_stores_updated
  before update on public.stores
  for each row execute function public.set_updated_at();

create index if not exists idx_stores_category on public.stores (category_slug);
create index if not exists idx_stores_owner on public.stores (owner_id);

-- ----------------------------------------------------------------------------
-- 4. PRODUCTS
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  category_slug text references public.categories (slug) on update cascade on delete set null,
  subcategory text not null default '',
  name text not null,
  slug text not null,
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  old_price numeric(10,2) check (old_price is null or old_price >= 0),
  stock integer not null default 20 check (stock >= 0),
  unit text not null default 'قطعة',
  image_url text not null default '',
  is_available boolean not null default true,
  is_featured boolean not null default false,
  is_best_seller boolean not null default false,
  is_deal boolean not null default false,
  sold_count integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_products_updated on public.products;
create trigger trg_products_updated
  before update on public.products
  for each row execute function public.set_updated_at();

create index if not exists idx_products_store on public.products (store_id);
create index if not exists idx_products_category on public.products (category_slug);
create index if not exists idx_products_deal on public.products (is_deal) where is_deal = true;
create index if not exists idx_products_best_seller on public.products (is_best_seller) where is_best_seller = true;

-- ----------------------------------------------------------------------------
-- 5. PROMO BANNERS & ADS
-- ----------------------------------------------------------------------------
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  badge_text text not null default '',
  cta_text text not null default 'تسوق الآن',
  cta_link text not null default '/categories/offers',
  image_url text not null default '',
  theme text not null default 'emerald' check (theme in ('emerald', 'orange', 'dark')),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. COUPONS / OFFERS
-- ----------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  title text not null default '',
  discount_type text not null default 'percent' check (discount_type in ('percent', 'fixed')),
  discount_value numeric(10,2) not null check (discount_value > 0),
  min_order numeric(10,2) not null default 0,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. ORDERS & ORDER ITEMS (REAL ORDERS ONLY — NO FAKE SEEDED ORDERS)
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references public.profiles (id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  delivery_area text not null default 'البرمبل - البلد',
  delivery_method text not null default 'delivery' check (delivery_method in ('delivery', 'pickup')),
  delivery_fee numeric(10,2) not null default 0,
  coupon_code text,
  discount numeric(10,2) not null default 0,
  subtotal numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  notes text not null default '',
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'rejected', 'cancelled')
  ),
  whatsapp_sent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_orders_updated on public.orders;
create trigger trg_orders_updated
  before update on public.orders
  for each row execute function public.set_updated_at();

create index if not exists idx_orders_user on public.orders (user_id);
create index if not exists idx_orders_phone on public.orders (customer_phone);
create index if not exists idx_orders_status on public.orders (status);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  store_id uuid references public.stores (id) on delete set null,
  product_name text not null,
  product_image text not null default '',
  store_name text not null default '',
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(10,2) not null check (line_total >= 0),
  item_status text not null default 'pending' check (
    item_status in ('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'rejected', 'cancelled')
  )
);

create index if not exists idx_order_items_order on public.order_items (order_id);
create index if not exists idx_order_items_store on public.order_items (store_id);

-- Guest-safe order tracking RPC (requires matching order_number AND phone)
create or replace function public.lookup_order_status(p_order_number text, p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_items jsonb;
begin
  select *
  into v_order
  from public.orders
  where upper(order_number) = upper(trim(p_order_number))
    and regexp_replace(customer_phone, '\D', '', 'g') = regexp_replace(trim(p_phone), '\D', '', 'g')
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(jsonb_agg(to_jsonb(oi)), '[]'::jsonb)
  into v_items
  from public.order_items oi
  where oi.order_id = v_order.id;

  return to_jsonb(v_order) || jsonb_build_object('items', v_items);
end;
$$;

grant execute on function public.lookup_order_status(text, text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.banners enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- PROFILES
drop policy if exists "profiles_read_own_or_admin" on public.profiles;
create policy "profiles_read_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid())
  with check (
    id = auth.uid()
    and (role = (select p.role from public.profiles p where p.id = auth.uid()))
  );

drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_admin_all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- CATEGORIES
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
  for select using (is_active = true or public.is_admin());

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- STORES
drop policy if exists "stores_public_read" on public.stores;
create policy "stores_public_read" on public.stores
  for select using (
    (is_approved = true and is_active = true)
    or owner_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists "stores_merchant_insert" on public.stores;
create policy "stores_merchant_insert" on public.stores
  for insert with check (
    owner_id = auth.uid() and public.is_merchant()
  );

drop policy if exists "stores_merchant_update" on public.stores;
create policy "stores_merchant_update" on public.stores
  for update using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists "stores_admin_delete" on public.stores;
create policy "stores_admin_delete" on public.stores
  for delete using (public.is_admin());

-- PRODUCTS
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select using (
    exists (
      select 1 from public.stores s
      where s.id = products.store_id
        and ((s.is_approved = true and s.is_active = true) or s.owner_id = auth.uid())
    )
    or public.is_admin()
  );

drop policy if exists "products_merchant_insert" on public.products;
create policy "products_merchant_insert" on public.products
  for insert with check (
    exists (
      select 1 from public.stores s
      where s.id = products.store_id and s.owner_id = auth.uid()
    )
    or public.is_admin()
  );

drop policy if exists "products_merchant_update" on public.products;
create policy "products_merchant_update" on public.products
  for update using (
    exists (
      select 1 from public.stores s
      where s.id = products.store_id and s.owner_id = auth.uid()
    )
    or public.is_admin()
  );

drop policy if exists "products_merchant_delete" on public.products;
create policy "products_merchant_delete" on public.products
  for delete using (
    exists (
      select 1 from public.stores s
      where s.id = products.store_id and s.owner_id = auth.uid()
    )
    or public.is_admin()
  );

-- BANNERS
drop policy if exists "banners_public_read" on public.banners;
create policy "banners_public_read" on public.banners
  for select using (is_active = true or public.is_admin());

drop policy if exists "banners_admin_all" on public.banners;
create policy "banners_admin_all" on public.banners
  for all using (public.is_admin()) with check (public.is_admin());

-- COUPONS
drop policy if exists "coupons_public_read_active" on public.coupons;
create policy "coupons_public_read_active" on public.coupons
  for select using (is_active = true or public.is_admin());

drop policy if exists "coupons_admin_all" on public.coupons;
create policy "coupons_admin_all" on public.coupons
  for all using (public.is_admin()) with check (public.is_admin());

-- ORDERS
drop policy if exists "orders_public_insert" on public.orders;
create policy "orders_public_insert" on public.orders
  for insert with check (
    user_id is null or user_id = auth.uid()
  );

drop policy if exists "orders_read_own_merchant_admin" on public.orders;
create policy "orders_read_own_merchant_admin" on public.orders
  for select using (
    user_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1
      from public.order_items oi
      join public.stores s on s.id = oi.store_id
      where oi.order_id = orders.id
        and s.owner_id = auth.uid()
    )
  );

drop policy if exists "orders_admin_or_merchant_update" on public.orders;
create policy "orders_admin_or_merchant_update" on public.orders
  for update using (
    public.is_admin()
    or exists (
      select 1
      from public.order_items oi
      join public.stores s on s.id = oi.store_id
      where oi.order_id = orders.id
        and s.owner_id = auth.uid()
    )
  );

drop policy if exists "orders_admin_delete" on public.orders;
create policy "orders_admin_delete" on public.orders
  for delete using (public.is_admin());

-- ORDER ITEMS
drop policy if exists "order_items_public_insert" on public.order_items;
create policy "order_items_public_insert" on public.order_items
  for insert with check (true);

drop policy if exists "order_items_read_own_merchant_admin" on public.order_items;
create policy "order_items_read_own_merchant_admin" on public.order_items
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
    or exists (
      select 1 from public.stores s
      where s.id = order_items.store_id and s.owner_id = auth.uid()
    )
  );

drop policy if exists "order_items_merchant_update" on public.order_items;
create policy "order_items_merchant_update" on public.order_items
  for update using (
    public.is_admin()
    or exists (
      select 1 from public.stores s
      where s.id = order_items.store_id and s.owner_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 9. STORAGE BUCKET (product & store image uploads)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('marketplace', 'marketplace', true)
on conflict (id) do nothing;

drop policy if exists "marketplace_public_read" on storage.objects;
create policy "marketplace_public_read" on storage.objects
  for select using (bucket_id = 'marketplace');

drop policy if exists "marketplace_auth_upload" on storage.objects;
create policy "marketplace_auth_upload" on storage.objects
  for insert with check (
    bucket_id = 'marketplace' and auth.role() = 'authenticated'
  );

drop policy if exists "marketplace_owner_update" on storage.objects;
create policy "marketplace_owner_update" on storage.objects
  for update using (
    bucket_id = 'marketplace' and (owner = auth.uid() or public.is_admin())
  );

drop policy if exists "marketplace_owner_delete" on storage.objects;
create policy "marketplace_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'marketplace' and (owner = auth.uid() or public.is_admin())
  );

-- ----------------------------------------------------------------------------
-- 10. HOW TO PROMOTE YOUR ADMIN ACCOUNT (run after registering your email):
-- update public.profiles set role = 'admin' where email = 'your-email@example.com';
-- ----------------------------------------------------------------------------
