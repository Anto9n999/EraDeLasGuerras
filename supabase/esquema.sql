-- Era de las Guerras · esquema de Supabase (v0.6, online I).
-- Desde v0.17 va en su PROPIO proyecto gratuito «EraDeLasGuerras» (lnhuvgfnlydddorzuvzm, eu-central-1).
-- Las tablas siguen con el prefijo era_. Sin confirmación de correo (Auth → mailer_autoconfirm).
-- Se puede ejecutar varias veces sin romper nada (SQL Editor → Run, o la Management API).

-- ---------- Partida completa de cada jugador (solo la ve y la cambia su dueño) ----------
create table if not exists public.era_partidas (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  datos jsonb not null,
  version int not null default 2,
  actualizado timestamptz not null default now(),
  check (pg_column_size(datos) < 400000)
);
alter table public.era_partidas enable row level security;
drop policy if exists "era partidas: todo sobre la propia" on public.era_partidas;
create policy "era partidas: todo sobre la propia" on public.era_partidas
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- Ciudades del mundo compartido (las ve todo el mundo, cada uno cambia la suya) ----------
create table if not exists public.era_ciudades (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  jugador text not null check (char_length(jugador) between 1 and 20),
  nombre text not null check (char_length(nombre) between 1 and 24),
  x real not null check (x >= 0 and x < 16384),
  y real not null check (y >= 0 and y < 16384),
  nivel int not null default 1 check (nivel between 1 and 99),
  radio real not null default 14 check (radio between 1 and 60),
  edificios jsonb not null default '[]'::jsonb check (jsonb_typeof(edificios) = 'array' and jsonb_array_length(edificios) <= 400),
  fundada timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
alter table public.era_ciudades enable row level security;
drop policy if exists "era ciudades: verlas todas" on public.era_ciudades;
create policy "era ciudades: verlas todas" on public.era_ciudades for select using (true);
drop policy if exists "era ciudades: crear la propia" on public.era_ciudades;
create policy "era ciudades: crear la propia" on public.era_ciudades for insert with check (auth.uid() = user_id);
drop policy if exists "era ciudades: cambiar la propia" on public.era_ciudades;
create policy "era ciudades: cambiar la propia" on public.era_ciudades
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "era ciudades: borrar la propia" on public.era_ciudades;
create policy "era ciudades: borrar la propia" on public.era_ciudades for delete using (auth.uid() = user_id);

-- ---------- Nadie funda encima ni demasiado cerca de otra ciudad ----------
-- Distancia mínima entre castillos: 480 casillas (v1.8; antes 60) (= src/juego/vecinos.ts DIST_MIN). Con territorio máximo 23,
-- los territorios nunca se tocan. El candado evita que dos jugadores funden a la vez en el mismo sitio.
create or replace function public.era_ciudad_lejos()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  otra text;
begin
  perform pg_advisory_xact_lock(424242);
  select c.nombre into otra
    from public.era_ciudades c
   where c.user_id <> new.user_id
     and (c.x - new.x) ^ 2 + (c.y - new.y) ^ 2 < 480 ^ 2
   limit 1;
  if otra is not null then
    raise exception 'ERA_DEMASIADO_CERCA:%', otra using errcode = 'P0001';
  end if;
  new.actualizado := now();
  return new;
end;
$$;
drop trigger if exists era_ciudad_lejos on public.era_ciudades;
create trigger era_ciudad_lejos
  before insert or update on public.era_ciudades
  for each row execute function public.era_ciudad_lejos();

-- =====================================================================
-- v0.16: semilla del mundo compartida. Solo la cuenta del administrador
-- (el creador del juego) puede cambiarla: así «resetea el mapa» para todos.
-- Al cambiarla se borran también las ciudades publicadas (el mapa es otro).
-- =====================================================================
create table if not exists public.era_mundo (
  id int primary key default 1 check (id = 1),
  semilla bigint not null default 20261212,
  actualizado timestamptz not null default now()
);
insert into public.era_mundo (id) values (1) on conflict (id) do nothing;
alter table public.era_mundo enable row level security;
drop policy if exists era_mundo_leer on public.era_mundo;
create policy era_mundo_leer on public.era_mundo for select using (true);
drop policy if exists era_mundo_admin on public.era_mundo;
create policy era_mundo_admin on public.era_mundo for update
  using ((auth.jwt() ->> 'email') = 'andreuplca@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'andreuplca@gmail.com');

create or replace function public.era_nuevo_mundo(nueva bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.jwt() ->> 'email', '') <> 'andreuplca@gmail.com' then
    raise exception 'Solo el administrador puede resetear el mapa';
  end if;
  update public.era_mundo set semilla = nueva, actualizado = now() where id = 1;
  delete from public.era_ciudades where true; -- «where true»: Supabase (pg_safeupdate) rechaza DELETE sin WHERE
end;
$$;
grant execute on function public.era_nuevo_mundo(bigint) to authenticated;

-- =====================================================================
-- v0.17: mapa de 16384 × 16384 (los límites viejos eran 4096 × 2560) y permisos de la API.
-- Los proyectos nuevos de Supabase ya no dan SELECT/INSERT… a anon/authenticated por defecto:
-- sin estos GRANT las políticas no sirven de nada (la API responde vacío o «permission denied»).
-- =====================================================================
alter table public.era_ciudades drop constraint if exists era_ciudades_x_check;
alter table public.era_ciudades drop constraint if exists era_ciudades_y_check;
alter table public.era_ciudades add constraint era_ciudades_x_check check (x >= 0 and x < 16384);
alter table public.era_ciudades add constraint era_ciudades_y_check check (y >= 0 and y < 16384);
grant select, insert, update, delete on public.era_partidas to authenticated;
grant select on public.era_ciudades to anon, authenticated;
grant insert, update, delete on public.era_ciudades to authenticated;
grant select on public.era_mundo to anon, authenticated;
grant update on public.era_mundo to authenticated;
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
-- =====================================================================
-- v0.20: TRATADOS (no agresión, tributo) y CARAVANAS de comercio que viajan por el mapa (y se pueden asaltar).
-- Las ganancias llegan como cartas 'sistema' del buzón con datos.ganancia: el cliente las cobra UNA vez (aplicado).
-- =====================================================================
create table if not exists public.era_tratados (
  id bigserial primary key,
  a uuid not null references auth.users on delete cascade,      -- quien lo propone
  b uuid not null references auth.users on delete cascade,      -- quien lo acepta
  tipo text not null check (tipo in ('no-agresion', 'tributo')),
  estado text not null default 'propuesto' check (estado in ('propuesto', 'activo')),
  datos jsonb not null default '{}'::jsonb,                     -- tributo: { paga: uuid, recurso, cantidad (por hora) }
  creado timestamptz not null default now(),
  ultimo_pago timestamptz
);
create index if not exists era_tratados_a on public.era_tratados (a);
create index if not exists era_tratados_b on public.era_tratados (b);
alter table public.era_tratados enable row level security;
drop policy if exists era_tratados_ver on public.era_tratados;
create policy era_tratados_ver on public.era_tratados for select using (auth.uid() = a or auth.uid() = b);
grant select on public.era_tratados to authenticated;

create or replace function public.era_nombre(u uuid) returns text
language sql security definer set search_path = public stable as $$
  select coalesce((select jugador from public.era_ciudades where user_id = u), 'Un rey');
$$;

create or replace function public.era_proponer_tratado(destino uuid, tipo text, datos jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); nid bigint; d jsonb := '{}'::jsonb; cant int;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if destino = yo then raise exception 'ERA_A_TI_MISMO'; end if;
  if tipo not in ('no-agresion', 'tributo') then raise exception 'ERA_TIPO'; end if;
  if exists (select 1 from public.era_tratados t where t.tipo = era_proponer_tratado.tipo
             and ((t.a = yo and t.b = destino) or (t.a = destino and t.b = yo))) then
    raise exception 'ERA_YA_HAY_TRATADO';
  end if;
  if tipo = 'tributo' then
    cant := greatest(1, least(500, coalesce((datos ->> 'cantidad')::int, 0)));
    if coalesce(datos ->> 'recurso', '') not in ('comida', 'madera', 'piedra', 'hierro', 'oro') then raise exception 'ERA_RECURSO'; end if;
    -- paga: 'yo' (ofrezco pagar) o 'el' (le pido que me pague)
    d := jsonb_build_object('paga', case when datos ->> 'paga' = 'el' then destino else yo end, 'recurso', datos ->> 'recurso', 'cantidad', cant);
  end if;
  insert into public.era_tratados (a, b, tipo, datos) values (yo, destino, tipo, d) returning id into nid;
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
    (destino, yo, era_nombre(yo), 'sistema', '📜 Propuesta de tratado',
     era_nombre(yo) || ' te propone un tratado de ' || case when tipo = 'tributo' then 'TRIBUTO' else 'NO AGRESIÓN' end || '. Respóndele en Reinos → Tratados.',
     jsonb_build_object('tratado', nid));
  return nid;
end;
$$;
grant execute on function public.era_proponer_tratado(uuid, text, jsonb) to authenticated;

create or replace function public.era_responder_tratado(tratado bigint, acepta boolean) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); t public.era_tratados;
begin
  select * into t from public.era_tratados where id = tratado;
  if t.id is null or t.b <> yo or t.estado <> 'propuesto' then raise exception 'ERA_NO_EXISTE'; end if;
  if acepta then update public.era_tratados set estado = 'activo', ultimo_pago = now() where id = tratado;
  else delete from public.era_tratados where id = tratado; end if;
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto) values
    (t.a, yo, era_nombre(yo), 'sistema', case when acepta then '📜 Tratado aceptado' else '📜 Tratado rechazado' end,
     era_nombre(yo) || case when acepta then ' acepta' else ' rechaza' end || ' tu tratado de ' || case when t.tipo = 'tributo' then 'tributo.' else 'no agresión.' end);
