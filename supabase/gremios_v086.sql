-- v0.86 GREMIOS Y CAPITAL DE ALIANZA.
-- Gremio: el líder elige la especialidad de la alianza (mercaderes, constructores, herreros, granjeros, exploradores);
-- todos sus miembros reciben el bono (lo aplica el juego). Capital: el líder elige la ciudad de un miembro como capital
-- de la alianza (más defensa cuantos más miembros; el juego la marca en el mapa).
alter table public.era_alianzas add column if not exists gremio text;
alter table public.era_alianzas add column if not exists capital uuid references auth.users on delete set null;

create or replace function public.era_gremio_alianza(gremio text) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); al bigint;
begin
  if era_mi_rango(yo) is distinct from 'lider' then raise exception 'ERA_SIN_PERMISO'; end if;
  if gremio is not null and gremio not in ('mercaderes', 'constructores', 'herreros', 'granjeros', 'exploradores') then raise exception 'ERA_TIPO'; end if;
  select alianza into al from public.era_miembros where user_id = yo;
  update public.era_alianzas a set gremio = era_gremio_alianza.gremio where a.id = al;
  insert into public.era_chat_alianza (alianza, de, de_nombre, texto) values (al, null, '📜', 'La alianza es ahora gremio de ' || coalesce(gremio, 'nada') || '.');
end;
$$;
revoke all on function public.era_gremio_alianza(text) from public;
grant execute on function public.era_gremio_alianza(text) to authenticated;

create or replace function public.era_capital_alianza(destino uuid) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); al bigint; nom text;
begin
  if era_mi_rango(yo) is distinct from 'lider' then raise exception 'ERA_SIN_PERMISO'; end if;
  if destino <> yo and not era_misma_alianza(yo, destino) then raise exception 'ERA_SIN_PERMISO'; end if;
  select alianza into al from public.era_miembros where user_id = yo;
  select nombre into nom from public.era_miembros where user_id = destino;
  update public.era_alianzas set capital = destino where id = al;
  insert into public.era_chat_alianza (alianza, de, de_nombre, texto) values (al, null, '📜', 'La ciudad de ' || coalesce(nom, '?') || ' es ahora la capital de la alianza.');
end;
$$;
revoke all on function public.era_capital_alianza(uuid) from public;
grant execute on function public.era_capital_alianza(uuid) to authenticated;
