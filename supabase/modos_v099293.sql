-- v0.99.293: MODOS DE JUEGO. Amigos y salas del Multijugador privado.
-- Se puede ejecutar varias veces sin romper nada.

-- ---------- Perfil público mínimo (para buscar amigos por su nombre de Rey) ----------
create table if not exists public.era_perfiles (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 20),
  visto timestamptz not null default now()
);
create index if not exists era_perfiles_nombre on public.era_perfiles (lower(nombre));
alter table public.era_perfiles enable row level security;
drop policy if exists "era perfiles: verlos" on public.era_perfiles;
create policy "era perfiles: verlos" on public.era_perfiles for select to authenticated using (true);
drop policy if exists "era perfiles: crear el propio" on public.era_perfiles;
create policy "era perfiles: crear el propio" on public.era_perfiles for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "era perfiles: cambiar el propio" on public.era_perfiles;
create policy "era perfiles: cambiar el propio" on public.era_perfiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- Amistades: «de» pide, «a» acepta; cualquiera de los dos la borra ----------
create table if not exists public.era_amistades (
  de uuid not null default auth.uid() references auth.users on delete cascade,
  a uuid not null references auth.users on delete cascade,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aceptada')),
  creada timestamptz not null default now(),
  primary key (de, a),
  check (de <> a)
);
alter table public.era_amistades enable row level security;
drop policy if exists "era amistades: ver las mías" on public.era_amistades;
create policy "era amistades: ver las mías" on public.era_amistades for select to authenticated using (auth.uid() in (de, a));
drop policy if exists "era amistades: pedir" on public.era_amistades;
create policy "era amistades: pedir" on public.era_amistades for insert to authenticated with check (auth.uid() = de and estado = 'pendiente');
drop policy if exists "era amistades: aceptar" on public.era_amistades;
create policy "era amistades: aceptar" on public.era_amistades for update to authenticated using (auth.uid() = a) with check (auth.uid() = a and estado = 'aceptada');
drop policy if exists "era amistades: borrar" on public.era_amistades;
create policy "era amistades: borrar" on public.era_amistades for delete to authenticated using (auth.uid() in (de, a));

-- ---------- Salas privadas: el anfitrión invita a sus amigos; solo ellos la ven ----------
create table if not exists public.era_salas_privadas (
  codigo text primary key check (codigo ~ '^[A-Z0-9]{6}$'),
  anfitrion uuid not null default auth.uid() references auth.users on delete cascade,
  anfitrion_nombre text not null check (char_length(anfitrion_nombre) between 1 and 20),
  mapa text not null default 'actual' check (mapa in ('actual', 'procedural')),
  semilla bigint not null default 0,
  invitados uuid[] not null default '{}' check (cardinality(invitados) <= 7),
  creada timestamptz not null default now()
);
alter table public.era_salas_privadas enable row level security;
drop policy if exists "era salas: verlas si soy anfitrión o invitado" on public.era_salas_privadas;
create policy "era salas: verlas si soy anfitrión o invitado" on public.era_salas_privadas for select to authenticated
  using (auth.uid() = anfitrion or auth.uid() = any (invitados));
drop policy if exists "era salas: crear la mía" on public.era_salas_privadas;
create policy "era salas: crear la mía" on public.era_salas_privadas for insert to authenticated with check (
  auth.uid() = anfitrion
  -- solo se invita a amigos aceptados
  and not exists (
    select 1 from unnest(invitados) i
     where not exists (select 1 from public.era_amistades f where f.estado = 'aceptada'
                         and ((f.de = auth.uid() and f.a = i) or (f.a = auth.uid() and f.de = i)))));
drop policy if exists "era salas: cambiar la mía" on public.era_salas_privadas;
create policy "era salas: cambiar la mía" on public.era_salas_privadas for update to authenticated using (auth.uid() = anfitrion) with check (
  auth.uid() = anfitrion
  and not exists (
    select 1 from unnest(invitados) i
     where not exists (select 1 from public.era_amistades f where f.estado = 'aceptada'
                         and ((f.de = auth.uid() and f.a = i) or (f.a = auth.uid() and f.de = i)))));
drop policy if exists "era salas: borrar la mía" on public.era_salas_privadas;
create policy "era salas: borrar la mía" on public.era_salas_privadas for delete to authenticated using (auth.uid() = anfitrion);

-- permisos (las políticas de arriba deciden qué filas)
grant select, insert, update on public.era_perfiles to authenticated;
grant select, insert, update, delete on public.era_amistades to authenticated;
grant select, insert, update, delete on public.era_salas_privadas to authenticated;

-- v0.99.294: cada partida privada con su nombre (el anfitrión puede tener varias)
alter table public.era_salas_privadas add column if not exists nombre text not null default '' check (char_length(nombre) <= 24);