end;
$$;
grant execute on function public.era_responder_tratado(bigint, boolean) to authenticated;

create or replace function public.era_romper_tratado(tratado bigint) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); t public.era_tratados; otro uuid;
begin
  select * into t from public.era_tratados where id = tratado;
  if t.id is null or (t.a <> yo and t.b <> yo) then raise exception 'ERA_NO_EXISTE'; end if;
  otro := case when t.a = yo then t.b else t.a end;
  delete from public.era_tratados where id = tratado;
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto) values
    (otro, yo, era_nombre(yo), 'sistema', '📜 Tratado roto',
     era_nombre(yo) || ' ha roto vuestro tratado de ' || case when t.tipo = 'tributo' then 'tributo.' else 'no agresión.' end);
end;
$$;
grant execute on function public.era_romper_tratado(bigint) to authenticated;

-- el que paga un tributo lo liquida (máx. 24 h atrasadas): devuelve lo que se le descuenta
create or replace function public.era_pagar_tributo(tratado bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); t public.era_tratados; horas int; total int; cobra uuid;
begin
  select * into t from public.era_tratados where id = tratado for update;
  if t.id is null or t.tipo <> 'tributo' or t.estado <> 'activo' or (t.datos ->> 'paga')::uuid <> yo then raise exception 'ERA_NO_EXISTE'; end if;
  horas := least(24, floor(extract(epoch from now() - coalesce(t.ultimo_pago, t.creado)) / 3600));
  if horas < 1 then return '{}'::jsonb; end if;
  total := horas * (t.datos ->> 'cantidad')::int;
  cobra := case when t.a = yo then t.b else t.a end;
  update public.era_tratados set ultimo_pago = coalesce(ultimo_pago, creado) + make_interval(hours => horas) where id = tratado;
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
    (cobra, yo, era_nombre(yo), 'sistema', '💰 Tributo recibido', era_nombre(yo) || ' te paga su tributo (' || horas || ' h).',
     jsonb_build_object('ganancia', jsonb_build_object(t.datos ->> 'recurso', total)));
  return jsonb_build_object(t.datos ->> 'recurso', total);
