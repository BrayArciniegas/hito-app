import { randomUUID } from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import { supabase } from '@/lib/supabase';

import { useAuth } from './auth';
import { CERROS, type Cerro, type Dificultad, type Montanista } from './cerros';
import { type Punto } from './geo';

// Datos de la app guardados en Supabase. Los cambios se muestran al tiro
// (actualización optimista) y se guardan en segundo plano.
export type Cumbre = { cerroId: string; fecha: Date };

export type Actividad = {
  id: string;
  cerroId: string | null; // null si el cerro aún no está en Hito
  titulo: string;
  fecha: Date;
  duracionSeg: number;
  distanciaM: number;
  desnivelM: number;
  altitudMax: number | null;
  puntos: Punto[]; // reducidos hasta que se abre el recorrido
  puntosCompletos: boolean;
};

export type Salida = {
  id: string;
  cerroId: string;
  fechaHora: Date;
  puntoEncuentro: string;
  cupos: number;
  nota: string;
  organizador: string; // @usuario
  participantes: string[]; // @usuarios, incluye al organizador
};

export type NuevoCerro = {
  nombre: string;
  zona: string;
  altitud: number;
  dificultad: Dificultad;
};

type HitoState = {
  usuario: { id: string; nombre: string; usuario: string };
  cargando: boolean;
  recargar: () => Promise<void>;
  cerros: Cerro[];
  cerroPorId: (id: string | undefined | null) => Cerro | undefined;
  cumbres: Cumbre[];
  marcarCumbre: (cerroId: string) => void;
  cumbreDe: (cerroId: string) => Cumbre | undefined;
  actividades: Actividad[];
  guardarActividad: (a: Omit<Actividad, 'id' | 'puntosCompletos'>) => string;
  cargarPuntos: (id: string) => Promise<boolean>;
  actividadPorId: (id: string | undefined) => Actividad | undefined;
  agregarCerroPionero: (datos: NuevoCerro, actividadId?: string) => string;
  salidas: Salida[];
  crearSalida: (s: Omit<Salida, 'id' | 'organizador' | 'participantes'>) => string;
  alternarParticipacion: (salidaId: string) => void;
  ranking: Montanista[];
};

const HitoContext = createContext<HitoState | null>(null);

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const conArroba = (u: string | null | undefined) => (u ? `@${u}` : '@anónimo');

function avisarError(accion: string, error: { message: string } | null) {
  if (!error) return;
  console.warn(`[Hito] ${accion}:`, error.message);
  Alert.alert('No se pudo guardar', `${accion}. Revisa tu conexión e inténtalo de nuevo.`);
}

// ── Conversión de filas de Supabase a los tipos de la app ──
type FilaCerro = {
  id: string;
  nombre: string;
  zona: string;
  altitud: number;
  desnivel: number;
  distancia_km: number;
  horas: number;
  dificultad: Dificultad;
  descripcion: string;
  acceso: string;
  tono: string;
  lat: number | null;
  lon: number | null;
  aviso: string;
  revisado: string | null;
  pionero_fecha: string | null;
  pionero: { usuario: string } | null;
};

const aCerro = (f: FilaCerro): Cerro => ({
  id: f.id,
  nombre: f.nombre,
  zona: f.zona,
  altitud: f.altitud,
  desnivel: f.desnivel,
  distanciaKm: Number(f.distancia_km),
  horas: Number(f.horas),
  dificultad: f.dificultad,
  descripcion: f.descripcion,
  acceso: f.acceso,
  tono: f.tono,
  lat: f.lat,
  lon: f.lon,
  aviso: f.aviso,
  revisado: f.revisado,
  pionero: f.pionero && f.pionero_fecha ? { usuario: conArroba(f.pionero.usuario), fecha: new Date(f.pionero_fecha) } : undefined,
});

type FilaActividad = {
  id: string;
  cerro_id: string | null;
  titulo: string;
  fecha: string;
  duracion_seg: number;
  distancia_m: number;
  desnivel_m: number;
  altitud_max: number | null;
  miniatura: Punto[] | null;
};

