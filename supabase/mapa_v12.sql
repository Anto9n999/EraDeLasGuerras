-- v1.2: el mundo pasa de 16384 × 16384 a 32768 × 32768 casillas (tierras nuevas al este y al sur).
alter table public.era_ciudades drop constraint if exists era_ciudades_x_check;
alter table public.era_ciudades drop constraint if exists era_ciudades_y_check;
alter table public.era_ciudades add constraint era_ciudades_x_check check (x >= 0 and x < 32768);
alter table public.era_ciudades add constraint era_ciudades_y_check check (y >= 0 and y < 32768);