end;
$$;
grant execute on function public.era_pagar_tributo(bigint) to authenticated;

-- la NO AGRESIÓN impide asaltar (se comprueba también en era_asaltar)
create or replace function public.era_hay_no_agresion(x uuid, y uuid) returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.era_tratados t where t.tipo = 'no-agresion' and t.estado = 'activo'
                 and ((t.a = x and t.b = y) or (t.a = y and t.b = x)));
$$;

-- ---------- CARAVANAS ----------
create table if not exists public.era_caravanas (
  id bigserial primary key,
  de uuid not null references auth.users on delete cascade,
  para uuid not null references auth.users on delete cascade,
  de_nombre text not null default '', para_nombre text not null default '',
  x0 real not null, y0 real not null, x1 real not null, y1 real not null,
  salida timestamptz not null default now(),
  llegada timestamptz not null,
  carga jsonb not null default '{}'::jsonb,
  asaltada boolean not null default false
);
alter table public.era_caravanas enable row level security;
drop policy if exists era_caravanas_ver on public.era_caravanas;
create policy era_caravanas_ver on public.era_caravanas for select using (true);
grant select on public.era_caravanas to anon, authenticated;

-- envía una caravana a la ciudad de otro rey: tarda 1,2 s por casilla (mín. 1 min). Carga máx. 3000 en total.
create or replace function public.era_enviar_caravana(destino uuid, carga jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); a public.era_ciudades; b public.era_ciudades; c jsonb := '{}'::jsonb; r text; v int; tot int := 0; dist real; nid bigint; lleg timestamptz;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if destino = yo then raise exception 'ERA_A_TI_MISMO'; end if;
  select * into a from public.era_ciudades where user_id = yo;
  select * into b from public.era_ciudades where user_id = destino;
  if a.user_id is null then raise exception 'ERA_SIN_CIUDAD'; end if;
  if b.user_id is null then raise exception 'ERA_NO_EXISTE'; end if;
  if (select count(*) from public.era_caravanas where de = yo) >= 3 then raise exception 'ERA_DEMASIADAS_CARAVANAS'; end if;
  foreach r in array array['comida', 'madera', 'piedra', 'hierro', 'oro'] loop
    v := greatest(0, coalesce((carga ->> r)::int, 0));
    if v > 0 then c := c || jsonb_build_object(r, v); tot := tot + v; end if;
  end loop;
  if tot <= 0 then raise exception 'ERA_CARGA_VACIA'; end if;
  if tot > 3000 then raise exception 'ERA_CARGA_GRANDE'; end if;
  dist := sqrt((a.x - b.x) ^ 2 + (a.y - b.y) ^ 2);
  if (carga ->> 'camino') = '1' then dist := dist * 0.5; end if; -- v0.99.525: hay camino real entre las dos ciudades
  lleg := now() + make_interval(secs => greatest(60, dist * 1.2));
  insert into public.era_caravanas (de, para, de_nombre, para_nombre, x0, y0, x1, y1, llegada, carga)
  values (yo, destino, a.jugador, b.jugador, a.x, a.y + 2, b.x, b.y + 2, lleg, c) returning id into nid;
  return jsonb_build_object('id', nid, 'llegada', lleg, 'carga', c);