const aActividad = (f: FilaActividad): Actividad => ({
  id: f.id,
  cerroId: f.cerro_id,
  titulo: f.titulo,
  fecha: new Date(f.fecha),
  duracionSeg: f.duracion_seg,
  distanciaM: Number(f.distancia_m),
  desnivelM: f.desnivel_m,
  altitudMax: f.altitud_max,
  puntos: f.miniatura ?? [],
  puntosCompletos: false,
});

type FilaSalida = {
  id: string;
  cerro_id: string;
  fecha_hora: string;
  punto_encuentro: string;
  cupos: number;
  nota: string;
  organizador: { usuario: string } | null;
  participantes: { perfil: { usuario: string } | null }[];
};

const aSalida = (f: FilaSalida): Salida => ({
  id: f.id,
  cerroId: f.cerro_id,
  fechaHora: new Date(f.fecha_hora),
  puntoEncuentro: f.punto_encuentro,
  cupos: f.cupos,
  nota: f.nota,
  organizador: conArroba(f.organizador?.usuario),
  participantes: f.participantes.map((p) => conArroba(p.perfil?.usuario)),
});

// Al cambiar de cuenta, el `key` reinicia todos los datos.
export function HitoProvider({ children }: { children: ReactNode }) {
  const { perfil } = useAuth();
  return <HitoDatos key={perfil?.id ?? 'sin-sesion'}>{children}</HitoDatos>;
}

