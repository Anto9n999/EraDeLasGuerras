-- v1.5.2: reinicio de todas las cuentas desde el momento de poner el castillo.
-- Se conservan las cuentas (auth.users); se borran partidas y ciudades. Antes se guarda una copia por si hiciera falta.
create table if not exists public.era_respaldo_reinicio_partidas as select * from public.era_partidas;
create table if not exists public.era_respaldo_reinicio_ciudades as select * from public.era_ciudades;
create table if not exists public.era_respaldo_reinicio_asaltos as select * from public.era_asaltos;
alter table public.era_respaldo_reinicio_partidas enable row level security;
alter table public.era_respaldo_reinicio_ciudades enable row level security;
alter table public.era_respaldo_reinicio_asaltos enable row level security;
delete from public.era_asaltos;
delete from public.era_buzon;
delete from public.era_sabotajes;
delete from public.era_caravanas;
delete from public.era_tratados;
delete from public.era_peajes;
delete from public.era_pasos;
delete from public.era_ciudades;
delete from public.era_partidas;
