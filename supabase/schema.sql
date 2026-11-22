-- Nestora storefront: Supabase schema, Row Level Security, order functions, storage rules.
-- Place this file at supabase/schema.sql and run it once, in full, in the Supabase SQL Editor
-- on a fresh project.

create extension if not exists pgcrypto;

-- =====================================================================
-- Tables
-- =====================================================================

create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(trim(name)) > 0),
  slug        text not null unique,
  description text,
  image_url   text,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.products (
  id               uuid primary key default gen_random_uuid(),
  category_id      uuid references public.categories(id) on delete set null,
  name             text not null check (length(trim(name)) > 0),
  slug             text not null unique,
  description      text,
  price            numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2) check (compare_at_price is null or compare_at_price >= price),
  stock            int not null default 0 check (stock >= 0),
  images           text[] not null default '{}',
  is_active        boolean not null default true,
  is_featured      boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index products_category_idx on public.products (category_id);
create index products_active_idx on public.products (is_active, is_featured);

-- Single-row store settings (id is always 1).
create table public.settings (
  id                  int primary key default 1 check (id = 1),
  store_open          boolean not null default true,
  same_day_cutoff     time not null default '18:00',
  delivery_fee        numeric(10,2) not null default 0 check (delivery_fee >= 0),
  free_delivery_above numeric(10,2) check (free_delivery_above is null or free_delivery_above >= 0),
  whatsapp_number     text,
  updated_at          timestamptz not null default now()
);

insert into public.settings (id) values (1);

