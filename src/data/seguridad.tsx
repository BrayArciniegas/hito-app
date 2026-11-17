import { randomUUID } from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import { supabase } from '@/lib/supabase';

import { useAuth } from './auth';

// "Avisa si no vuelvo": ficha médica, contactos de confianza y salida segura activa.
export type GrupoSanguineo = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export const GRUPOS: GrupoSanguineo[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export type Ficha = { grupoSanguineo: GrupoSanguineo | null; alergias: string; condiciones: string };
export type Contacto = { id: string; nombre: string; telefono: string };

export type SalidaSegura = {
  id: string;
  cerroId: string | null;
  cerroNombre: string;
  inicio: Date;
  regresoEstimado: Date;
  ultimaLat: number | null;
  ultimaLon: number | null;
  ultimaActualizacion: Date | null;
};

// Números de emergencia de Chile.
export const EMERGENCIAS = [
  { nombre: 'Socorro Andino', numero: '136', detalle: 'Rescate en montaña' },
  { nombre: 'SAMU', numero: '131', detalle: 'Ambulancia' },
  { nombre: 'Carabineros', numero: '133', detalle: 'Policía' },
  { nombre: 'Bomberos', numero: '132', detalle: 'Incendios y rescate' },
];

const CADA_CUANTO_UBICACION = 2 * 60 * 1000; // guardar la ubicación cada 2 minutos

type SeguridadState = {
  ficha: Ficha;
  guardarFicha: (f: Ficha) => Promise<boolean>;
  contactos: Contacto[];
  agregarContacto: (nombre: string, telefono: string) => Promise<string | null>;
  borrarContacto: (id: string) => void;
  activa: SalidaSegura | null;
  activar: (datos: { cerroId: string | null; cerroNombre: string; regresoEstimado: Date }) => Promise<SalidaSegura | null>;
  actualizarUbicacion: (lat: number, lon: number) => void;
  llegueBien: () => Promise<void>;
};

const SeguridadContext = createContext<SeguridadState | null>(null);

const FICHA_VACIA: Ficha = { grupoSanguineo: null, alergias: '', condiciones: '' };

type FilaSalidaSegura = {
  id: string;
  cerro_id: string | null;
  cerro_nombre: string;
  inicio: string;
  regreso_estimado: string;
  ultima_lat: number | null;
  ultima_lon: number | null;
  ultima_actualizacion: string | null;
};

const aSalidaSegura = (f: FilaSalidaSegura): SalidaSegura => ({
  id: f.id,
  cerroId: f.cerro_id,
  cerroNombre: f.cerro_nombre,
  inicio: new Date(f.inicio),
  regresoEstimado: new Date(f.regreso_estimado),
  ultimaLat: f.ultima_lat,
  ultimaLon: f.ultima_lon,
  ultimaActualizacion: f.ultima_actualizacion ? new Date(f.ultima_actualizacion) : null,
});

// Al cambiar de cuenta, el `key` reinicia todo.
export function SeguridadProvider({ children }: { children: ReactNode }) {
  const { perfil } = useAuth();
  return <SeguridadDatos key={perfil?.id ?? 'sin-sesion'}>{children}</SeguridadDatos>;
}

function SeguridadDatos({ children }: { children: ReactNode }) {
  const { perfil } = useAuth();
  const miId = perfil?.id ?? '';
  const [ficha, setFicha] = useState<Ficha>(FICHA_VACIA);
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [activa, setActiva] = useState<SalidaSegura | null>(null);
  const ultimoEnvio = useRef(0);

  const cargar = useCallback(async () => {
    if (!miId) return;
    const [rFicha, rContactos, rActiva] = await Promise.all([
      supabase.from('fichas_emergencia').select('grupo_sanguineo, alergias, condiciones').eq('usuario_id', miId).maybeSingle(),
      supabase.from('contactos_emergencia').select('id, nombre, telefono').eq('usuario_id', miId).order('creado_en'),
      supabase
        .from('salidas_seguras')
        .select('id, cerro_id, cerro_nombre, inicio, regreso_estimado, ultima_lat, ultima_lon, ultima_actualizacion')
        .eq('usuario_id', miId)
        .eq('estado', 'activa')
        .maybeSingle(),
    ]);
    if (rFicha.data) {
      setFicha({
        grupoSanguineo: rFicha.data.grupo_sanguineo as GrupoSanguineo | null,
        alergias: rFicha.data.alergias,
        condiciones: rFicha.data.condiciones,
      });
    }
    if (rContactos.data) setContactos(rContactos.data);
    setActiva(rActiva.data ? aSalidaSegura(rActiva.data as FilaSalidaSegura) : null);
  }, [miId]);

  // Carga inicial (fuera del render, como una suscripción).
  useEffect(() => {
    let vigente = true;
    void Promise.resolve().then(() => (vigente ? cargar() : undefined));
    return () => {
      vigente = false;
    };
  }, [cargar]);

  const value: SeguridadState = {
    ficha,
    guardarFicha: async (f) => {
      setFicha(f);
      const { error } = await supabase.from('fichas_emergencia').upsert({
        usuario_id: miId,
        grupo_sanguineo: f.grupoSanguineo,
        alergias: f.alergias.trim(),
        condiciones: f.condiciones.trim(),
        actualizado_en: new Date().toISOString(),
      });
      if (error) Alert.alert('No se pudo guardar', 'Tu ficha no se guardó. Revisa tu conexión.');
      return !error;
    },
    contactos,
    agregarContacto: async (nombre, telefono) => {
      const n = nombre.trim();
      const t = telefono.replace(/[^\d+ ]/g, '').trim();
      if (n.length < 2) return 'Escribe el nombre del contacto.';
      if (!/^\+?[0-9 ]{8,16}$/.test(t)) return 'Escribe un teléfono válido, por ejemplo +56 9 1234 5678.';
      if (contactos.length >= 5) return 'Puedes tener hasta 5 contactos.';
      const nuevo: Contacto = { id: randomUUID(), nombre: n, telefono: t };
      setContactos((prev) => [...prev, nuevo]);
      const { error } = await supabase.from('contactos_emergencia').insert({ ...nuevo, usuario_id: miId });
      if (error) {
        setContactos((prev) => prev.filter((c) => c.id !== nuevo.id));
        return 'No se pudo guardar el contacto. Revisa tu conexión.';
      }
      return null;
    },
    borrarContacto: (id) => {
      setContactos((prev) => prev.filter((c) => c.id !== id));
      void supabase.from('contactos_emergencia').delete().eq('id', id);
    },
    activa,
    activar: async ({ cerroId, cerroNombre, regresoEstimado }) => {
      const { data, error } = await supabase
        .from('salidas_seguras')
        .insert({
          usuario_id: miId,
          cerro_id: cerroId,
          cerro_nombre: cerroNombre,
          regreso_estimado: regresoEstimado.toISOString(),
        })
        .select('id, cerro_id, cerro_nombre, inicio, regreso_estimado, ultima_lat, ultima_lon, ultima_actualizacion')
        .single();
      if (error || !data) {
        Alert.alert('No se pudo activar', 'Revisa tu conexión e inténtalo de nuevo.');
        return null;
      }
      const s = aSalidaSegura(data as FilaSalidaSegura);
      setActiva(s);
      ultimoEnvio.current = 0;
      return s;
    },
    actualizarUbicacion: (lat, lon) => {
      if (!activa) return;
      const ahora = Date.now();
      if (ahora - ultimoEnvio.current < CADA_CUANTO_UBICACION) return;
      ultimoEnvio.current = ahora;
      const fecha = new Date(ahora);
      setActiva((prev) => (prev ? { ...prev, ultimaLat: lat, ultimaLon: lon, ultimaActualizacion: fecha } : prev));
      void supabase
        .from('salidas_seguras')
        .update({ ultima_lat: lat, ultima_lon: lon, ultima_actualizacion: fecha.toISOString() })
        .eq('id', activa.id);
    },
    llegueBien: async () => {
      if (!activa) return;
      const id = activa.id;
      setActiva(null);
      const { error } = await supabase
        .from('salidas_seguras')
        .update({ estado: 'finalizada', finalizada_en: new Date().toISOString() })
        .eq('id', id);
      if (error) {
        Alert.alert('No se pudo cerrar', 'Revisa tu conexión: tu salida segura sigue activa.');
        void cargar();
      }
    },
  };

  return <SeguridadContext.Provider value={value}>{children}</SeguridadContext.Provider>;
}

export function useSeguridad() {
  const ctx = useContext(SeguridadContext);
  if (!ctx) throw new Error('useSeguridad debe usarse dentro de SeguridadProvider');
  return ctx;
}

export function linkMapa(lat: number, lon: number) {
  return `https://maps.google.com/?q=${lat.toFixed(6)},${lon.toFixed(6)}`;
}

export function horaCorta(fecha: Date) {
  return fecha.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
}