end;
$$;
grant execute on function public.era_enviar_caravana(uuid, jsonb) to authenticated;

-- cualquiera puede «entregar» las caravanas que ya llegaron: el destinatario recibe la carga por el buzón
create or replace function public.era_entregar_caravanas() returns int
language plpgsql security definer set search_path = public as $$
declare k public.era_caravanas; n int := 0;
begin
  for k in select * from public.era_caravanas where llegada <= now() for update skip locked loop
    insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
      (k.para, k.de, k.de_nombre, 'sistema', '🐪 Ha llegado una caravana',
       'La caravana de ' || k.de_nombre || ' ha llegado a tu ciudad' || case when k.asaltada then ' (la asaltaron por el camino).' else '.' end,
       jsonb_build_object('ganancia', k.carga));
    insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto) values
      (k.de, k.para, k.para_nombre, 'sistema', '🐪 Caravana entregada', 'Tu caravana ha llegado a la ciudad de ' || k.para_nombre || '.');
    delete from public.era_caravanas where id = k.id;
    n := n + 1;
  end loop;
  return n;
end;
$$;
grant execute on function public.era_entregar_caravanas() to anon, authenticated;

-- asaltar una caravana ajena por el camino: se lleva la mitad de la carga (una vez por caravana)
create or replace function public.era_asaltar_caravana(caravana bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); k public.era_caravanas; botin jsonb := '{}'::jsonb; resto jsonb := '{}'::jsonb; r text; v int;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  select * into k from public.era_caravanas where id = caravana for update;
  if k.id is null or k.llegada <= now() then raise exception 'ERA_NO_EXISTE'; end if;
  if k.de = yo or k.para = yo then raise exception 'ERA_ES_TUYA'; end if;
  if k.asaltada then raise exception 'ERA_YA_ASALTADA'; end if;
  if era_hay_no_agresion(yo, k.de) then raise exception 'ERA_NO_AGRESION'; end if;
  if to_regproc('public.era_misma_alianza') is not null and public.era_misma_alianza(yo, k.de) then raise exception 'ERA_MISMA_ALIANZA'; end if;
  foreach r in array array['comida', 'madera', 'piedra', 'hierro', 'oro'] loop
    v := coalesce((k.carga ->> r)::int, 0);
    if v > 0 then botin := botin || jsonb_build_object(r, v / 2); resto := resto || jsonb_build_object(r, v - v / 2); end if;
  end loop;
  update public.era_caravanas set asaltada = true, carga = resto where id = caravana;
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
    (k.de, yo, era_nombre(yo), 'sistema', '🐪 ¡Caravana asaltada!', era_nombre(yo) || ' ha asaltado tu caravana hacia ' || k.para_nombre || ' y se ha llevado la mitad.',
     jsonb_build_object('perdido', botin));
  return botin;
