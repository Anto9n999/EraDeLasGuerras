-- v0.99.37: los reinos en MODO RETO no entran en el PvP (ni asaltan ni se les asalta).
alter table public.era_ciudades add column if not exists reto boolean not null default false;
