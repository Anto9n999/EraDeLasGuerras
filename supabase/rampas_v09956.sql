-- =====================================================================
-- v0.99.56: RAMPAS COMPARTIDAS. Las rampas que talla un jugador en los acantilados son parte del mundo:
-- las ven y las usan todos. Se guardan por semilla (si el mundo cambia, las viejas ya no cuentan).
-- =====================================================================
create table if not exists public.era_rampas (
  semilla bigint not null,
  x integer not null,
  y integer not null,
  d smallint not null check (d between 1 and 4),
  autor uuid references auth.users on delete set null,
  creada timestamptz not null default now(),
  primary key (semilla, x, y)
);
alter table public.era_rampas enable row level security;
drop policy if exists era_rampas_ver on public.era_rampas;
create policy era_rampas_ver on public.era_rampas for select using (true);
grant select on public.era_rampas to anon, authenticated;

-- Tallar una rampa (una o dos casillas). Máximo 300 casillas por jugador y mundo.
create or replace function public.era_poner_rampa(semilla bigint, celdas jsonb, d smallint) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); c jsonb; n int;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if d < 1 or d > 4 or jsonb_array_length(celdas) < 1 or jsonb_array_length(celdas) > 2 then raise exception 'ERA_NO_EXISTE'; end if;
  select count(*) into n from public.era_rampas r where r.autor = yo and r.semilla = era_poner_rampa.semilla;
  if n >= 300 then raise exception 'ERA_LIMITE'; end if;
  for c in select * from jsonb_array_elements(celdas) loop
    insert into public.era_rampas (semilla, x, y, d, autor)
    values (era_poner_rampa.semilla, (c->>0)::int, (c->>1)::int, d, yo)
    on conflict do nothing;
  end loop;
end $$;
grant execute on function public.era_poner_rampa(bigint, jsonb, smallint) to authenticated;
