import { createContext, useContext, useState, type ReactNode } from 'react';

import { CERROS, type Cerro } from './cerros';

// Estado del prototipo en memoria. Más adelante esto vivirá en Supabase.
export type Cumbre = { cerroId: string; fecha: Date };

type HitoState = {
  usuario: { nombre: string; usuario: string };
  cumbres: Cumbre[];
  marcarCumbre: (cerroId: string) => void;
  cumbreDe: (cerroId: string) => Cumbre | undefined;
};

const HitoContext = createContext<HitoState | null>(null);

const hace = (dias: number) => new Date(Date.now() - dias * 24 * 60 * 60 * 1000);

export function HitoProvider({ children }: { children: ReactNode }) {
  const [cumbres, setCumbres] = useState<Cumbre[]>([
    { cerroId: 'santa-lucia', fecha: hace(40) },
    { cerroId: 'san-cristobal', fecha: hace(12) },
  ]);

  const value: HitoState = {
    usuario: { nombre: 'Montañista', usuario: '@tu.usuario' },
    cumbres,
    marcarCumbre: (cerroId) =>
      setCumbres((prev) =>
        prev.some((c) => c.cerroId === cerroId)
          ? prev
          : [{ cerroId, fecha: new Date() }, ...prev],
      ),
    cumbreDe: (cerroId) => cumbres.find((c) => c.cerroId === cerroId),
  };

  return <HitoContext.Provider value={value}>{children}</HitoContext.Provider>;
}

export function useHito() {
  const ctx = useContext(HitoContext);
  if (!ctx) throw new Error('useHito debe usarse dentro de HitoProvider');
  return ctx;
}

export function cerrosDeCumbres(cumbres: Cumbre[]): (Cumbre & { cerro: Cerro })[] {
  return cumbres.flatMap((c) => {
    const cerro = CERROS.find((x) => x.id === c.cerroId);
    return cerro ? [{ ...c, cerro }] : [];
  });
}

export function formatoFecha(fecha: Date) {
  return fecha.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatoMetros(m: number) {
  return `${m.toLocaleString('es-CL')} m`;
}
