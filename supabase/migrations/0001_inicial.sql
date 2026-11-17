-- Hito · esquema inicial (v0.3)
-- Ejecutar una vez en Supabase: SQL Editor > New query > pegar todo > Run.
-- Cada tabla tiene Row Level Security: cada persona solo modifica sus propios datos.

-- ─────────────────────────────────────────────
-- Perfiles: un registro por cuenta
-- ─────────────────────────────────────────────
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  usuario text not null unique check (usuario ~ '^[a-z0-9._]{3,20}$'),
  nombre text not null check (char_length(nombre) between 2 and 40),
  comuna text,
  nivel text not null default 'principiante' check (nivel in ('principiante', 'intermedio', 'experimentado')),
  creado_en timestamptz not null default now()
);

alter table public.perfiles enable row level security;
create policy "Perfiles visibles para usuarios con sesión" on public.perfiles
  for select to authenticated using (true);
create policy "Cada uno crea su perfil" on public.perfiles
  for insert to authenticated with check (id = auth.uid());
create policy "Cada uno edita su perfil" on public.perfiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- ─────────────────────────────────────────────
-- Cerros: catálogo + cerros agregados por pioneros
-- ─────────────────────────────────────────────
create table public.cerros (
  id text primary key,
  nombre text not null,
  zona text not null default 'Sin zona',
  altitud integer not null check (altitud between 100 and 7000),
  desnivel integer not null default 0,
  distancia_km numeric(6, 1) not null default 0,
  horas numeric(4, 1) not null default 0,
  dificultad text not null check (dificultad in ('Fácil', 'Moderado', 'Difícil')),
  descripcion text not null default '',
  acceso text not null default '',
  tono text not null default '#6B8F7E',
  pionero_id uuid references public.perfiles (id) on delete set null,
  pionero_fecha timestamptz,
  -- Los cerros nuevos quedan pendientes hasta que el equipo de Hito los revise.
  estado text not null default 'publicado' check (estado in ('publicado', 'pendiente')),
  creado_en timestamptz not null default now()
);

alter table public.cerros enable row level security;
create policy "Ver cerros publicados y los propios" on public.cerros
  for select to authenticated using (estado = 'publicado' or pionero_id = auth.uid());
create policy "Pioneros agregan cerros pendientes" on public.cerros
  for insert to authenticated
  with check (pionero_id = auth.uid() and estado = 'pendiente');

-- ─────────────────────────────────────────────
-- Cumbres: un registro por persona y cerro
-- ─────────────────────────────────────────────
create table public.cumbres (
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  cerro_id text not null references public.cerros (id) on delete cascade,
  fecha timestamptz not null default now(),
  primary key (usuario_id, cerro_id)
);

alter table public.cumbres enable row level security;
create policy "Cumbres visibles para el ranking" on public.cumbres
  for select to authenticated using (true);
create policy "Cada uno registra sus cumbres" on public.cumbres
  for insert to authenticated with check (usuario_id = auth.uid());

-- ─────────────────────────────────────────────
-- Actividades: recorridos grabados
-- ─────────────────────────────────────────────
create table public.actividades (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  cerro_id text references public.cerros (id) on delete set null,
  titulo text not null,
  fecha timestamptz not null default now(),
  duracion_seg integer not null check (duracion_seg >= 0),
  distancia_m numeric(9, 1) not null check (distancia_m >= 0),
  desnivel_m integer not null default 0,
  altitud_max integer,
  puntos jsonb not null default '[]'::jsonb
);

create index actividades_usuario_idx on public.actividades (usuario_id, fecha desc);
alter table public.actividades enable row level security;
create policy "Cada uno ve sus recorridos" on public.actividades
  for select to authenticated using (usuario_id = auth.uid());
create policy "Cada uno guarda sus recorridos" on public.actividades
  for insert to authenticated with check (usuario_id = auth.uid());
create policy "Cada uno edita sus recorridos" on public.actividades
  for update to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());
create policy "Cada uno borra sus recorridos" on public.actividades
  for delete to authenticated using (usuario_id = auth.uid());

-- ─────────────────────────────────────────────
-- Salidas grupales y sus participantes
-- ─────────────────────────────────────────────
create table public.salidas (
  id uuid primary key default gen_random_uuid(),
  cerro_id text not null references public.cerros (id) on delete cascade,
  organizador_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  fecha_hora timestamptz not null,
  punto_encuentro text not null check (char_length(punto_encuentro) between 4 and 120),
  cupos integer not null check (cupos between 2 and 30),
  nota text not null default '',
  creado_en timestamptz not null default now()
);

create index salidas_fecha_idx on public.salidas (fecha_hora);
alter table public.salidas enable row level security;
create policy "Salidas visibles para todos" on public.salidas
  for select to authenticated using (true);
create policy "Cada uno organiza sus salidas" on public.salidas
  for insert to authenticated with check (organizador_id = auth.uid());
create policy "El organizador edita su salida" on public.salidas
  for update to authenticated using (organizador_id = auth.uid()) with check (organizador_id = auth.uid());
create policy "El organizador borra su salida" on public.salidas
  for delete to authenticated using (organizador_id = auth.uid());

