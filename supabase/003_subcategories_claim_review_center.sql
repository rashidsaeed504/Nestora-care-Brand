-- Nestora migration 003: subcategories, attach guest orders to an account, "reviews to write" list.
-- Run once in the Supabase SQL Editor AFTER schema.sql and 002_customer_accounts_reviews.sql.
-- Do not re-run 002 after this file (place_order changes its return columns here).
-- This file itself is safe to run again.

-- =====================================================================
-- 1. Subcategories (two levels: category > subcategory)
-- =====================================================================

alter table public.categories
  add column if not exists parent_id uuid references public.categories(id) on delete restrict;

create index if not exists categories_parent_idx on public.categories (parent_id, sort_order);

-- Rules: a subcategory's parent must be a top-level category, and a category
-- that already has subcategories cannot itself become a subcategory.
create or replace function public.guard_category_parent()
returns trigger
language plpgsql
as $$
begin
  if new.parent_id is not null then
    if new.parent_id = new.id then
      raise exception 'category_parent_self';
    end if;
    if exists (select 1 from public.categories p where p.id = new.parent_id and p.parent_id is not null) then
      raise exception 'category_depth';
    end if;
    if exists (select 1 from public.categories c where c.parent_id = new.id) then
      raise exception 'category_has_children';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists categories_guard_parent on public.categories;
create trigger categories_guard_parent
  before insert or update of parent_id on public.categories
  for each row execute function public.guard_category_parent();

-- A subcategory is public only when its own flag AND its parent's flag are on.
-- (Security definer so the policy can look at the parent row without recursing into RLS.)
create or replace function public.parent_category_active(p_parent uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select p_parent is null
      or exists (select 1 from public.categories where id = p_parent and is_active);
$$;

grant execute on function public.parent_category_active(uuid) to anon, authenticated;

drop policy if exists "public reads active categories" on public.categories;
create policy "public reads active categories"
  on public.categories for select
  to anon, authenticated
  using ((is_active and public.parent_category_active(parent_id)) or public.is_admin());

-- =====================================================================
-- 2. Guest orders can be attached to an account right after ordering
-- =====================================================================
-- A guest order gets a secret claim token (returned only to the browser that placed it).
-- After signing in or signing up, that browser calls claim_order() and the order joins the
-- account's history. Orders placed while signed in are linked immediately and need no token.

alter table public.orders add column if not exists claim_token text;

drop function if exists public.place_order(text, text, text, text, text, jsonb);

create function public.place_order(
  p_customer_name text,
  p_phone         text,
  p_area          text,
  p_address       text,
  p_notes         text,
  p_items         jsonb
)
returns table (o_id uuid, o_number bigint, o_total numeric, o_claim_token text)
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
  v_uid       uuid := auth.uid();
  v_token     text;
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

  if v_uid is null then
    v_token := replace(gen_random_uuid()::text, '-', '');
  end if;

  insert into public.orders (
    user_id, claim_token, customer_name, phone, area, address, notes, subtotal, delivery_fee, total
  ) values (
    v_uid, v_token, trim(p_customer_name), trim(p_phone), trim(p_area), trim(p_address),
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

  return query select v_order_id, v_number, v_subtotal + v_fee, v_token;
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, text, text, jsonb) to anon, authenticated;

-- Attaches a guest order to the signed-in account. Works once: the token is cleared afterwards.
create or replace function public.claim_order(p_order_number bigint, p_claim_token text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;

  if p_claim_token is null or length(p_claim_token) < 16 then
    return false;
  end if;

  update public.orders
     set user_id = auth.uid(),
         claim_token = null
   where order_number = p_order_number
     and user_id is null
     and claim_token = p_claim_token;

  get diagnostics v_count = row_count;
  return v_count = 1;
end;
$$;

revoke all on function public.claim_order(bigint, text) from public, anon;
grant execute on function public.claim_order(bigint, text) to authenticated;

-- =====================================================================
-- 3. "Reviews to write": everything delivered and not reviewed yet
-- =====================================================================
-- Unlike pending_review_items() (the popup), this ignores the popup flag and the 30-day window,
-- so a customer who skipped the popup can always review later from their account.
-- One row per product (the most recent delivered order that contained it).

create or replace function public.reviewable_items()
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
  select t.order_id, t.order_number, t.product_id, t.name, t.slug, t.image, t.delivered_at
    from (
      select distinct on (p.id)
             o.id as order_id, o.order_number, p.id as product_id, p.name, p.slug,
             p.images[1] as image, o.delivered_at
        from public.orders o
        join public.order_items oi on oi.order_id = o.id
        join public.products p on p.id = oi.product_id
       where o.user_id = auth.uid()
         and o.status = 'delivered'
         and p.is_active
         and not exists (
           select 1 from public.reviews r
            where r.product_id = p.id and r.user_id = auth.uid()
         )
       order by p.id, o.delivered_at desc nulls last
    ) t
   order by t.delivered_at desc nulls last, t.name;
$$;

revoke all on function public.reviewable_items() from public, anon;
grant execute on function public.reviewable_items() to authenticated;
