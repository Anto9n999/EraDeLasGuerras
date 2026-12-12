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
