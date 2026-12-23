-- v0.99.445: hacia dónde mira el castillo (cuartos de vuelta), para que los demás jugadores lo vean girado. Solo añade: se puede repetir.
alter table public.era_ciudades add column if not exists rot smallint not null default 0;
alter table public.era_ciudades drop constraint if exists era_ciudades_rot_ok;
alter table public.era_ciudades add constraint era_ciudades_rot_ok check (rot between 0 and 3);
notify pgrst, 'reload schema';
