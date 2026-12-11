-- ════════════════════════════════════════════════════════════════════════════
-- Mis reyes · Migración 002 · Estados iniciales de los 13 regalos (14 unidades)
--
-- Cada `gift_id` debe coincidir EXACTAMENTE con el `id` de src/data/gifts.js.
--
-- Es segura de ejecutar varias veces: si el regalo ya existe, solo actualiza
-- la cantidad solicitada y NUNCA reinicia lo que ya se ha comprado (si la nueva
-- cantidad fuese menor, la cantidad comprada se ajusta al nuevo máximo).
-- ════════════════════════════════════════════════════════════════════════════

insert into public.gift_status (gift_id, quantity) values
  ('tarp-pyrenaik',            1),
  ('portamazos',               1),
  ('mochila-forclaz-mt900',    1),
  ('tarp-solognac',            1),
  ('bastones-mt500',           2),
  ('abrigo-lana-espiga',       1),
  ('nike-air-force-1',         1),
  ('cuchillo-supervivencia',   1),
  ('new-balance-740',          1),
  ('manta-confort',            1),
  ('esterilla-forclaz-mt500',  1),
  ('aislante-hinchable-mt500', 1),
  ('sierra-nordic-pocket-saw', 1)
on conflict (gift_id) do update
  set quantity  = excluded.quantity,
      purchased = least(public.gift_status.purchased, excluded.quantity);
