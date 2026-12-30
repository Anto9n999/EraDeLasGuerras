-- v0.99.511 (U021): lo que hace falta para dibujar la ciudad de otro jugador igual que la ve él (calles, muros, campos, obras…).
-- Va aparte de era_ciudades porque pesa más: solo se pide la de la ciudad que se está mirando. Se borra con su ciudad.
create table if not exists public.era_vistas (
  user_id uuid primary key default auth.uid() references public.era_ciudades(user_id) on delete cascade,
  firma text not null check (char_length(firma) <= 60),
  vista jsonb not null check (jsonb_typeof(vista) = 'object' and octet_length(vista::text) <= 900000),
  actualizado timestamptz not null default now()
);
alter table public.era_vistas enable row level security;
drop policy if exists "era vistas: verlas todas" on public.era_vistas;
create policy "era vistas: verlas todas" on public.era_vistas for select using (true);
drop policy if exists "era vistas: crear la propia" on public.era_vistas;
create policy "era vistas: crear la propia" on public.era_vistas for insert with check (auth.uid() = user_id);
drop policy if exists "era vistas: cambiar la propia" on public.era_vistas;
create policy "era vistas: cambiar la propia" on public.era_vistas for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "era vistas: borrar la propia" on public.era_vistas;
create policy "era vistas: borrar la propia" on public.era_vistas for delete using (auth.uid() = user_id);
grant select on public.era_vistas to anon, authenticated;
grant insert, update, delete on public.era_vistas to authenticated;
