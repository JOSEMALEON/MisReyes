-- ════════════════════════════════════════════════════════════════════════════
-- Mis reyes · Migración 003 · El portamazos pasa de 1 a 3 unidades
-- Conserva lo que ya se haya comprado (nunca lo reinicia).
-- ════════════════════════════════════════════════════════════════════════════

insert into public.gift_status (gift_id, quantity) values
  ('portamazos', 3)
on conflict (gift_id) do update
  set quantity  = excluded.quantity,
      purchased = least(public.gift_status.purchased, excluded.quantity),
      updated_at = now();
