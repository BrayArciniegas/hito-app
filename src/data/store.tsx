import { createContext, useContext, useState, type ReactNode } from 'react';

import { CERROS, type Cerro, type Dificultad } from './cerros';
import { type Punto } from './geo';

// Estado del prototipo en memoria. Más adelante esto vivirá en Supabase.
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
  puntos: Punto[];
};

export type Salida = {
  id: string;
  cerroId: string;
  fechaHora: Date;
  puntoEncuentro: string;
  cupos: number;
  nota: string;
  organizador: string;
  participantes: string[]; // usuarios, incluye al organizador
};

export type NuevoCerro = {
  nombre: string;
  zona: string;
  altitud: number;
  dificultad: Dificultad;
};

type HitoState = {
  usuario: { nombre: string; usuario: string };
  cerros: Cerro[];
  cerroPorId: (id: string | undefined | null) => Cerro | undefined;
  cumbres: Cumbre[];
  marcarCumbre: (cerroId: string) => void;
  cumbreDe: (cerroId: string) => Cumbre | undefined;
  actividades: Actividad[];
  guardarActividad: (a: Omit<Actividad, 'id'>) => string;
  actividadPorId: (id: string | undefined) => Actividad | undefined;
  agregarCerroPionero: (datos: NuevoCerro, actividadId?: string) => string;
  salidas: Salida[];
  crearSalida: (s: Omit<Salida, 'id' | 'organizador' | 'participantes'>) => string;
  alternarParticipacion: (salidaId: string) => void;
};

const HitoContext = createContext<HitoState | null>(null);

const DIA = 24 * 60 * 60 * 1000;
const hace = (dias: number) => new Date(Date.now() - dias * DIA);
const enDias = (dias: number, hora: number, min = 0) => {
  const d = new Date(Date.now() + dias * DIA);
  d.setHours(hora, min, 0, 0);
  return d;
};
const nuevoId = () => Math.random().toString(36).slice(2, 10);
const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const YO = '@tu.usuario';

const SALIDAS_INICIALES: Salida[] = [
  {
    id: 's1',
    cerroId: 'manquehue',
    fechaHora: enDias(2, 7, 30),
    puntoEncuentro: 'Estacionamiento Santa Teresa de Los Andes',
    cupos: 8,
    nota: 'Ritmo tranquilo. Lleven 2 litros de agua y frontal por si bajamos tarde.',
    organizador: '@cami.cumbres',
    participantes: ['@cami.cumbres', '@diegotrek', '@vale.sube'],
  },
  {
    id: 's2',
    cerroId: 'pochoco',
    fechaHora: enDias(4, 8, 0),
    puntoEncuentro: 'Curva 1, camino a Farellones',
    cupos: 6,
    nota: 'Salida para principiantes. Vamos todos juntos hasta la cumbre.',
    organizador: '@mati_andes',
    participantes: ['@mati_andes', '@fer.cerros'],
  },
  {
    id: 's3',
    cerroId: 'provincia',
    fechaHora: enDias(6, 6, 0),
    puntoEncuentro: 'San Carlos de Apoquindo, entrada del parque',
    cupos: 5,
    nota: 'Ruta larga y exigente. Solo con experiencia previa sobre 2.000 m.',
    organizador: '@diegotrek',
    participantes: ['@diegotrek', '@tomas.hito', '@jose.montana', '@vale.sube'],
  },
];

export function HitoProvider({ children }: { children: ReactNode }) {
  const [cerros, setCerros] = useState<Cerro[]>(CERROS);
  const [cumbres, setCumbres] = useState<Cumbre[]>([
    { cerroId: 'santa-lucia', fecha: hace(40) },
    { cerroId: 'san-cristobal', fecha: hace(12) },
  ]);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [salidas, setSalidas] = useState<Salida[]>(SALIDAS_INICIALES);

  const marcarCumbre = (cerroId: string) =>
    setCumbres((prev) =>
      prev.some((c) => c.cerroId === cerroId) ? prev : [{ cerroId, fecha: new Date() }, ...prev],
    );

  const value: HitoState = {
    usuario: { nombre: 'Montañista', usuario: YO },
    cerros,
    cerroPorId: (id) => cerros.find((c) => c.id === id),
    cumbres,
    marcarCumbre,
    cumbreDe: (cerroId) => cumbres.find((c) => c.cerroId === cerroId),
    actividades,
    guardarActividad: (a) => {
      const id = nuevoId();
      setActividades((prev) => [{ ...a, id }, ...prev]);
      if (a.cerroId) marcarCumbre(a.cerroId);
      return id;
    },
    actividadPorId: (id) => actividades.find((a) => a.id === id),
    agregarCerroPionero: (datos, actividadId) => {
      let id = slug(datos.nombre) || nuevoId();
      if (cerros.some((c) => c.id === id)) id = `${id}-${nuevoId().slice(0, 4)}`;
      const act = actividades.find((a) => a.id === actividadId);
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
        pionero: { usuario: YO, fecha: new Date() },
      };
      setCerros((prev) => [cerro, ...prev]);
      if (actividadId) {
        setActividades((prev) =>
          prev.map((a) => (a.id === actividadId ? { ...a, cerroId: id, titulo: `Subida al ${datos.nombre}` } : a)),
        );
      }
      marcarCumbre(id);
      return id;
    },
    salidas,
    crearSalida: (s) => {
      const id = nuevoId();
      setSalidas((prev) =>
        [...prev, { ...s, id, organizador: YO, participantes: [YO] }].sort(
          (a, b) => a.fechaHora.getTime() - b.fechaHora.getTime(),
        ),
      );
      return id;
    },
    alternarParticipacion: (salidaId) =>
      setSalidas((prev) =>
        prev.map((s) => {
          if (s.id !== salidaId || s.organizador === YO) return s;
          const dentro = s.participantes.includes(YO);
          if (!dentro && s.participantes.length >= s.cupos) return s;
          return {
            ...s,
            participantes: dentro ? s.participantes.filter((p) => p !== YO) : [...s.participantes, YO],
          };
        }),
      ),
  };

  return <HitoContext.Provider value={value}>{children}</HitoContext.Provider>;
}

export function useHito() {
  const ctx = useContext(HitoContext);
  if (!ctx) throw new Error('useHito debe usarse dentro de HitoProvider');
  return ctx;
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