end;
$$;
grant execute on function public.era_asaltar_caravana(bigint) to authenticated;
-- =====================================================================
-- v0.20b: ALIANZAS con rangos (líder, oficial, miembro), invitaciones y chat de alianza.
-- Los de la misma alianza no pueden asaltarse ni asaltar sus caravanas.
-- =====================================================================
create table if not exists public.era_alianzas (
  id bigserial primary key,
  nombre text not null unique check (char_length(nombre) between 3 and 24),
  etiqueta text not null check (char_length(etiqueta) between 2 and 5),
  creada timestamptz not null default now()
);
create table if not exists public.era_miembros (
  user_id uuid primary key references auth.users on delete cascade,
  alianza bigint not null references public.era_alianzas on delete cascade,
  nombre text not null default '',
  rango text not null default 'miembro' check (rango in ('lider', 'oficial', 'miembro')),
  unido timestamptz not null default now()
);
create table if not exists public.era_invitaciones (
  alianza bigint not null references public.era_alianzas on delete cascade,
  para uuid not null references auth.users on delete cascade,
  creada timestamptz not null default now(),
  primary key (alianza, para)
);
create table if not exists public.era_chat_alianza (
  id bigserial primary key,
  alianza bigint not null references public.era_alianzas on delete cascade,
  de uuid references auth.users on delete set null,
  de_nombre text not null default '',
  texto text not null check (char_length(texto) between 1 and 300),
  creado timestamptz not null default now()
);
create index if not exists era_chat_alianza_i on public.era_chat_alianza (alianza, creado desc);
alter table public.era_alianzas enable row level security;
alter table public.era_miembros enable row level security;
alter table public.era_invitaciones enable row level security;
alter table public.era_chat_alianza enable row level security;
drop policy if exists era_alianzas_ver on public.era_alianzas;
create policy era_alianzas_ver on public.era_alianzas for select using (true);
drop policy if exists era_miembros_ver on public.era_miembros;
create policy era_miembros_ver on public.era_miembros for select using (true);
drop policy if exists era_invitaciones_ver on public.era_invitaciones;
create policy era_invitaciones_ver on public.era_invitaciones for select using (auth.uid() = para);
drop policy if exists era_chat_alianza_ver on public.era_chat_alianza;
create policy era_chat_alianza_ver on public.era_chat_alianza for select
  using (alianza = (select m.alianza from public.era_miembros m where m.user_id = auth.uid()));
grant select on public.era_alianzas, public.era_miembros to anon, authenticated;
grant select on public.era_invitaciones, public.era_chat_alianza to authenticated;

create or replace function public.era_misma_alianza(x uuid, y uuid) returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.era_miembros a join public.era_miembros b on a.alianza = b.alianza where a.user_id = x and b.user_id = y);
$$;
create or replace function public.era_mi_rango(u uuid) returns text
language sql security definer set search_path = public stable as $$ select rango from public.era_miembros where user_id = u; $$;