create table public.orders (
  id             uuid primary key default gen_random_uuid(),
  order_number   bigint generated always as identity (start with 1001) unique,
  customer_name  text not null check (length(trim(customer_name)) between 2 and 100),
  phone          text not null check (phone ~ '^03[0-9]{9}$'),
  area           text not null check (length(trim(area)) between 2 and 100),
  address        text not null check (length(trim(address)) between 5 and 300),
  notes          text check (notes is null or length(notes) <= 500),
  status         text not null default 'new'
                 check (status in ('new', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled')),
  payment_method text not null default 'cod' check (payment_method in ('cod')),
  subtotal       numeric(10,2) not null check (subtotal >= 0),
  delivery_fee   numeric(10,2) not null default 0 check (delivery_fee >= 0),
  total          numeric(10,2) not null check (total >= 0),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index orders_status_idx on public.orders (status, created_at desc);
create index orders_phone_idx on public.orders (phone);

create table public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders(id) on delete cascade,
  product_id   uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price   numeric(10,2) not null check (unit_price >= 0),
  quantity     int not null check (quantity between 1 and 50),
  line_total   numeric(10,2) generated always as (unit_price * quantity) stored
);

create index order_items_order_idx on public.order_items (order_id);

-- Admin users. A row here makes an Auth user an admin.
create table public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- Helper functions and triggers
-- =====================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create trigger settings_set_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- Delivered and cancelled orders are final: their status can no longer change.
-- (This also keeps stock correct, because a cancelled order is restocked exactly once.)
create or replace function public.guard_final_status()
returns trigger
language plpgsql
as $$
begin
  if old.status in ('delivered', 'cancelled') and new.status <> old.status then
    raise exception 'order_status_final';
  end if;
  return new;
end;
$$;

create trigger orders_guard_final_status
  before update of status on public.orders
  for each row execute function public.guard_final_status();

-- When an order is cancelled, put its items back into stock.
create or replace function public.restock_on_cancel()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update public.products p
       set stock = p.stock + oi.quantity
      from public.order_items oi
     where oi.order_id = new.id
       and oi.product_id = p.id;
  end if;
  return new;
end;
$$;

create trigger orders_restock_on_cancel
  after update of status on public.orders
  for each row execute function public.restock_on_cancel();

-- =====================================================================
-- Customer-facing functions (the only way customers touch orders)
-- =====================================================================

-- Places an order. Prices and totals come from the database, never from the browser.
-- p_items example: [{"product_id": "<uuid>", "quantity": 2}, ...]
create or replace function public.place_order(
  p_customer_name text,
  p_phone         text,
  p_area          text,
  p_address       text,
  p_notes         text,
  p_items         jsonb
)
returns table (o_id uuid, o_number bigint, o_total numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_settings  public.settings%rowtype;
  v_row       record;
  v_product   public.products%rowtype;
  v_subtotal  numeric(10,2) := 0;
  v_fee       numeric(10,2) := 0;
  v_order_id  uuid;
  v_number    bigint;
begin
  select * into v_settings from public.settings where id = 1;

  if not v_settings.store_open then
    raise exception 'store_closed';
  end if;

  if p_items is null
     or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0
     or jsonb_array_length(p_items) > 50 then
    raise exception 'invalid_items';
  end if;

  -- Pass 1: merge duplicate products, validate, lock rows and add up the subtotal.
  for v_row in
    select (e->>'product_id')::uuid as pid,
           sum((e->>'quantity')::int) as qty
      from jsonb_array_elements(p_items) as e
     group by 1
     order by 1
  loop
    if v_row.qty < 1 or v_row.qty > 50 then
      raise exception 'invalid_quantity';
    end if;

    select * into v_product
      from public.products
     where id = v_row.pid and is_active
       for update;

    if not found then
      raise exception 'product_unavailable';
    end if;

    if v_product.stock < v_row.qty then
      raise exception 'insufficient_stock';
    end if;

    v_subtotal := v_subtotal + v_product.price * v_row.qty;
  end loop;

  if v_settings.free_delivery_above is not null
     and v_subtotal >= v_settings.free_delivery_above then
    v_fee := 0;
  else
    v_fee := v_settings.delivery_fee;
  end if;

  insert into public.orders (
    customer_name, phone, area, address, notes, subtotal, delivery_fee, total
  ) values (
    trim(p_customer_name), trim(p_phone), trim(p_area), trim(p_address),
    nullif(trim(p_notes), ''), v_subtotal, v_fee, v_subtotal + v_fee
  )
  returning id, order_number into v_order_id, v_number;

  -- Pass 2: write the order lines (price snapshot) and reduce stock.
  for v_row in
    select (e->>'product_id')::uuid as pid,
           sum((e->>'quantity')::int) as qty
      from jsonb_array_elements(p_items) as e
     group by 1
     order by 1
  loop
    insert into public.order_items (order_id, product_id, product_name, unit_price, quantity)
    select v_order_id, p.id, p.name, p.price, v_row.qty
      from public.products p
     where p.id = v_row.pid;

    update public.products
       set stock = stock - v_row.qty
     where id = v_row.pid;
  end loop;

  return query select v_order_id, v_number, v_subtotal + v_fee;
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, text, text, jsonb) to anon, authenticated;

-- Lets a customer look up their own order with order number + phone. Returns limited fields only.
create or replace function public.track_order(p_order_number bigint, p_phone text)
returns table (o_number bigint, o_status text, o_total numeric, o_created_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select order_number, status, total, created_at
    from public.orders
   where order_number = p_order_number
     and phone = trim(p_phone);
$$;

revoke all on function public.track_order(bigint, text) from public;
grant execute on function public.track_order(bigint, text) to anon, authenticated;

-- =====================================================================
-- Row Level Security
-- =====================================================================

alter table public.categories  enable row level security;
alter table public.products    enable row level security;
alter table public.settings    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.admins      enable row level security;

-- Categories
create policy "public reads active categories"
  on public.categories for select
  to anon, authenticated
  using (is_active or public.is_admin());

create policy "admin manages categories"
  on public.categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Products
create policy "public reads active products"
  on public.products for select
  to anon, authenticated
  using (is_active or public.is_admin());

create policy "admin manages products"
  on public.products for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Settings
create policy "public reads settings"
  on public.settings for select
  to anon, authenticated
  using (true);

create policy "admin updates settings"
  on public.settings for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Orders and order items: admin only. Customers go through place_order / track_order.
create policy "admin manages orders"
  on public.orders for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "admin manages order items"
  on public.order_items for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Admins table: an admin can see their own row. Nobody can write from the browser.
create policy "admin reads own row"
  on public.admins for select
  to authenticated
  using (user_id = auth.uid());

-- =====================================================================
-- Storage: product images (public read, admin write)
-- =====================================================================

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "public reads product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

create policy "admin uploads product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "admin updates product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "admin deletes product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- =====================================================================
-- Starter data
-- =====================================================================

insert into public.categories (name, slug, sort_order) values
  ('Mother care', 'mother-care', 1),
  ('Baby care',   'baby-care',   2);

-- After creating the owner in Authentication > Users, make them an admin:
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'OWNER_EMAIL';
