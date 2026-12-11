-- ════════════════════════════════════════════════════════════════════════════
-- Mis reyes · Migración 001 · Estados de compra compartidos
--
-- Idea general:
--   · Los DATOS de los regalos (nombre, precio, foto, enlaces…) viven en el
--     repositorio (src/data/gifts.js). Los visitantes no pueden cambiarlos.
--   · Aquí solo guardamos el ESTADO de cada regalo: cuántas unidades se piden
--     y cuántas se han comprado. Se relaciona con gifts.js mediante `gift_id`.
--   · Los visitantes (rol `anon`) solo pueden LEER la tabla de estados.
--     Para modificarla deben llamar a la función RPC `update_gift_purchased`,
--     que valida cada cambio en el servidor.
-- ════════════════════════════════════════════════════════════════════════════

-- ─── 1. Tabla de estados ────────────────────────────────────────────────────
create table if not exists public.gift_status (
  -- Identificador estable del regalo (el mismo `id` que en gifts.js).
  gift_id    text primary key
             check (gift_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(gift_id) <= 60),
  -- Unidades solicitadas (los bastones son 2).
  quantity   smallint not null check (quantity between 1 and 20),
  -- Unidades ya compradas.
  purchased  smallint not null default 0,
  -- Fecha de la última modificación.
  updated_at timestamptz not null default now(),
  -- La base de datos impide cantidades negativas o superiores a lo solicitado.
  constraint gift_status_purchased_within_limits
    check (purchased >= 0 and purchased <= quantity)
);

comment on table public.gift_status is
  'Estado de compra de cada regalo. Lectura pública; escritura solo mediante update_gift_purchased().';

-- ─── 2. Historial de cambios (sin datos personales) ─────────────────────────
-- Permite al propietario revisar o revertir cambios sospechosos desde el panel
-- de Supabase. No guardamos IP, nombre ni dispositivo: solo qué cambió y cuándo.
create table if not exists public.gift_events (
  id               bigint generated always as identity primary key,
  gift_id          text not null references public.gift_status (gift_id) on delete cascade,
  purchased_before smallint not null,
  purchased_after  smallint not null,
  created_at       timestamptz not null default now()
);

create index if not exists gift_events_created_at_idx on public.gift_events (created_at desc);

comment on table public.gift_events is
  'Historial anónimo de cambios de estado. No es accesible para los visitantes.';

-- ─── 3. Row Level Security (RLS) y permisos ─────────────────────────────────
alter table public.gift_status enable row level security;
alter table public.gift_events enable row level security;

-- Quitamos cualquier permiso por defecto a los roles públicos…
revoke all on table public.gift_status from anon, authenticated;
revoke all on table public.gift_events from anon, authenticated;

-- …y concedemos únicamente la lectura de los estados.
grant select on table public.gift_status to anon, authenticated;

drop policy if exists "Lectura pública de estados" on public.gift_status;
create policy "Lectura pública de estados"
  on public.gift_status
  for select
  to anon, authenticated
  using (true);

-- gift_events no tiene políticas → con RLS activado nadie puede leerla ni
-- escribirla desde la API pública. Solo la función de abajo inserta en ella.

-- ─── 4. Función RPC: único punto de escritura ───────────────────────────────
-- Cambia la cantidad comprada de UN regalo en UNA unidad.
--
--   p_gift_id   → regalo a modificar
--   p_expected  → cantidad comprada que el visitante VE en su pantalla
--   p_new       → nueva cantidad deseada (debe diferir en ±1 de p_expected)
--
-- Control de concurrencia optimista: el UPDATE solo se aplica si la cantidad
-- actual sigue siendo `p_expected`. Si dos personas pulsan a la vez, la fila
-- queda bloqueada por la primera; la segunda vuelve a evaluar la condición,
-- no coincide y recibe `conflict` junto con el estado real.
--
-- Devuelve JSON: { ok, reason, gift_id, quantity, purchased, updated_at }
--   reason ∈ ok | conflict | not_found | rate_limited
create or replace function public.update_gift_purchased(
  p_gift_id  text,
  p_expected integer,
  p_new      integer
)
returns jsonb
language plpgsql
security definer          -- se ejecuta con permisos del propietario…
set search_path = ''      -- …pero sin poder ser engañada con otros esquemas
as $$
declare
  v_row    public.gift_status%rowtype;
  v_recent integer;
begin
  -- Validación de parámetros
  if p_gift_id is null or p_expected is null or p_new is null then
    raise exception 'Parámetros obligatorios ausentes' using errcode = '22023';
  end if;

  if abs(p_new - p_expected) <> 1 then
    raise exception 'Solo se puede cambiar una unidad cada vez' using errcode = '22023';
  end if;

  -- Freno anti-abuso global: máximo 30 cambios cada 5 minutos en toda la lista.
  select count(*) into v_recent
  from public.gift_events e
  where e.created_at > now() - interval '5 minutes';

  if v_recent >= 30 then
    select * into v_row from public.gift_status s where s.gift_id = p_gift_id;
    return jsonb_build_object(
      'ok', false, 'reason', 'rate_limited',
      'gift_id', v_row.gift_id, 'quantity', v_row.quantity,
      'purchased', v_row.purchased, 'updated_at', v_row.updated_at);
  end if;

  -- Actualización atómica con comprobación de estado esperado y de límites
  update public.gift_status s
     set purchased  = p_new,
         updated_at = now()
   where s.gift_id   = p_gift_id
     and s.purchased = p_expected
     and p_new between 0 and s.quantity
  returning s.* into v_row;

  if found then
    insert into public.gift_events (gift_id, purchased_before, purchased_after)
    values (p_gift_id, p_expected, p_new);

    return jsonb_build_object(
      'ok', true, 'reason', 'ok',
      'gift_id', v_row.gift_id, 'quantity', v_row.quantity,
      'purchased', v_row.purchased, 'updated_at', v_row.updated_at);
  end if;

  -- No se aplicó: o el regalo no existe o el estado ya había cambiado.
  select * into v_row from public.gift_status s where s.gift_id = p_gift_id;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found', 'gift_id', p_gift_id);
  end if;

  return jsonb_build_object(
    'ok', false, 'reason', 'conflict',
    'gift_id', v_row.gift_id, 'quantity', v_row.quantity,
    'purchased', v_row.purchased, 'updated_at', v_row.updated_at);
end;
$$;

comment on function public.update_gift_purchased(text, integer, integer) is
  'Único punto de escritura pública: cambia ±1 la cantidad comprada con control de concurrencia.';

-- Solo los roles de la API pueden ejecutarla (no cualquier rol de la base de datos).
revoke all on function public.update_gift_purchased(text, integer, integer) from public;
grant execute on function public.update_gift_purchased(text, integer, integer) to anon, authenticated;

-- ─── 5. Tiempo real ─────────────────────────────────────────────────────────
-- Publicamos los cambios de gift_status para que todos los navegadores abiertos
-- reciban las actualizaciones al instante (Supabase Realtime respeta RLS).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'gift_status'
  ) then
    alter publication supabase_realtime add table public.gift_status;
  end if;
end;
$$;
