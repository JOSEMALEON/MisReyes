-- ════════════════════════════════════════════════════════════════════════════
-- Mis reyes · Migración 004 · Nuevo regalo: Mazos Commander MTG (1 unidad)
-- ════════════════════════════════════════════════════════════════════════════

insert into public.gift_status (gift_id, quantity) values
  ('mazos-commander-mtg', 1)
on conflict (gift_id) do update
  set quantity  = excluded.quantity,
      purchased = least(public.gift_status.purchased, excluded.quantity),
      updated_at = now();
