-- v0.88 MARAVILLAS DEL MUNDO. En el mapa (sale de la semilla, igual para todos) hay solares de maravilla. Los reyes llevan
-- recursos allí y suman puntos para su bando (su alianza, o él solo si no tiene). El primer bando que llega a la meta
-- la termina y es suyo: todos sus miembros reciben el bono de esa maravilla. Aquí solo se guarda el progreso y el dueño.
create table if not exists public.era_maravillas (
  clave text primary key check (char_length(clave) <= 40),
  nombre text not null default '' check (char_length(nombre) <= 60),
  progreso jsonb not null default '{}'::jsonb,           -- { "a:ID" | "u:UUID": puntos }
  dueno_bando text,                                      -- "a:ID" o "u:UUID" cuando está terminada
  dueno_nombre text not null default '',
  terminada timestamptz
);
alter table public.era_maravillas enable row level security;
drop policy if exists era_maravillas_ver on public.era_maravillas;
create policy era_maravillas_ver on public.era_maravillas for select using (true);
grant select on public.era_maravillas to anon, authenticated;

-- Aportar puntos (máx. 50 por llamada, una llamada cada 5 s por jugador). Devuelve el dueño si con esto se termina.
create table if not exists public.era_aportes_maravilla (
  user_id uuid primary key references auth.users on delete cascade,
  ultimo timestamptz not null default now()
);
alter table public.era_aportes_maravilla enable row level security;

create or replace function public.era_maravilla_aportar(clave text, nombre text, puntos int) returns text
language plpgsql security definer set search_path = public as $$
declare meta constant int := 400; yo uuid := auth.uid(); al bigint; ban text; nom text; m public.era_maravillas; tot int; ult timestamptz;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if puntos < 1 or puntos > 50 then raise exception 'ERA_TIPO'; end if;
  select ultimo into ult from public.era_aportes_maravilla where user_id = yo;
  if ult is not null and ult > now() - interval '5 seconds' then raise exception 'ERA_ESPERA'; end if;
  insert into public.era_aportes_maravilla (user_id, ultimo) values (yo, now())
    on conflict (user_id) do update set ultimo = now();
  select alianza into al from public.era_miembros where user_id = yo;
  if al is not null then
    ban := 'a:' || al; select '[' || a.etiqueta || '] ' || a.nombre into nom from public.era_alianzas a where a.id = al;
  else
    ban := 'u:' || yo; select c.jugador into nom from public.era_ciudades c where c.user_id = yo;
  end if;
  insert into public.era_maravillas (clave, nombre) values (era_maravilla_aportar.clave, left(era_maravilla_aportar.nombre, 60))
    on conflict do nothing;
  select * into m from public.era_maravillas w where w.clave = era_maravilla_aportar.clave for update;
  if m.dueno_bando is not null then raise exception 'ERA_TERMINADA'; end if;
  tot := coalesce((m.progreso ->> ban)::int, 0) + puntos;
  if tot >= meta then
    update public.era_maravillas w set progreso = jsonb_set(m.progreso, array[ban], to_jsonb(meta)),
      dueno_bando = ban, dueno_nombre = coalesce(nom, '?'), terminada = now() where w.clave = m.clave;
    return ban;
  end if;
  update public.era_maravillas w set progreso = jsonb_set(m.progreso, array[ban], to_jsonb(tot)) where w.clave = m.clave;
  return null;
end;
$$;
revoke all on function public.era_maravilla_aportar(text, text, int) from public;
grant execute on function public.era_maravilla_aportar(text, text, int) to authenticated;
