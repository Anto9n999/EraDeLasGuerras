-- v1.0.0-rc.6: sabotaje. Un rey manda un saboteador a otro: el rival pierde hasta 150 de oro (se le descuenta al
-- leer el buzón) y se entera de quién fue. Como mucho 1 vez cada 60 min por rival; no vale contra tu alianza
-- ni contra reyes con los que tienes no agresión. Devuelve el oro que se intenta quitar.
create table if not exists public.era_sabotajes (
  user_id uuid not null references auth.users on delete cascade,
  destino uuid not null,
  ultimo timestamptz not null default now(),
  primary key (user_id, destino)
);
alter table public.era_sabotajes enable row level security;

create or replace function public.era_sabotear(destino uuid) returns int
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); u timestamptz; cuota int := 150;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  if destino = yo then raise exception 'ERA_NO_EXISTE'; end if;
  if not exists (select 1 from auth.users x where x.id = destino) then raise exception 'ERA_NO_EXISTE'; end if;
  if to_regproc('public.era_misma_alianza') is not null and public.era_misma_alianza(yo, destino) then
    raise exception 'ERA_MISMA_ALIANZA';
  end if;
  if exists (select 1 from public.era_tratados t where t.estado = 'activo' and t.tipo = 'no-agresion'
             and ((t.a = yo and t.b = destino) or (t.b = yo and t.a = destino))) then
    raise exception 'ERA_NO_AGRESION';
  end if;
  select ultimo into u from public.era_sabotajes s where s.user_id = yo and s.destino = era_sabotear.destino;
  if u is not null and u > now() - interval '60 minutes' then
    raise exception 'ERA_TREGUA:%', ceil(extract(epoch from (u + interval '60 minutes' - now())) / 60)::int;
  end if;
  insert into public.era_sabotajes as s (user_id, destino, ultimo) values (yo, era_sabotear.destino, now())
    on conflict on constraint era_sabotajes_pkey do update set ultimo = now();
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
    (destino, yo, era_nombre(yo), 'sistema', '💣 ¡Sabotaje!',
     era_nombre(yo) || ' ha mandado un saboteador a tus almacenes: pierdes hasta ' || cuota || ' de oro.',
     jsonb_build_object('perdida', jsonb_build_object('oro', cuota)));
  return cuota;
end;
$$;
grant execute on function public.era_sabotear(uuid) to authenticated;
