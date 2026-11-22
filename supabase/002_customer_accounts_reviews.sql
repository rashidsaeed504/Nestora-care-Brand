-- Nestora migration 002: customer accounts, order history and tracking, verified-purchase reviews.
-- Run once in the Supabase SQL Editor AFTER supabase/schema.sql. Safe to run again (idempotent where possible).

-- =====================================================================
-- 1. Orders: link to the customer account, delivery timestamps, review popup flag
-- =====================================================================

alter table public.orders
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists confirmed_at timestamptz,
  add column if not exists out_for_delivery_at timestamptz,
  add column if not exists delivered_at timestamptz,
  add column if not exists cancelled_at timestamptz,
  add column if not exists review_prompt_seen_at timestamptz;

create index if not exists orders_user_idx on public.orders (user_id, created_at desc);

-- Stamp the time each status was reached (drives the tracking timeline and the review popup).
create or replace function public.stamp_order_status_times()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'confirmed' then
      new.confirmed_at := now();
    elsif new.status = 'out_for_delivery' then
      new.out_for_delivery_at := now();
    elsif new.status = 'delivered' then
      new.delivered_at := now();
    elsif new.status = 'cancelled' then
      new.cancelled_at := now();
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_stamp_status_times on public.orders;
create trigger orders_stamp_status_times
  before update of status on public.orders
  for each row execute function public.stamp_order_status_times();

-- =====================================================================
-- 2. place_order: same as before, but remembers who placed the order (null for guests)
-- =====================================================================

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
    user_id, customer_name, phone, area, address, notes, subtotal, delivery_fee, total
  ) values (
    auth.uid(), trim(p_customer_name), trim(p_phone), trim(p_area), trim(p_address),
    nullif(trim(p_notes), ''), v_subtotal, v_fee, v_subtotal + v_fee
  )
  returning id, order_number into v_order_id, v_number;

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

-- =====================================================================
-- 3. Customer profiles (prefill checkout)
-- =====================================================================

