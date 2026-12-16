-- v0.99.20: bandera del reino pintada por el jugador (96 caracteres 0-f), visible para los demás jugadores.
alter table public.era_ciudades add column if not exists bandera text;
alter table public.era_ciudades drop constraint if exists era_ciudades_bandera_ok;
alter table public.era_ciudades add constraint era_ciudades_bandera_ok check (bandera is null or bandera ~ '^[0-9a-f]{96}$');
