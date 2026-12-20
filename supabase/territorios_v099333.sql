-- =====================================================================
-- v0.99.333: TERRITORIOS (áreas de influencia). Quien vence a una ciudad NPC domina su provincia y cobra oro por ella.
-- Si otro jugador vence la misma ciudad, pasa a ser suya AL MOMENTO (sin tregua). Las provincias las calcula el cliente
-- con la semilla; aquí solo se guarda quién manda en cada ciudad NPC.
-- =====================================================================
create table if not exists public.era_territorios (
  clave text primary key check (char_length(clave) <= 60),
  nombre text not null default '' check (char_length(nombre) <= 60),
  dueno uuid references auth.users on delete set null,
  dueno_nombre text not null default '',
  tomado timestamptz not null default now()
);
alter table public.era_territorios enable row level security;
drop policy if exists era_territorios_ver on public.era_territorios;
create policy era_territorios_ver on public.era_territorios for select using (true);
grant select on public.era_territorios to anon, authenticated;

create or replace function public.era_tomar_territorio(clave text, nombre text) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); p public.era_territorios;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if char_length(clave) > 60 or char_length(nombre) > 60 then raise exception 'ERA_NO_EXISTE'; end if;
  select * into p from public.era_territorios where era_territorios.clave = era_tomar_territorio.clave for update;
  if found then
    if p.dueno = yo then return; end if;
    update public.era_territorios set dueno = yo, dueno_nombre = era_nombre(yo), nombre = era_tomar_territorio.nombre, tomado = now() where era_territorios.clave = era_tomar_territorio.clave;
    if p.dueno is not null then
      insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto) values
        (p.dueno, yo, era_nombre(yo), 'defensa', 'Has perdido un territorio',
         era_nombre(yo) || ' ha vencido a ' || p.nombre || ' y ahora domina su territorio. Ya no te paga oro: vuelve a derrotarla para recuperarlo.');
    end if;
  else
    insert into public.era_territorios (clave, nombre, dueno, dueno_nombre) values (era_tomar_territorio.clave, era_tomar_territorio.nombre, yo, era_nombre(yo));
  end if;
end;
$$;
grant execute on function public.era_tomar_territorio(text, text) to authenticated;