function HitoDatos({ children }: { children: ReactNode }) {
  const { perfil } = useAuth();
  const yo = perfil ? conArroba(perfil.usuario) : '';
  const miId = perfil?.id ?? '';

  const [cargando, setCargando] = useState(false);
  const [cerros, setCerros] = useState<Cerro[]>(CERROS);
  const [cumbres, setCumbres] = useState<Cumbre[]>([]);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [salidas, setSalidas] = useState<Salida[]>([]);
  const [rankingFilas, setRankingFilas] = useState<{ id: string; nombre: string; usuario: string; cumbres: number; metros: number }[]>([]);

  const cargarSalidas = useCallback(async () => {
    const desde = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from('salidas')
      .select(
        'id, cerro_id, fecha_hora, punto_encuentro, cupos, nota, organizador:perfiles(usuario), participantes:salida_participantes(perfil:perfiles(usuario))',
      )
      .gte('fecha_hora', desde)
      .order('fecha_hora');
    if (!error && data) setSalidas((data as unknown as FilaSalida[]).map(aSalida));
  }, []);

  const cargarRanking = useCallback(async () => {
    const { data } = await supabase
      .from('ranking')
      .select('id, nombre, usuario, cumbres, metros')
      .order('cumbres', { ascending: false })
      .order('metros', { ascending: false })
      .limit(50);
    if (data) setRankingFilas(data);
  }, []);

  // Solo cambia el estado después de recibir las respuestas.
  const cargarTodo = useCallback(async () => {
    if (!miId) return;
    const [rCerros, rCumbres, rActs] = await Promise.all([
      supabase
        .from('cerros')
        .select('id, nombre, zona, altitud, desnivel, distancia_km, horas, dificultad, descripcion, acceso, tono, lat, lon, aviso, revisado, pionero_fecha, pionero:perfiles(usuario)')
        .order('altitud'),
      supabase.from('cumbres').select('cerro_id, fecha').eq('usuario_id', miId).order('fecha', { ascending: false }),
      supabase
        .from('actividades')
        .select('id, cerro_id, titulo, fecha, duracion_seg, distancia_m, desnivel_m, altitud_max, miniatura')
        .eq('usuario_id', miId)
        .order('fecha', { ascending: false }),
      cargarSalidas(),
      cargarRanking(),
    ]);
    if (rCerros.data?.length) {
      // Los cerros agregados por pioneros aparecen primero.
      const lista = (rCerros.data as unknown as FilaCerro[]).map(aCerro);
      setCerros([...lista.filter((c) => c.pionero), ...lista.filter((c) => !c.pionero)]);
    }
    if (rCumbres.data) setCumbres(rCumbres.data.map((c) => ({ cerroId: c.cerro_id, fecha: new Date(c.fecha) })));
    if (rActs.data) setActividades((rActs.data as FilaActividad[]).map(aActividad));
  }, [miId, cargarSalidas, cargarRanking]);

  // Trae todos los puntos GPS de un recorrido, solo cuando se abre.
  const cargarPuntos = useCallback(async (id: string) => {
    const { data, error } = await supabase.from('actividades').select('puntos').eq('id', id).maybeSingle();
    if (error || !data) return false;
    const puntos = (data.puntos ?? []) as Punto[];
    setActividades((prev) => prev.map((a) => (a.id === id ? { ...a, puntos, puntosCompletos: true } : a)));
    return true;
  }, []);

  // Deslizar para actualizar.
  const recargar = useCallback(async () => {
    setCargando(true);
    await cargarTodo();
    setCargando(false);
  }, [cargarTodo]);

  // Carga inicial al entrar (fuera del render, como una suscripción).
  useEffect(() => {
    let vigente = true;
    void Promise.resolve().then(() => (vigente ? cargarTodo() : undefined));
    return () => {
      vigente = false;
    };
  }, [cargarTodo]);

  const marcarCumbre = (cerroId: string) => {
    if (cumbres.some((c) => c.cerroId === cerroId)) return;
    setCumbres((prev) => [{ cerroId, fecha: new Date() }, ...prev]);
    void supabase
      .from('cumbres')
      .upsert({ usuario_id: miId, cerro_id: cerroId }, { onConflict: 'usuario_id,cerro_id', ignoreDuplicates: true })
      .then(({ error }) => {
        avisarError('Tu cumbre no se guardó', error);
        void cargarRanking();
      });
  };

  const ranking: Montanista[] = rankingFilas.map((r) => ({
    nombre: r.id === miId ? 'Tú' : r.nombre,
    usuario: conArroba(r.usuario),
    cumbres: r.cumbres,
    metros: r.metros,
    esTu: r.id === miId,
  }));

  const value: HitoState = {
    usuario: { id: miId, nombre: perfil?.nombre ?? '', usuario: yo },
    cargando,
    recargar,
    cerros,
    cerroPorId: (id) => cerros.find((c) => c.id === id),
    cumbres,
    marcarCumbre,
    cumbreDe: (cerroId) => cumbres.find((c) => c.cerroId === cerroId),
    actividades,
    guardarActividad: (a) => {
      const id = randomUUID();
      setActividades((prev) => [{ ...a, id, puntosCompletos: true }, ...prev]);
      void supabase
        .from('actividades')
        .insert({
          id,
          usuario_id: miId,
          cerro_id: a.cerroId,
          titulo: a.titulo,
          fecha: a.fecha.toISOString(),
          duracion_seg: Math.round(a.duracionSeg),
          distancia_m: Math.round(a.distanciaM * 10) / 10,
          desnivel_m: a.desnivelM,
          altitud_max: a.altitudMax,
          puntos: a.puntos,
        })
        .then(({ error }) => avisarError('Tu recorrido no se guardó', error));
      if (a.cerroId) marcarCumbre(a.cerroId);
      return id;
    },
    cargarPuntos,
    actividadPorId: (id) => actividades.find((a) => a.id === id),
    agregarCerroPionero: (datos, actividadId) => {
      let id = slug(datos.nombre) || randomUUID().slice(0, 8);
      if (cerros.some((c) => c.id === id)) id = `${id}-${randomUUID().slice(0, 4)}`;
      const act = actividades.find((a) => a.id === actividadId);
      const ahora = new Date();
      const cerro: Cerro = {
        id,
        nombre: datos.nombre,
        zona: datos.zona || 'Sin zona',
        altitud: datos.altitud,
        desnivel: act?.desnivelM ?? 0,
        distanciaKm: act ? Math.round(act.distanciaM / 100) / 10 : 0,
        horas: act ? Math.round(act.duracionSeg / 360) / 10 : 0,
        dificultad: datos.dificultad,
        descripcion: 'Cerro agregado por la comunidad de Hito.',
        acceso: 'Ruta registrada por su pionero.',
        tono: '#6B8F7E',
        pionero: { usuario: yo, fecha: ahora },
      };
      const titulo = `Subida al ${datos.nombre}`;
      setCerros((prev) => [cerro, ...prev]);
      setActividades((prev) => prev.map((a) => (a.id === actividadId ? { ...a, cerroId: id, titulo } : a)));
      setCumbres((prev) => [{ cerroId: id, fecha: ahora }, ...prev]);

      // En orden: el cerro debe existir antes de la cumbre y del recorrido.
      void (async () => {
        const { error } = await supabase.from('cerros').insert({
          id,
          nombre: cerro.nombre,
          zona: cerro.zona,
          altitud: cerro.altitud,
          desnivel: cerro.desnivel,
          distancia_km: cerro.distanciaKm,
          horas: cerro.horas,
          dificultad: cerro.dificultad,
          descripcion: cerro.descripcion,
          acceso: cerro.acceso,
          tono: cerro.tono,
          pionero_id: miId,
          pionero_fecha: ahora.toISOString(),
          estado: 'pendiente',
        });
        if (error) return avisarError('El cerro no se guardó', error);
        await supabase.from('cumbres').upsert({ usuario_id: miId, cerro_id: id }, { onConflict: 'usuario_id,cerro_id', ignoreDuplicates: true });
        if (actividadId) await supabase.from('actividades').update({ cerro_id: id, titulo }).eq('id', actividadId);
        void cargarRanking();
      })();
      return id;
    },
    salidas,
    crearSalida: (s) => {
      const id = randomUUID();
      setSalidas((prev) =>
        [...prev, { ...s, id, organizador: yo, participantes: [yo] }].sort((a, b) => a.fechaHora.getTime() - b.fechaHora.getTime()),
      );
      void supabase
        .from('salidas')
        .insert({
          id,
          cerro_id: s.cerroId,
          organizador_id: miId,
          fecha_hora: s.fechaHora.toISOString(),
          punto_encuentro: s.puntoEncuentro,
          cupos: s.cupos,
          nota: s.nota,
        })
        .then(({ error }) => avisarError('La salida no se publicó', error));
      return id;
    },
    alternarParticipacion: (salidaId) => {
      const salida = salidas.find((s) => s.id === salidaId);
      if (!salida || salida.organizador === yo) return;
      const dentro = salida.participantes.includes(yo);
      if (!dentro && salida.participantes.length >= salida.cupos) return;
      setSalidas((prev) =>
        prev.map((s) =>
          s.id === salidaId
            ? { ...s, participantes: dentro ? s.participantes.filter((p) => p !== yo) : [...s.participantes, yo] }
            : s,
        ),
      );
      const peticion = dentro
        ? supabase.from('salida_participantes').delete().eq('salida_id', salidaId).eq('usuario_id', miId)
        : supabase.from('salida_participantes').insert({ salida_id: salidaId, usuario_id: miId });
      void peticion.then(({ error }) => {
        if (error) {
          avisarError(dentro ? 'No pudimos sacarte de la salida' : 'No pudimos unirte a la salida', error);
          void cargarSalidas();
        }
      });
    },
    ranking,
  };

  return <HitoContext.Provider value={value}>{children}</HitoContext.Provider>;
}

