-- =====================================================================
-- v0.19: PvP COMPLETO. Asaltos a reinos SIN CONEXIÓN (los resuelve el servidor), tregua tras ser saqueado,
-- límite por puntos (los grandes no abusan de los pequeños), buzón (informes + mensajes) y clasificación.
-- =====================================================================
alter table public.era_ciudades add column if not exists puntos int not null default 0;
alter table public.era_ciudades add column if not exists defensa int not null default 20;
alter table public.era_ciudades add column if not exists riqueza jsonb not null default '{}'::jsonb;
alter table public.era_ciudades add column if not exists tregua_hasta timestamptz;
alter table public.era_ciudades add column if not exists era int not null default 1;

create table if not exists public.era_buzon (
  id bigserial primary key,
  para uuid not null references auth.users on delete cascade,
  de uuid references auth.users on delete set null,
  de_nombre text not null default '',
  tipo text not null check (tipo in ('mensaje', 'asalto', 'defensa', 'sistema')),
  titulo text not null check (char_length(titulo) <= 80),
  texto text not null default '' check (char_length(texto) <= 600),
  datos jsonb not null default '{}'::jsonb,
  leido boolean not null default false,
  aplicado boolean not null default false,
  creado timestamptz not null default now()
);
create index if not exists era_buzon_para on public.era_buzon (para, creado desc);
alter table public.era_buzon enable row level security;
drop policy if exists era_buzon_ver on public.era_buzon;
create policy era_buzon_ver on public.era_buzon for select using (auth.uid() = para);
drop policy if exists era_buzon_marcar on public.era_buzon;
create policy era_buzon_marcar on public.era_buzon for update using (auth.uid() = para) with check (auth.uid() = para);
drop policy if exists era_buzon_borrar on public.era_buzon;
create policy era_buzon_borrar on public.era_buzon for delete using (auth.uid() = para);
grant select, update, delete on public.era_buzon to authenticated;

-- registro de asaltos (solo lo tocan las funciones)
create table if not exists public.era_asaltos (
  id bigserial primary key,
  atacante uuid not null,
  objetivo uuid not null,
  exito boolean not null,
  cuando timestamptz not null default now()
);
create index if not exists era_asaltos_ataq on public.era_asaltos (atacante, objetivo, cuando desc);
alter table public.era_asaltos enable row level security;

-- mensaje a otro rey (máx. 6 por minuto)
create or replace function public.era_enviar_mensaje(destino uuid, titulo text, texto text) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); nom text;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if destino = yo then raise exception 'ERA_A_TI_MISMO'; end if;
  if (select count(*) from public.era_buzon where de = yo and tipo = 'mensaje' and creado > now() - interval '1 minute') >= 6 then
    raise exception 'ERA_DEMASIADOS_MENSAJES';
  end if;
  select jugador into nom from public.era_ciudades where user_id = yo;
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto)
  values (destino, yo, coalesce(nom, 'Un rey'), 'mensaje', left(coalesce(titulo, ''), 80), left(coalesce(texto, ''), 600));
end;
$$;
grant execute on function public.era_enviar_mensaje(uuid, text, text) to authenticated;

