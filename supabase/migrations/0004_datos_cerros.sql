-- Hito · datos de los cerros contrastados con fuentes públicas (30-12-2026)
-- Ejecutar una vez en Supabase, después de 0003_rendimiento.sql.
-- Coordenadas y altitudes: OpenStreetMap. Rutas: Wikiexplora, Andeshandbook, El Desconcierto.

begin;

alter table public.cerros
  add column lat double precision check (lat between -90 and 90),
  add column lon double precision check (lon between -180 and 180),
  add column aviso text not null default '',
  add column revisado date; -- cuándo se contrastaron los datos por última vez

update public.cerros set lat = -33.4402996, lon = -70.6434267, revisado = '2026-12-30',
  aviso = 'Tiene horario de cierre. Confírmalo antes de ir.'
  where id = 'santa-lucia';

update public.cerros set lat = -33.420324, lon = -70.6298493, revisado = '2026-12-30',
  desnivel = 208, distancia_km = 4.3,
  acceso = 'Entrada Pío Nono y sendero Zorro Vidal. Metro Baquedano.',
  aviso = 'El parque tiene horario de cierre. Confírmalo en parquemet.gob.cl antes de subir.'
  where id = 'san-cristobal';

update public.cerros set lat = -33.595406, lon = -70.7310362, revisado = '2026-12-30',
  altitud = 952,
  descripcion = 'Cerro isla al poniente de San Bernardo, con las ruinas de un pucará.',
  acceso = 'San Bernardo. Acceso por confirmar.',
  aviso = 'No pudimos verificar el acceso ni el horario. Confírmalos antes de ir.'
  where id = 'chena';

update public.cerros set lat = -33.3554004, lon = -70.5667529, revisado = '2026-12-30',
  altitud = 1316,
  acceso = 'Vía Café, Lo Curro (Vitacura), por confirmar.',
  aviso = 'La entrada por Vía Roja figura cerrada. Confirma el acceso antes de ir. Terreno suelto y sin agua en la ruta.'
  where id = 'manquehuito';

update public.cerros set lat = -33.3507682, lon = -70.5821636, revisado = '2026-12-30',
  altitud = 1635,
  acceso = 'Vía Café, Lo Curro (Vitacura), por confirmar.',
  aviso = 'La entrada por Vía Roja figura cerrada. Confirma el acceso antes de ir. Terreno suelto y sin agua en la ruta.'
  where id = 'manquehue';

update public.cerros set lat = -33.3545568, lon = -70.450163, revisado = '2026-12-30',
  altitud = 1804,
  acceso = 'El Arrayán, Lo Barnechea, por Camino El Alto.',
  aviso = 'Pendiente fuerte y mucho material suelto, sobre todo al bajar. Confirma el acceso antes de ir.'
  where id = 'pochoco';

update public.cerros set lat = -32.9539804, lon = -71.1205252, revisado = '2026-12-30',
  desnivel = 1538, distancia_km = 12.6, horas = 8,
  acceso = 'Sector Granizo, avenida Granizo paradero 45, Olmué.',
  aviso = 'La cumbre se cierra en invierno (desde junio) y hay hora límite para subir. Confirma fechas, horario y entrada con CONAF.'
  where id = 'la-campana';

update public.cerros set lat = -33.4264597, lon = -70.4348721, revisado = '2026-12-30',
  desnivel = 1816, distancia_km = 18.3,
  acceso = 'Puente Ñilhue, camino a Farellones.',
  aviso = 'Último ingreso a las 13:00, pero para la cumbre hay que partir temprano. La última agua está cerca del km 2. Lleva linterna. Confirma horario y tarifa.'
  where id = 'provincia';

update public.cerros set lat = -33.4857957, lon = -70.4387891, revisado = '2026-12-30',
  nombre = 'Cerro San Ramón', altitud = 3253,
  aviso = 'Alta montaña: solo con experiencia. No pudimos verificar la ruta ni el acceso. Confírmalos antes de ir.'
  where id = 'ramon';

commit;
