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