create table if not exists public.customer_profiles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  full_name  text check (full_name is null or length(trim(full_name)) between 2 and 100),
  phone      text check (phone is null or phone ~ '^03[0-9]{9}$'),
  area       text check (area is null or length(area) <= 100),
  address    text check (address is null or length(address) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists customer_profiles_set_updated_at on public.customer_profiles;
create trigger customer_profiles_set_updated_at
  before update on public.customer_profiles
  for each row execute function public.set_updated_at();

alter table public.customer_profiles enable row level security;

drop policy if exists "customer manages own profile" on public.customer_profiles;
create policy "customer manages own profile"
  on public.customer_profiles for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- =====================================================================
-- 4. Customers can read their own orders (history + tracking)
-- =====================================================================

drop policy if exists "customer reads own orders" on public.orders;
create policy "customer reads own orders"
  on public.orders for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "customer reads own order items" on public.order_items;
create policy "customer reads own order items"
  on public.order_items for select
  to authenticated
  using (exists (
    select 1 from public.orders o
     where o.id = order_items.order_id and o.user_id = auth.uid()
  ));

-- Live status updates for the tracking page (Realtime respects the policies above).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
     ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end
$$;

-- =====================================================================
-- 5. Reviews (only customers who received the product can write one)
-- =====================================================================

create table if not exists public.reviews (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products(id) on delete cascade,
  user_id       uuid not null references auth.users(id) on delete cascade,
  order_id      uuid references public.orders(id) on delete set null,
  rating        int  not null check (rating between 1 and 5),
  title         text check (title is null or length(title) <= 100),
  body          text check (body is null or length(body) <= 1000),
  reviewer_name text not null,
  is_visible    boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (product_id, user_id)
);

create index if not exists reviews_product_idx on public.reviews (product_id, created_at desc);

drop trigger if exists reviews_set_updated_at on public.reviews;
create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

alter table public.reviews enable row level security;

-- There is deliberately NO insert/update policy for customers: reviews are written only
-- through submit_review(), which checks that the product was delivered to this user.
drop policy if exists "public reads visible reviews" on public.reviews;
create policy "public reads visible reviews"
  on public.reviews for select
  to anon, authenticated
  using (is_visible);

drop policy if exists "customer reads own reviews" on public.reviews;
create policy "customer reads own reviews"
  on public.reviews for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "customer deletes own review" on public.reviews;
create policy "customer deletes own review"
  on public.reviews for delete
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "admin manages reviews" on public.reviews;
create policy "admin manages reviews"
  on public.reviews for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Star rating summary per product (visible reviews only).
create or replace view public.product_review_stats as
  select product_id,
         round(avg(rating)::numeric, 2) as rating_avg,
         count(*)::int                  as rating_count
    from public.reviews
   where is_visible
   group by product_id;

grant select on public.product_review_stats to anon, authenticated;

-- Has the signed-in customer received this product? (UI uses it to show or hide the review form.)
create or replace function public.has_purchased(p_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.orders o
      join public.order_items oi on oi.order_id = o.id
     where o.user_id = auth.uid()
       and o.status = 'delivered'
       and oi.product_id = p_product_id
  );
$$;

revoke all on function public.has_purchased(uuid) from public;
grant execute on function public.has_purchased(uuid) to anon, authenticated;

-- Creates or edits the signed-in customer's review of a product they received.
create or replace function public.submit_review(
  p_product_id uuid,
  p_rating     int,
  p_title      text,
  p_body       text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_order public.orders%rowtype;
  v_clean text;
  v_first text;
  v_last  text;
  v_name  text;
  v_id    uuid;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'invalid_rating';
  end if;

  select o.* into v_order
    from public.orders o
    join public.order_items oi on oi.order_id = o.id
   where o.user_id = v_uid
     and o.status = 'delivered'
     and oi.product_id = p_product_id
   order by o.delivered_at desc nulls last
   limit 1;

  if not found then
    raise exception 'not_purchased';
  end if;

  -- Public name: first name + last initial, for example "Ayesha K."
  v_clean := regexp_replace(trim(v_order.customer_name), '\s+', ' ', 'g');
  v_first := split_part(v_clean, ' ', 1);
  v_last  := split_part(v_clean, ' ', 2);
  v_name  := v_first;
  if v_last <> '' then
    v_name := v_first || ' ' || upper(left(v_last, 1)) || '.';
  end if;

  insert into public.reviews (product_id, user_id, order_id, rating, title, body, reviewer_name)
  values (p_product_id, v_uid, v_order.id, p_rating,
          nullif(trim(p_title), ''), nullif(trim(p_body), ''), v_name)
  on conflict (product_id, user_id) do update
     set rating = excluded.rating,
         title  = excluded.title,
         body   = excluded.body
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.submit_review(uuid, int, text, text) from public, anon;
grant execute on function public.submit_review(uuid, int, text, text) to authenticated;

-- =====================================================================
-- 6. Review popup after delivery
-- =====================================================================

-- Products from delivered orders (last 30 days) that the customer has not reviewed yet,
-- for orders whose popup has not been dismissed. The UI shows the popup when this returns rows.
create or replace function public.pending_review_items()
returns table (
  r_order_id     uuid,
  r_order_number bigint,
  r_product_id   uuid,
  r_product_name text,
  r_product_slug text,
  r_image        text,
  r_delivered_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select o.id, o.order_number, p.id, p.name, p.slug, p.images[1], o.delivered_at
    from public.orders o
    join public.order_items oi on oi.order_id = o.id
    join public.products p on p.id = oi.product_id
   where o.user_id = auth.uid()
     and o.status = 'delivered'
     and o.review_prompt_seen_at is null
     and o.delivered_at > now() - interval '30 days'
     and p.is_active
     and not exists (
       select 1 from public.reviews r
        where r.product_id = p.id and r.user_id = auth.uid()
     )
   order by o.delivered_at desc, p.name;
$$;

revoke all on function public.pending_review_items() from public, anon;
grant execute on function public.pending_review_items() to authenticated;

-- Call when the customer closes the popup (or finishes reviewing) so it does not appear again.
create or replace function public.mark_review_prompt_seen(p_order_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.orders
     set review_prompt_seen_at = now()
   where id = p_order_id
     and user_id = auth.uid();
$$;

revoke all on function public.mark_review_prompt_seen(uuid) from public, anon;
grant execute on function public.mark_review_prompt_seen(uuid) to authenticated;
