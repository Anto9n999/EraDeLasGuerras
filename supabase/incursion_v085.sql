-- v0.85 INCURSIÓN: golpe rápido a otro reino (aunque no esté conectado). Pide poco ejército (fuerza ≥ 5),
-- solo pelea contra la mitad de sus defensas (no entra al castillo), se lleva poco (4-8 % de cada recurso)
-- y NO le da tregua al otro. Espera de 3 min entre incursiones a la misma ciudad (tabla propia: no afecta a los asaltos).
create table if not exists public.era_incursiones (
  id bigint generated always as identity primary key,
  atacante uuid not null,
  objetivo uuid not null,
  exito boolean not null,
  cuando timestamptz not null default now()
);
create index if not exists era_incursiones_par on public.era_incursiones (atacante, objetivo, cuando desc);
alter table public.era_incursiones enable row level security;

create or replace function public.era_incursion(objetivo uuid, fuerza int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  yo uuid := auth.uid();
  a public.era_ciudades; v public.era_ciudades;
  f int := greatest(0, least(5000, coalesce(fuerza, 0)));
  def real; ventaja real; tirada real; exito boolean; frac real := 0;
  botin jsonb := '{}'::jsonb; r text; cant int; nueva jsonb;
  ultimo timestamptz;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if objetivo = yo then raise exception 'ERA_A_TI_MISMO'; end if;
  select * into a from public.era_ciudades where user_id = yo;
  select * into v from public.era_ciudades where user_id = objetivo for update;
  if a.user_id is null then raise exception 'ERA_SIN_CIUDAD'; end if;
  if v.user_id is null then raise exception 'ERA_NO_EXISTE'; end if;
  if f < 5 then raise exception 'ERA_SIN_EJERCITO'; end if;
  if to_regproc('public.era_hay_no_agresion') is not null and public.era_hay_no_agresion(yo, v.user_id) then raise exception 'ERA_NO_AGRESION'; end if;
  if to_regproc('public.era_misma_alianza') is not null and public.era_misma_alianza(yo, v.user_id) then raise exception 'ERA_MISMA_ALIANZA'; end if;
  if v.tregua_hasta is not null and v.tregua_hasta > now() then
    raise exception 'ERA_TREGUA:%', ceil(extract(epoch from v.tregua_hasta - now()) / 60);
  end if;
  if v.fundada > now() - interval '20 minutes' then raise exception 'ERA_NOVATO'; end if;
  if a.puntos > 300 and v.puntos * 2 < a.puntos then raise exception 'ERA_DEMASIADO_PEQUENO'; end if;
  select max(s.cuando) into ultimo from public.era_incursiones s where s.atacante = yo and s.objetivo = v.user_id;
  if ultimo is not null and ultimo > now() - interval '3 minutes' then
    raise exception 'ERA_ESPERA:%', ceil(extract(epoch from ultimo + interval '3 minutes' - now()) / 60);
  end if;
  def := v.defensa * 0.5;
  ventaja := f::real / greatest(1, f + def);
  tirada := ventaja + (random() - 0.5) * 0.3;
  exito := tirada > 0.5;
  if exito then
    frac := least(0.08, 0.04 + (tirada - 0.5) * 0.2);
    nueva := coalesce(v.riqueza, '{}'::jsonb);
    foreach r in array array['comida', 'madera', 'piedra', 'hierro', 'oro'] loop
      cant := floor(greatest(0, coalesce((v.riqueza ->> r)::numeric, 0)) * frac);
      if cant > 0 then botin := botin || jsonb_build_object(r, cant); end if;
      nueva := nueva || jsonb_build_object(r, greatest(0, coalesce((v.riqueza ->> r)::numeric, 0) - cant));
    end loop;
    update public.era_ciudades set riqueza = nueva where user_id = v.user_id;
  end if;
  insert into public.era_incursiones (atacante, objetivo, exito) values (yo, v.user_id, exito);
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
    (v.user_id, yo, a.jugador, 'defensa',
     case when exito then '🏹 Incursión en ' || v.nombre else '🛡 Has rechazado una incursión' end,
     case when exito then a.jugador || ' (' || a.nombre || ') hizo una incursión rápida en tus afueras.'
          else a.jugador || ' (' || a.nombre || ') intentó una incursión y tus defensas la rechazaron.' end,
     jsonb_build_object('exito', exito, 'perdidas', botin, 'fuerza', f, 'defensa', round(def), 'ciudad', a.nombre));
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos, aplicado) values
    (yo, v.user_id, v.jugador, 'asalto',
     case when exito then '🏹 Incursión con éxito en ' || v.nombre else '✘ Incursión rechazada en ' || v.nombre end,
     case when exito then 'Tus jinetes saquearon las afueras de ' || v.jugador || '.'
          else 'Las defensas de ' || v.jugador || ' rechazaron tu incursión.' end,
     jsonb_build_object('exito', exito, 'botin', botin, 'fuerza', f, 'defensa', round(def), 'ciudad', v.nombre), true);
  return jsonb_build_object('exito', exito, 'botin', botin, 'defensa', round(def), 'ventaja', round(ventaja::numeric, 3));
end;
$$;
revoke all on function public.era_incursion(uuid, int) from public;
grant execute on function public.era_incursion(uuid, int) to authenticated;
