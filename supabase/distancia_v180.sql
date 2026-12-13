-- v1.8: distancia mínima entre castillos 480 casillas (= src/juego/vecinos.ts DIST_MIN; antes 60).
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