create or replace function public.era_crear_alianza(nombre text, etiqueta text) returns bigint
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); nid bigint;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if exists (select 1 from public.era_miembros where user_id = yo) then raise exception 'ERA_YA_EN_ALIANZA'; end if;
  if exists (select 1 from public.era_alianzas a where lower(a.nombre) = lower(trim(era_crear_alianza.nombre))) then raise exception 'ERA_NOMBRE_COGIDO'; end if;
  insert into public.era_alianzas (nombre, etiqueta) values (trim(era_crear_alianza.nombre), upper(trim(etiqueta))) returning id into nid;
  insert into public.era_miembros (user_id, alianza, nombre, rango) values (yo, nid, era_nombre(yo), 'lider');
  return nid;
end;
$$;
grant execute on function public.era_crear_alianza(text, text) to authenticated;

create or replace function public.era_invitar_alianza(destino uuid) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); m public.era_miembros; al public.era_alianzas;
begin
  select * into m from public.era_miembros where user_id = yo;
  if m.user_id is null or m.rango = 'miembro' then raise exception 'ERA_SIN_PERMISO'; end if;
  if exists (select 1 from public.era_miembros where user_id = destino) then raise exception 'ERA_YA_EN_ALIANZA'; end if;
  if (select count(*) from public.era_miembros where alianza = m.alianza) >= 20 then raise exception 'ERA_ALIANZA_LLENA'; end if;
  select * into al from public.era_alianzas where id = m.alianza;
  insert into public.era_invitaciones (alianza, para) values (m.alianza, destino) on conflict do nothing;
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
    (destino, yo, era_nombre(yo), 'sistema', '🛡 Invitación a una alianza',
     era_nombre(yo) || ' te invita a la alianza ' || al.nombre || ' [' || al.etiqueta || ']. Acéptala en Reinos → Alianza.',
     jsonb_build_object('alianza', m.alianza));
end;
$$;
grant execute on function public.era_invitar_alianza(uuid) to authenticated;

create or replace function public.era_unirse_alianza(alianza bigint) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid();
begin
  if not exists (select 1 from public.era_invitaciones i where i.alianza = era_unirse_alianza.alianza and i.para = yo) then raise exception 'ERA_SIN_INVITACION'; end if;
  if exists (select 1 from public.era_miembros where user_id = yo) then raise exception 'ERA_YA_EN_ALIANZA'; end if;
  delete from public.era_invitaciones where para = yo;
  insert into public.era_miembros (user_id, alianza, nombre) values (yo, era_unirse_alianza.alianza, era_nombre(yo));
  insert into public.era_chat_alianza (alianza, de, de_nombre, texto) values (era_unirse_alianza.alianza, null, '📜', era_nombre(yo) || ' se une a la alianza.');
end;
$$;
grant execute on function public.era_unirse_alianza(bigint) to authenticated;

create or replace function public.era_rechazar_alianza(alianza bigint) returns void
language sql security definer set search_path = public as $$
  delete from public.era_invitaciones i where i.alianza = era_rechazar_alianza.alianza and i.para = auth.uid();
$$;
grant execute on function public.era_rechazar_alianza(bigint) to authenticated;

-- salir: si sale el líder, hereda el oficial (o miembro) más antiguo; si no queda nadie, la alianza desaparece
create or replace function public.era_salir_alianza() returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); m public.era_miembros; sucesor uuid;
begin
  select * into m from public.era_miembros where user_id = yo;
  if m.user_id is null then return; end if;
  delete from public.era_miembros where user_id = yo;
  if m.rango = 'lider' then
    select user_id into sucesor from public.era_miembros where alianza = m.alianza order by (rango = 'oficial') desc, unido limit 1;
    if sucesor is null then delete from public.era_alianzas where id = m.alianza; return; end if;
    update public.era_miembros set rango = 'lider' where user_id = sucesor;
  end if;
  insert into public.era_chat_alianza (alianza, de, de_nombre, texto) values (m.alianza, null, '📜', m.nombre || ' deja la alianza.');
end;
$$;
grant execute on function public.era_salir_alianza() to authenticated;

-- rangos: el líder nombra oficiales, los degrada o le pasa el liderazgo a otro
create or replace function public.era_rango_alianza(destino uuid, rango text) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid();
begin
  if era_mi_rango(yo) <> 'lider' or not era_misma_alianza(yo, destino) or destino = yo then raise exception 'ERA_SIN_PERMISO'; end if;
  if rango not in ('lider', 'oficial', 'miembro') then raise exception 'ERA_TIPO'; end if;
  if rango = 'lider' then update public.era_miembros set rango = 'oficial' where user_id = yo; end if;
  update public.era_miembros m set rango = era_rango_alianza.rango where m.user_id = destino;
