-- =====================================================================
-- v0.99.375: GRAN INVASIÓN COOPERATIVA. Durante el evento global «Gran invasión saurio» (bloques de 2 h con desfase de 50 min,
-- 20 min de duración: ver src/juego/eventosGlobales.ts) cada horda rechazada suma al contador COMÚN de todo el mundo.
-- Al acabar, cada rey que ayudó cobra los tramos que se alcanzaron (por el buzón, como las caravanas). Reglas = src/juego/invasionCoop.ts.
-- El servidor no conoce el azar del evento: sólo admite aportes en los primeros 30 min de un bloque, máx. 3 por llamada y 25 por rey.
-- Se aplica con: node scripts/sql.mjs supabase/invasion_v099375.sql
-- =====================================================================
create table if not exists public.era_invasion_aporte (
  bloque bigint not null,
  user_id uuid not null references auth.users on delete cascade,
  aporte int not null default 0,
  cobrado int not null default 0,
  primary key (bloque, user_id)
);
alter table public.era_invasion_aporte enable row level security;
-- sin políticas: todo pasa por las funciones de abajo

create or replace function public.era_invasion_bloque() returns bigint
language sql stable as $$ select floor((extract(epoch from now()) * 1000 - 3000000) / 7200000)::bigint $$;
create or replace function public.era_invasion_inicio_s(b bigint) returns double precision
language sql immutable as $$ select (b * 7200000 + 3000000) / 1000.0 $$;

create or replace function public.era_invasion_aportar(bloque bigint, n int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); ahora double precision := extract(epoch from now()); fila public.era_invasion_aporte; tot bigint; k int;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if bloque <> era_invasion_bloque() or ahora - era_invasion_inicio_s(bloque) > 1800 then raise exception 'ERA_FUERA_DE_EVENTO'; end if;
  k := greatest(1, least(3, coalesce(n, 1)));
  insert into public.era_invasion_aporte (bloque, user_id, aporte) values (bloque, yo, 0) on conflict do nothing;
  update public.era_invasion_aporte a set aporte = least(25, a.aporte + k) where a.bloque = era_invasion_aportar.bloque and a.user_id = yo;
  select coalesce(sum(a.aporte), 0) into tot from public.era_invasion_aporte a where a.bloque = era_invasion_aportar.bloque;
  select * into fila from public.era_invasion_aporte a where a.bloque = era_invasion_aportar.bloque and a.user_id = yo;
  return jsonb_build_object('total', tot, 'mio', fila.aporte, 'cobrado', fila.cobrado);
end;
$$;
grant execute on function public.era_invasion_aportar(bigint, int) to authenticated;

create or replace function public.era_invasion_estado(bloque bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); tot bigint; fila public.era_invasion_aporte;
begin
  select coalesce(sum(a.aporte), 0) into tot from public.era_invasion_aporte a where a.bloque = era_invasion_estado.bloque;
  if yo is not null then select * into fila from public.era_invasion_aporte a where a.bloque = era_invasion_estado.bloque and a.user_id = yo; end if;
  return jsonb_build_object('total', tot, 'mio', coalesce(fila.aporte, 0), 'cobrado', coalesce(fila.cobrado, 0));
end;
$$;
grant execute on function public.era_invasion_estado(bigint) to anon, authenticated;

-- tramos (= TRAMOS de invasionCoop.ts): total común que hace falta y premio de cada uno
create or replace function public.era_invasion_cobrar(bloque bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); ahora double precision := extract(epoch from now()); fila public.era_invasion_aporte; tot bigint;
  metas int[] := array[10, 30, 60, 120]; oro int[] := array[400, 1200, 3000, 7000]; hierro int[] := array[0, 300, 800, 2000];
  alcanzados int := 0; i int; g jsonb := '{}'::jsonb; go int := 0; gh int := 0;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if ahora - era_invasion_inicio_s(bloque) < 1200 then raise exception 'ERA_AUN_NO'; end if;                       -- el evento dura 20 min
  if era_invasion_bloque() - bloque > 2 then raise exception 'ERA_TARDE'; end if;
  select * into fila from public.era_invasion_aporte a where a.bloque = era_invasion_cobrar.bloque and a.user_id = yo for update;
  if fila.user_id is null or fila.aporte < 1 then raise exception 'ERA_SIN_APORTE'; end if;
  select coalesce(sum(a.aporte), 0) into tot from public.era_invasion_aporte a where a.bloque = era_invasion_cobrar.bloque;
  for i in 1..4 loop if tot >= metas[i] then alcanzados := i; end if; end loop;
  if alcanzados <= fila.cobrado then return jsonb_build_object('tramos', alcanzados, 'nuevo', false); end if;
  for i in fila.cobrado + 1..alcanzados loop go := go + oro[i]; gh := gh + hierro[i]; end loop;
  g := jsonb_build_object('oro', go); if gh > 0 then g := g || jsonb_build_object('hierro', gh); end if;
  update public.era_invasion_aporte a set cobrado = alcanzados where a.bloque = era_invasion_cobrar.bloque and a.user_id = yo;
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
    (yo, yo, 'Los reinos unidos', 'sistema', '⚔ Gran invasión: botín común',
     'Entre todos los reyes repelisteis ' || tot || ' hordas (' || alcanzados || ' de 4 tramos). Tu parte llega con este envío.', jsonb_build_object('ganancia', g));
  return jsonb_build_object('tramos', alcanzados, 'nuevo', true);
end;
$$;
grant execute on function public.era_invasion_cobrar(bigint) to authenticated;
