-- Hito · carga más liviana
-- Ejecutar una vez en Supabase: SQL Editor > New query > pegar todo > Run.
-- Debe ejecutarse ANTES de publicar la versión de la app que usa la columna "miniatura".

begin;

-- ─────────────────────────────────────────────
-- Recorridos: versión reducida para las listas
-- ─────────────────────────────────────────────

-- Elige hasta p_maximo puntos repartidos en todo el recorrido (incluye el primero y el último).
create function public.resumir_puntos(p_puntos jsonb, p_maximo integer default 40) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(p_puntos -> s.i order by s.i), '[]'::jsonb)
  from (
    select distinct
      case when a.n <= p_maximo then g.k else round(g.k * (a.n - 1)::numeric / (p_maximo - 1))::integer end as i
    from (select jsonb_array_length(p_puntos) as n) a
    cross join lateral generate_series(0, least(a.n, p_maximo) - 1) as g(k)
  ) s;
$$;

alter table public.actividades add column miniatura jsonb not null default '[]'::jsonb;
update public.actividades set miniatura = public.resumir_puntos(puntos);

create function public.actualizar_miniatura() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.miniatura := public.resumir_puntos(new.puntos);
  return new;
end;
$$;

create trigger actividades_miniatura
  before insert or update of puntos, miniatura on public.actividades
  for each row execute function public.actualizar_miniatura();

-- ─────────────────────────────────────────────
-- Ranking: totales ya calculados
-- Solo cuentan los cerros publicados, para que nadie suba inventando cerros.
-- ─────────────────────────────────────────────
create table public.ranking_totales (
  usuario_id uuid primary key references public.perfiles (id) on delete cascade,
  cumbres integer not null default 0,
  metros integer not null default 0
);

create index ranking_totales_orden_idx on public.ranking_totales (cumbres desc, metros desc);

-- Se puede leer, pero solo los triggers lo modifican.
alter table public.ranking_totales enable row level security;
create policy "Ranking visible para usuarios con sesión" on public.ranking_totales
  for select to authenticated using (true);
revoke all on public.ranking_totales from anon, authenticated;
grant select on public.ranking_totales to authenticated;

create function public.recalcular_ranking(p_usuario uuid) returns void
language sql security definer set search_path = '' as $$
  insert into public.ranking_totales (usuario_id, cumbres, metros)
  select p.id, count(ce.id)::integer, coalesce(sum(ce.desnivel), 0)::integer
  from public.perfiles p
  left join public.cumbres c on c.usuario_id = p.id
  left join public.cerros ce on ce.id = c.cerro_id and ce.estado = 'publicado'
  where p.id = p_usuario
  group by p.id
  on conflict (usuario_id) do update set cumbres = excluded.cumbres, metros = excluded.metros;
$$;

revoke all on function public.recalcular_ranking(uuid) from public, anon, authenticated;

create function public.ranking_al_cambiar_cumbre() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    perform public.recalcular_ranking(old.usuario_id);
  else
    perform public.recalcular_ranking(new.usuario_id);
  end if;
  return null;
end;
$$;

create trigger cumbres_ranking
  after insert or delete on public.cumbres
  for each row execute function public.ranking_al_cambiar_cumbre();

create function public.ranking_al_crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.recalcular_ranking(new.id);
  return null;
end;
$$;

create trigger perfiles_ranking
  after insert on public.perfiles
  for each row execute function public.ranking_al_crear_perfil();

-- Al aprobar un cerro o corregir su desnivel, se actualiza a quienes lo subieron.
create function public.ranking_al_cambiar_cerro() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.recalcular_ranking(c.usuario_id) from public.cumbres c where c.cerro_id = new.id;
  return null;
end;
$$;

create trigger cerros_ranking
  after update of estado, desnivel on public.cerros
  for each row
  when (old.estado is distinct from new.estado or old.desnivel is distinct from new.desnivel)
  execute function public.ranking_al_cambiar_cerro();

select public.recalcular_ranking(id) from public.perfiles;

-- Mismo nombre y columnas que antes: la app ya instalada sigue funcionando.
create or replace view public.ranking with (security_invoker = true) as
select p.id, p.nombre, p.usuario, t.cumbres, t.metros
from public.ranking_totales t
join public.perfiles p on p.id = t.usuario_id;

commit;