create table public.salida_participantes (
  salida_id uuid not null references public.salidas (id) on delete cascade,
  usuario_id uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  unido_en timestamptz not null default now(),
  primary key (salida_id, usuario_id)
);

alter table public.salida_participantes enable row level security;
create policy "Participantes visibles para todos" on public.salida_participantes
  for select to authenticated using (true);
create policy "Cada uno se une a salidas" on public.salida_participantes
  for insert to authenticated with check (usuario_id = auth.uid());
create policy "Cada uno sale de salidas" on public.salida_participantes
  for delete to authenticated using (usuario_id = auth.uid());

-- El organizador queda inscrito automáticamente en su salida.
create function public.inscribir_organizador() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.salida_participantes (salida_id, usuario_id) values (new.id, new.organizador_id);
  return new;
end;
$$;

create trigger salidas_inscribir_organizador
  after insert on public.salidas
  for each row execute function public.inscribir_organizador();

-- No se puede pasar del cupo, y el organizador no puede salirse de su propia salida.
create function public.validar_cupo() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_cupos integer;
  v_inscritos integer;
begin
  select cupos into v_cupos from public.salidas where id = new.salida_id;
  select count(*) into v_inscritos from public.salida_participantes where salida_id = new.salida_id;
  if v_inscritos >= v_cupos then
    raise exception 'La salida está completa';
  end if;
  return new;
end;
$$;

create trigger participantes_validar_cupo
  before insert on public.salida_participantes
  for each row execute function public.validar_cupo();

create function public.proteger_organizador() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.salidas where id = old.salida_id and organizador_id = old.usuario_id) then
    raise exception 'El organizador no puede salirse de su salida';
  end if;
  return old;
end;
$$;

create trigger participantes_proteger_organizador
  before delete on public.salida_participantes
  for each row execute function public.proteger_organizador();

-- ─────────────────────────────────────────────
-- Ranking: cumbres y desnivel acumulado por persona
-- ─────────────────────────────────────────────
create view public.ranking with (security_invoker = true) as
select
  p.id,
  p.nombre,
  p.usuario,
  count(c.cerro_id)::integer as cumbres,
  coalesce(sum(ce.desnivel), 0)::integer as metros
from public.perfiles p
left join public.cumbres c on c.usuario_id = p.id
left join public.cerros ce on ce.id = c.cerro_id
group by p.id;

-- ─────────────────────────────────────────────
-- Catálogo inicial (datos aproximados)
-- ─────────────────────────────────────────────
insert into public.cerros (id, nombre, zona, altitud, desnivel, distancia_km, horas, dificultad, descripcion, acceso, tono) values
  ('santa-lucia', 'Cerro Santa Lucía', 'Santiago Centro', 629, 70, 1.5, 0.5, 'Fácil',
   'Un clásico en pleno centro. Escaleras, miradores y la Terraza Neptuno. Ideal para partir.', 'Metro Santa Lucía, línea 1.', '#7FA88F'),
  ('san-cristobal', 'Cerro San Cristóbal', 'Parque Metropolitano', 880, 300, 6, 2, 'Fácil',
   'El cerro más visitado de Santiago. Varios senderos hasta la Virgen, con vista a toda la ciudad.', 'Entrada Pío Nono, metro Baquedano.', '#6E9C82'),
  ('chena', 'Cerro Chena', 'San Bernardo', 950, 380, 7, 2.5, 'Fácil',
   'Cerro isla con huellas anchas y una pukara inca en la cima.', 'Desde el sector Lo Herrera, San Bernardo.', '#8DA77A'),
  ('manquehuito', 'Cerro Manquehuito', 'Vitacura', 1290, 450, 5, 2.5, 'Moderado',
   'El hermano menor del Manquehue. Subida corta pero empinada.', 'Acceso por Santa Teresa de Los Andes, Vitacura.', '#5E8B76'),
  ('manquehue', 'Cerro Manquehue', 'Vitacura', 1638, 800, 7, 4, 'Moderado',
   'Una de las cumbres más reconocibles de Santiago. Terreno suelto en el tramo final.', 'Acceso por Santa Teresa de Los Andes, Vitacura.', '#4F7E68'),
  ('pochoco', 'Cerro Pochoco', 'Lo Barnechea', 1806, 800, 6, 4, 'Moderado',
   'Subida constante con vista al valle de El Arrayán y a la cordillera.', 'Camino a Farellones, curva 1.', '#6F8F6A'),
  ('la-campana', 'Cerro La Campana', 'Región de Valparaíso', 1880, 1100, 14, 7, 'Difícil',
   'Parque nacional con bosque de robles. Darwin subió por aquí en 1834.', 'Sector Granizo, Olmué.', '#3B6A5A'),
  ('provincia', 'Cerro Provincia', 'Lo Barnechea', 2750, 1900, 16, 9, 'Difícil',
   'Exigente y largo. Desde arriba se ve la ciudad completa y la alta cordillera.', 'Sector San Carlos de Apoquindo.', '#2F5B4D'),
  ('ramon', 'Cerro Ramón', 'Peñalolén', 3249, 2300, 20, 12, 'Difícil',
   'El techo de la Sierra de Ramón. Se suele hacer en dos días con campamento.', 'Parque Quebrada de Macul, Peñalolén.', '#24493F');
