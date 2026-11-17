-- Hito · seguridad en la montaña (v0.4)
-- Ejecutar una vez en Supabase: SQL Editor > New query > pegar todo > Run.
-- Todo es privado: cada persona solo ve y modifica sus propios datos.

-- ─────────────────────────────────────────────
-- Ficha de emergencia (datos médicos, nunca públicos)
-- ─────────────────────────────────────────────
create table public.fichas_emergencia (
  usuario_id uuid primary key default auth.uid() references public.perfiles (id) on delete cascade,
  grupo_sanguineo text check (grupo_sanguineo in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  alergias text not null default '' check (char_length(alergias) <= 300),
  condiciones text not null default '' check (char_length(condiciones) <= 300),
  actualizado_en timestamptz not null default now()
);

alter table public.fichas_emergencia enable row level security;
create policy "Cada uno ve su ficha" on public.fichas_emergencia
  for select to authenticated using (usuario_id = auth.uid());
create policy "Cada uno crea su ficha" on public.fichas_emergencia
  for insert to authenticated with check (usuario_id = auth.uid());
create policy "Cada uno edita su ficha" on public.fichas_emergencia
  for update to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());

-- ─────────────────────────────────────────────
-- Contactos de confianza
-- ─────────────────────────────────────────────
create table public.contactos_emergencia (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  nombre text not null check (char_length(nombre) between 2 and 40),
  telefono text not null check (telefono ~ '^\+?[0-9 ]{8,16}$'),
  creado_en timestamptz not null default now()
);

create index contactos_usuario_idx on public.contactos_emergencia (usuario_id);
alter table public.contactos_emergencia enable row level security;
create policy "Cada uno ve sus contactos" on public.contactos_emergencia
  for select to authenticated using (usuario_id = auth.uid());
create policy "Cada uno agrega contactos" on public.contactos_emergencia
  for insert to authenticated with check (usuario_id = auth.uid());
create policy "Cada uno borra sus contactos" on public.contactos_emergencia
  for delete to authenticated using (usuario_id = auth.uid());

-- ─────────────────────────────────────────────
-- Salidas seguras: "Avisa si no vuelvo"
-- ─────────────────────────────────────────────
create table public.salidas_seguras (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  cerro_id text references public.cerros (id) on delete set null,
  cerro_nombre text not null,
  inicio timestamptz not null default now(),
  regreso_estimado timestamptz not null,
  estado text not null default 'activa' check (estado in ('activa', 'finalizada', 'alerta')),
  ultima_lat double precision,
  ultima_lon double precision,
  ultima_actualizacion timestamptz,
  -- Token para compartir la ubicación con quien no tiene la app.
  token uuid not null unique default gen_random_uuid(),
  finalizada_en timestamptz,
  check (regreso_estimado > inicio)
);

-- Solo una salida segura activa por persona.
create unique index salidas_seguras_una_activa on public.salidas_seguras (usuario_id) where estado = 'activa';
create index salidas_seguras_vencidas on public.salidas_seguras (regreso_estimado) where estado = 'activa';

alter table public.salidas_seguras enable row level security;
create policy "Cada uno ve sus salidas seguras" on public.salidas_seguras
  for select to authenticated using (usuario_id = auth.uid());
create policy "Cada uno crea sus salidas seguras" on public.salidas_seguras
  for insert to authenticated with check (usuario_id = auth.uid());
create policy "Cada uno actualiza sus salidas seguras" on public.salidas_seguras
  for update to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());

-- Datos mínimos de una salida, para quien recibe el link (sin cuenta).
-- No expone la ficha médica ni el correo.
create function public.ver_salida_segura(p_token uuid)
returns table (
  nombre text,
  usuario text,
  cerro_nombre text,
  inicio timestamptz,
  regreso_estimado timestamptz,
  estado text,
  ultima_lat double precision,
  ultima_lon double precision,
  ultima_actualizacion timestamptz
)
language sql stable security definer set search_path = public as $$
  select p.nombre, p.usuario, s.cerro_nombre, s.inicio, s.regreso_estimado, s.estado,
         s.ultima_lat, s.ultima_lon, s.ultima_actualizacion
  from public.salidas_seguras s
  join public.perfiles p on p.id = s.usuario_id
  where s.token = p_token;
$$;

revoke all on function public.ver_salida_segura(uuid) from public;
grant execute on function public.ver_salida_segura(uuid) to anon, authenticated;
