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