end;
$$;
grant execute on function public.era_rango_alianza(uuid, text) to authenticated;

-- expulsar: el líder a cualquiera; un oficial solo a miembros
create or replace function public.era_expulsar_alianza(destino uuid) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); r1 text := era_mi_rango(yo); r2 text := era_mi_rango(destino); al bigint; nom text;
begin
  if destino = yo or not era_misma_alianza(yo, destino) or r1 is null or r1 = 'miembro' or (r1 = 'oficial' and r2 <> 'miembro') then raise exception 'ERA_SIN_PERMISO'; end if;
  select alianza, nombre into al, nom from public.era_miembros where user_id = destino;
  delete from public.era_miembros where user_id = destino;
  insert into public.era_chat_alianza (alianza, de, de_nombre, texto) values (al, null, '📜', nom || ' ha sido expulsado.');
end;
$$;
grant execute on function public.era_expulsar_alianza(uuid) to authenticated;

create or replace function public.era_chat_alianza_enviar(texto text) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); al bigint;
begin
  select alianza into al from public.era_miembros where user_id = yo;
  if al is null then raise exception 'ERA_SIN_ALIANZA'; end if;
  if (select count(*) from public.era_chat_alianza where de = yo and creado > now() - interval '1 minute') >= 12 then raise exception 'ERA_DEMASIADOS_MENSAJES'; end if;
  insert into public.era_chat_alianza (alianza, de, de_nombre, texto) values (al, yo, era_nombre(yo), left(trim(texto), 300));
  -- se guardan los 200 últimos
  delete from public.era_chat_alianza where alianza = al and id not in (select id from public.era_chat_alianza where alianza = al order by creado desc limit 200);
end;
$$;
grant execute on function public.era_chat_alianza_enviar(text) to authenticated;

-- =====================================================================
-- v0.20c: PASOS ESTRATÉGICOS. Fortalezas en los desfiladeros (rampas entre terrazas) del mapa procedural.
-- Quien vence a su guarnición se queda el paso: cobra PEAJE a los reyes que lo cruzan (llega por el buzón).
-- Las fortalezas las calcula el cliente con la semilla; aquí solo se guarda quién manda en cada una.
-- =====================================================================
create table if not exists public.era_pasos (
  clave text primary key check (char_length(clave) <= 40),
  nombre text not null default '' check (char_length(nombre) <= 40),
  dueno uuid references auth.users on delete set null,
  dueno_nombre text not null default '',
  tomado timestamptz not null default now()
);
create table if not exists public.era_peajes (
  user_id uuid not null references auth.users on delete cascade,
  clave text not null,
  ultimo timestamptz not null default now(),
  primary key (user_id, clave)
);
alter table public.era_pasos enable row level security;
alter table public.era_peajes enable row level security;
drop policy if exists era_pasos_ver on public.era_pasos;
create policy era_pasos_ver on public.era_pasos for select using (true);
grant select on public.era_pasos to anon, authenticated;

-- Tomar un paso (tras vencer a su guarnición). Protegido 10 min tras cada cambio de dueño.
create or replace function public.era_tomar_paso(clave text, nombre text) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); p public.era_pasos;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if char_length(clave) > 40 or char_length(nombre) > 40 then raise exception 'ERA_NO_EXISTE'; end if;
  select * into p from public.era_pasos where era_pasos.clave = era_tomar_paso.clave for update;
  if found then
    if p.dueno = yo then return; end if;
    if p.tomado > now() - interval '10 minutes' then
      raise exception 'ERA_TREGUA:%', ceil(extract(epoch from (p.tomado + interval '10 minutes' - now())) / 60)::int;
    end if;
    if p.dueno is not null and to_regproc('public.era_misma_alianza') is not null and public.era_misma_alianza(yo, p.dueno) then
      raise exception 'ERA_MISMA_ALIANZA';
    end if;
    update public.era_pasos set dueno = yo, dueno_nombre = era_nombre(yo), tomado = now() where era_pasos.clave = era_tomar_paso.clave;
    if p.dueno is not null then
      insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto) values
        (p.dueno, yo, era_nombre(yo), 'defensa', '🏰 Has perdido un paso',
         era_nombre(yo) || ' ha conquistado la fortaleza de ' || p.nombre || '. Ya no cobras su peaje.');
    end if;
  else
    insert into public.era_pasos (clave, nombre, dueno, dueno_nombre) values (era_tomar_paso.clave, era_tomar_paso.nombre, yo, era_nombre(yo));
  end if;