-- ASALTO a un reino sin conexión. El atacante manda su fuerza; el servidor usa la defensa y la riqueza
-- PUBLICADAS del defensor, tira la suerte, limita el botín y deja el informe en el buzón de los dos.
create or replace function public.era_asaltar(objetivo uuid, fuerza int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  yo uuid := auth.uid();
  a public.era_ciudades; v public.era_ciudades;
  f int := greatest(0, least(5000, coalesce(fuerza, 0)));
  ventaja real; tirada real; exito boolean; frac real := 0;
  botin jsonb := '{}'::jsonb; r text; cant int; nueva jsonb := '{}'::jsonb;
  ultimo timestamptz;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if objetivo = yo then raise exception 'ERA_A_TI_MISMO'; end if;
  select * into a from public.era_ciudades where user_id = yo;
  select * into v from public.era_ciudades where user_id = objetivo for update;
  if a.user_id is null then raise exception 'ERA_SIN_CIUDAD'; end if;
  if v.user_id is null then raise exception 'ERA_NO_EXISTE'; end if;
  if f < 10 then raise exception 'ERA_SIN_EJERCITO'; end if;
  if to_regproc('public.era_hay_no_agresion') is not null and public.era_hay_no_agresion(yo, v.user_id) then raise exception 'ERA_NO_AGRESION'; end if;
  if to_regproc('public.era_misma_alianza') is not null and public.era_misma_alianza(yo, v.user_id) then raise exception 'ERA_MISMA_ALIANZA'; end if;
  if v.tregua_hasta is not null and v.tregua_hasta > now() then
    raise exception 'ERA_TREGUA:%', ceil(extract(epoch from v.tregua_hasta - now()) / 60);
  end if;
  if v.fundada > now() - interval '20 minutes' then raise exception 'ERA_NOVATO'; end if;
  -- límite: no se puede asaltar a quien tenga menos de la mitad de tus puntos (salvo si los dos sois pequeños)
  if a.puntos > 300 and v.puntos * 2 < a.puntos then raise exception 'ERA_DEMASIADO_PEQUENO'; end if;
  select max(s.cuando) into ultimo from public.era_asaltos s where s.atacante = yo and s.objetivo = v.user_id;
  if ultimo is not null and ultimo > now() - interval '10 minutes' then
    raise exception 'ERA_ESPERA:%', ceil(extract(epoch from ultimo + interval '10 minutes' - now()) / 60);
  end if;
  ventaja := f::real / greatest(1, f + v.defensa);
  tirada := ventaja + (random() - 0.5) * 0.3;
  exito := tirada > 0.5;
  if exito then
    frac := least(0.25, 0.08 + (tirada - 0.5) * 0.6);
    foreach r in array array['comida', 'madera', 'piedra', 'hierro', 'oro'] loop
      cant := floor(greatest(0, coalesce((v.riqueza ->> r)::numeric, 0)) * frac);
      if cant > 0 then botin := botin || jsonb_build_object(r, cant); end if;
      nueva := nueva || jsonb_build_object(r, greatest(0, coalesce((v.riqueza ->> r)::numeric, 0) - cant));
    end loop;
    update public.era_ciudades set tregua_hasta = now() + interval '2 hours', riqueza = nueva where user_id = v.user_id;
  end if;
  insert into public.era_asaltos (atacante, objetivo, exito) values (yo, v.user_id, exito);
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
    (v.user_id, yo, a.jugador, 'defensa',
     case when exito then '⚔ Han saqueado ' || v.nombre else '🛡 Has rechazado un asalto' end,
     case when exito then a.jugador || ' (' || a.nombre || ') asaltó tu ciudad mientras no estabas.'
          else a.jugador || ' (' || a.nombre || ') intentó asaltar tu ciudad y tus defensas aguantaron.' end,
     jsonb_build_object('exito', exito, 'perdidas', botin, 'fuerza', f, 'defensa', v.defensa, 'ciudad', a.nombre));
  -- el atacante cobra al momento (lo devuelve la función): su informe ya nace aplicado
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos, aplicado) values
    (yo, v.user_id, v.jugador, 'asalto',
     case when exito then '⚔ Victoria en ' || v.nombre else '✘ Derrota en ' || v.nombre end,
     case when exito then 'Tus tropas saquearon la ciudad de ' || v.jugador || '.'
          else 'Las defensas de ' || v.jugador || ' rechazaron a tus tropas.' end,
     jsonb_build_object('exito', exito, 'botin', botin, 'fuerza', f, 'defensa', v.defensa, 'ciudad', v.nombre), true);
  return jsonb_build_object('exito', exito, 'botin', botin, 'defensa', v.defensa, 'ventaja', round(ventaja::numeric, 3));
end;
$$;
grant execute on function public.era_asaltar(uuid, int) to authenticated;