export function useHito() {
  const ctx = useContext(HitoContext);
  if (!ctx) throw new Error('useHito debe usarse dentro de HitoProvider');
  return ctx;
}

// Un recorrido con todos sus puntos. Mientras cargan (o si fallan) se dibuja la versión reducida.
export function useActividad(id: string | undefined) {
  const { actividadPorId, cargarPuntos } = useHito();
  const [fallo, setFallo] = useState(false);
  const actividad = actividadPorId(id);
  const faltan = !!actividad && !actividad.puntosCompletos;

  useEffect(() => {
    if (!id || !faltan) return;
    let vigente = true;
    void cargarPuntos(id).then((ok) => {
      if (vigente) setFallo(!ok);
    });
    return () => {
      vigente = false;
    };
  }, [id, faltan, cargarPuntos]);

  return { actividad, cargandoRuta: faltan && !fallo };
}

export function cerrosDeCumbres(cumbres: Cumbre[], cerros: Cerro[]): (Cumbre & { cerro: Cerro })[] {
  return cumbres.flatMap((c) => {
    const cerro = cerros.find((x) => x.id === c.cerroId);
    return cerro ? [{ ...c, cerro }] : [];
  });
}

export function formatoFecha(fecha: Date) {
  return fecha.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatoFechaHora(fecha: Date) {
  const dia = fecha.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  const hora = fecha.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)} · ${hora}`;
}

export function formatoMetros(m: number) {
  return `${m.toLocaleString('es-CL')} m`;
}
