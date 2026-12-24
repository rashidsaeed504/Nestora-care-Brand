-- Nestora migration 004: real bestsellers for the homepage.
-- Run once in the Supabase SQL Editor AFTER 002 and 003. Safe to run again.

-- Returns the ids of the best-selling products of the last 90 days, best first.
-- Only products that really sold are returned (cancelled orders do not count), and only products
-- that are active and in stock. If fewer rows come back than needed, the homepage must not pad the
-- list or call other products "bestsellers" (see the addendum). Only ids are exposed, no sales numbers.
create or replace function public.get_bestsellers(p_limit int default 8)
returns table (product_id uuid)
language sql
stable
security definer
set search_path = public
as $$
  select p.id
    from public.products p
    join public.order_items oi on oi.product_id = p.id
    join public.orders o on o.id = oi.order_id
   where p.is_active
     and p.stock > 0
     and o.status <> 'cancelled'
     and o.created_at > now() - interval '90 days'
   group by p.id
   order by sum(oi.quantity) desc, max(o.created_at) desc
   limit least(greatest(coalesce(p_limit, 8), 1), 24);
$$;

revoke all on function public.get_bestsellers(int) from public;
grant execute on function public.get_bestsellers(int) to anon, authenticated;
