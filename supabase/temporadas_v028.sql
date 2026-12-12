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
