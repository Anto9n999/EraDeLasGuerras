-- =====================================================================
-- v0.99.374: ESCOLTA de caravanas (y asaltos que lo tienen en cuenta).
-- Un rey que no es dueño ni destinatario puede escoltar UNA caravana a la vez (debe ir junto a ella: lo comprueba el cliente).
-- Con escolta, un asalto sólo se lleva un cuarto (en vez de la mitad). Al llegar, el escolta cobra el 10 % de la carga
-- (sale de lo que recibe el destinatario). Un escolta no puede asaltar la caravana que escolta.
-- Se aplica con: node scripts/sql.mjs supabase/escolta_v099374.sql
-- =====================================================================
alter table public.era_caravanas add column if not exists escolta uuid references auth.users on delete set null;
alter table public.era_caravanas add column if not exists escolta_nombre text not null default '';

create or replace function public.era_escoltar_caravana(caravana bigint) returns void
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); k public.era_caravanas;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  select * into k from public.era_caravanas where id = caravana for update;
  if k.id is null or k.llegada <= now() then raise exception 'ERA_NO_EXISTE'; end if;
  if k.de = yo or k.para = yo then raise exception 'ERA_ES_TUYA'; end if;
  if k.escolta is not null then raise exception 'ERA_YA_ESCOLTADA'; end if;
  if k.asaltada then raise exception 'ERA_YA_ASALTADA'; end if;
  if exists (select 1 from public.era_caravanas c where c.escolta = yo and c.llegada > now()) then raise exception 'ERA_YA_ESCOLTAS'; end if;
  update public.era_caravanas set escolta = yo, escolta_nombre = era_nombre(yo) where id = caravana;
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto) values
    (k.de, yo, era_nombre(yo), 'sistema', '🛡 Tu caravana tiene escolta', era_nombre(yo) || ' escolta tu caravana hacia ' || k.para_nombre || ' (cobrará el 10 % al llegar).');
end;
$$;
grant execute on function public.era_escoltar_caravana(bigint) to authenticated;

create or replace function public.era_asaltar_caravana(caravana bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); k public.era_caravanas; botin jsonb := '{}'::jsonb; resto jsonb := '{}'::jsonb; r text; v int; q int;
begin
  if yo is null then raise exception 'ERA_SIN_CUENTA'; end if;
  select * into k from public.era_caravanas where id = caravana for update;
  if k.id is null or k.llegada <= now() then raise exception 'ERA_NO_EXISTE'; end if;
  if k.de = yo or k.para = yo or k.escolta = yo then raise exception 'ERA_ES_TUYA'; end if;
  if k.asaltada then raise exception 'ERA_YA_ASALTADA'; end if;
  if era_hay_no_agresion(yo, k.de) then raise exception 'ERA_NO_AGRESION'; end if;
  if to_regproc('public.era_misma_alianza') is not null and public.era_misma_alianza(yo, k.de) then raise exception 'ERA_MISMA_ALIANZA'; end if;
  foreach r in array array['comida', 'madera', 'piedra', 'hierro', 'oro'] loop
    v := coalesce((k.carga ->> r)::int, 0);
    q := case when k.escolta is null then v / 2 else v / 4 end;
    if v > 0 then botin := botin || jsonb_build_object(r, q); resto := resto || jsonb_build_object(r, v - q); end if;
  end loop;
  update public.era_caravanas set asaltada = true, carga = resto where id = caravana;
  insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
    (k.de, yo, era_nombre(yo), 'sistema', '🐪 ¡Caravana asaltada!', era_nombre(yo) || ' ha asaltado tu caravana hacia ' || k.para_nombre || case when k.escolta is null then ' y se ha llevado la mitad.' else ' y, por la escolta, sólo se ha llevado un cuarto.' end,
     jsonb_build_object('perdido', botin));
  if k.escolta is not null then
    insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto) values
      (k.escolta, yo, era_nombre(yo), 'sistema', '🛡 Caravana asaltada', era_nombre(yo) || ' ha asaltado la caravana que escoltabas.');
  end if;
  return botin;
end;
$$;
grant execute on function public.era_asaltar_caravana(bigint) to authenticated;

create or replace function public.era_entregar_caravanas() returns int
language plpgsql security definer set search_path = public as $$
declare k public.era_caravanas; n int := 0; pago jsonb; neto jsonb; r text; v int; p int;
begin
  for k in select * from public.era_caravanas where llegada <= now() for update skip locked loop
    pago := '{}'::jsonb; neto := k.carga;
    if k.escolta is not null then
      neto := '{}'::jsonb;
      foreach r in array array['comida', 'madera', 'piedra', 'hierro', 'oro'] loop
        v := coalesce((k.carga ->> r)::int, 0); p := v / 10;
        if v > 0 then neto := neto || jsonb_build_object(r, v - p); end if;
        if p > 0 then pago := pago || jsonb_build_object(r, p); end if;
      end loop;
      if pago <> '{}'::jsonb then
        insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
          (k.escolta, k.de, k.de_nombre, 'sistema', '🛡 Paga de escolta', 'Has escoltado la caravana de ' || k.de_nombre || ' hasta ' || k.para_nombre || '.',
           jsonb_build_object('ganancia', pago));
      end if;
    end if;
    insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto, datos) values
      (k.para, k.de, k.de_nombre, 'sistema', '🐪 Ha llegado una caravana',
       'La caravana de ' || k.de_nombre || ' ha llegado a tu ciudad' || case when k.asaltada then ' (la asaltaron por el camino).' else '.' end,
       jsonb_build_object('ganancia', neto));
    insert into public.era_buzon (para, de, de_nombre, tipo, titulo, texto) values
      (k.de, k.para, k.para_nombre, 'sistema', '🐪 Caravana entregada', 'Tu caravana ha llegado a la ciudad de ' || k.para_nombre || '.');
    delete from public.era_caravanas where id = k.id;
    n := n + 1;
  end loop;
  return n;
end;
$$;
grant execute on function public.era_entregar_caravanas() to anon, authenticated;