end;
$$;
grant execute on function public.era_tomar_paso(text, text) to authenticated;

-- Pagar el peaje al cruzar un paso ajeno: 25 de oro, como mucho una vez cada 30 min por paso.
-- Aliados (misma alianza) y reyes con no agresión cruzan gratis. Devuelve lo pagado (0 si no toca).
create or replace function public.era_peaje(clave text) returns int
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); p public.era_pasos; u timestamptz; cuota int := 25;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  select * into p from public.era_pasos where era_pasos.clave = era_peaje.clave;
  if not found or p.dueno is null or p.dueno = yo then return 0; end if;
  if to_regproc('public.era_misma_alianza') is not null and public.era_misma_alianza(yo, p.dueno) then return 0; end if;
  if exists (select 1 from public.era_tratados t where t.estado = 'activo' and t.tipo = 'no-agresion'
             and ((t.a = yo and t.b = p.dueno) or (t.b = yo and t.a = p.dueno))) then return 0; end if;
  select ultimo into u from public.era_peajes where user_id = yo and era_peajes.clave = era_peaje.clave;
  if u is not null and u > now() - interval '30 minutes' then return 0; end if;
  insert into public.era_peajes as pe (user_id, clave, ultimo) values (yo, era_peaje.clave, now())
    on conflict on constraint era_peajes_pkey do update set ultimo = now();
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
    (p.dueno, yo, era_nombre(yo), 'sistema', '🏰 Peaje cobrado',
     era_nombre(yo) || ' ha cruzado tu paso de ' || p.nombre || ' y paga ' || cuota || ' de oro.',
     jsonb_build_object('ganancia', jsonb_build_object('oro', cuota)));
  return cuota;
end;
$$;
grant execute on function public.era_peaje(text) to authenticated;

-- =====================================================================
-- v0.28: TEMPORADAS. Puntos de temporada de cada rey (la temporada la calcula el cliente: cada 14 días).
-- La clasificación por alianzas suma los puntos de sus miembros (en el cliente).
-- =====================================================================
create table if not exists public.era_temporada (
  user_id uuid not null references auth.users on delete cascade,
  temporada int not null check (temporada between 1 and 100000),
  nombre text not null default '',
  puntos int not null default 0 check (puntos between 0 and 10000000),
  actualizado timestamptz not null default now(),
  primary key (user_id, temporada)
);
create index if not exists era_temporada_i on public.era_temporada (temporada, puntos desc);
alter table public.era_temporada enable row level security;
drop policy if exists era_temporada_ver on public.era_temporada;
create policy era_temporada_ver on public.era_temporada for select using (true);
grant select on public.era_temporada to anon, authenticated;

-- Sube tus puntos de la temporada (nunca bajan; máximo +20000 por llamada para frenar trampas burdas).
create or replace function public.era_puntos_temporada(temporada int, puntos int) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); antes int;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  select t.puntos into antes from public.era_temporada t where t.user_id = yo and t.temporada = era_puntos_temporada.temporada;
  if antes is not null and puntos <= antes then return; end if;
  insert into public.era_temporada as t (user_id, temporada, nombre, puntos)
    values (yo, era_puntos_temporada.temporada, era_nombre(yo), least(era_puntos_temporada.puntos, coalesce(antes, 0) + 20000))
    on conflict on constraint era_temporada_pkey do update set puntos = excluded.puntos, nombre = excluded.nombre, actualizado = now();
end;
$$;
grant execute on function public.era_puntos_temporada(int, int) to authenticated;

-- v0.99.445: hacia dónde mira el castillo (cuartos de vuelta), para que los demás jugadores lo vean girado. Solo añade: se puede repetir.
alter table public.era_ciudades add column if not exists rot smallint not null default 0;
alter table public.era_ciudades drop constraint if exists era_ciudades_rot_ok;
alter table public.era_ciudades add constraint era_ciudades_rot_ok check (rot between 0 and 3);
