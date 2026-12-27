-- v0.99.524: con un camino real entre las dos ciudades, la caravana tarda la mitad (carga.camino = 1). Lo demás, igual que antes.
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
  if (carga ->> 'camino') = '1' then dist := dist * 0.5; end if; -- v0.99.524: hay camino real entre las dos ciudades
  lleg := now() + make_interval(secs => greatest(60, dist * 1.2));
  insert into public.era_caravanas (de, para, de_nombre, para_nombre, x0, y0, x1, y1, llegada, carga)
  values (yo, destino, a.jugador, b.jugador, a.x, a.y + 2, b.x, b.y + 2, lleg, c) returning id into nid;
  return jsonb_build_object('id', nid, 'llegada', lleg, 'carga', c);
end;
$$;
grant execute on function public.era_enviar_caravana(uuid, jsonb) to authenticated;
