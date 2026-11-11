import { createContext, useContext, useState, type ReactNode } from 'react';
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';

// Paletas de la app. Las ilustraciones y las plantillas para historias
// no usan esto: mantienen siempre los colores de la marca (constants/theme.ts).
export type Modo = 'claro' | 'verdeOscuro' | 'negro';

const base = {
  destacado: '#F5B82E', // amarillo sol: lo importante
  sobreDestacado: '#2B1E00', // texto e íconos sobre el amarillo
  crema: '#F2EBDD', // texto sobre superficies verdes
  piedra: '#C8BCA8', // texto secundario sobre superficies verdes
};

const claro = {
  ...base,
  fondo: '#F7F3EA',
  tarjeta: '#FFFFFF',
  borde: '#E4DCCB',
  texto: '#1E2B26',
  textoSuave: '#5F6B66',
  verde: '#24493F', // superficies de marca: cabeceras, botones, chips activos
  verdeMedio: '#3B6A5A',
  verdeClaro: '#5E8B76',
  marca: '#24493F', // texto e íconos de marca sobre el fondo
  suave: '#F2EBDD', // superficies suaves: chips, avisos, botones secundarios
  piedraOscura: '#9C8F7A',
  destacadoSuave: '#FDF0CF',
  destacadoOscuro: '#7A5600',
  textoDestacado: '#8A6200', // amarillo legible sobre fondo claro
  error: '#B42318',
};

export type Paleta = typeof claro;

const verdeOscuro: Paleta = {
  ...base,
  fondo: '#0E1C17',
  tarjeta: '#152821',
  borde: '#22392F',
  texto: '#EEF2EC',
  textoSuave: '#9DB3A8',
  verde: '#2B5F4E',
  verdeMedio: '#3A7462',
  verdeClaro: '#5E9A82',
  marca: '#A8DCC3',
  suave: '#1D362D',
  piedraOscura: '#7F9289',
  destacadoSuave: '#3A2E0E',
  destacadoOscuro: '#FFD877',
  textoDestacado: '#F5B82E',
  error: '#FF8A7A',
};

const negro: Paleta = {
  ...base,
  fondo: '#000000',
  tarjeta: '#111413',
  borde: '#252A28',
  texto: '#F2F2F2',
  textoSuave: '#A0A7A4',
  verde: '#24493F',
  verdeMedio: '#2F5D50',
  verdeClaro: '#4F7E68',
  marca: '#9FD3B8',
  suave: '#1A1F1D',
  piedraOscura: '#7D8582',
  destacadoSuave: '#33280C',
  destacadoOscuro: '#FFD877',
  textoDestacado: '#F5B82E',
  error: '#FF8A7A',
};

export const PALETAS: Record<Modo, Paleta> = { claro, verdeOscuro, negro };
export const MODOS: { id: Modo; nombre: string }[] = [
  { id: 'claro', nombre: 'Claro' },
  { id: 'verdeOscuro', nombre: 'Verde oscuro' },
  { id: 'negro', nombre: 'Negro' },
];

type TemaState = { modo: Modo; setModo: (m: Modo) => void; colores: Paleta; oscuro: boolean };

const TemaContext = createContext<TemaState | null>(null);

export function TemaProvider({ children }: { children: ReactNode }) {
  const [modo, setModo] = useState<Modo>('verdeOscuro');
  const value: TemaState = { modo, setModo, colores: PALETAS[modo], oscuro: modo !== 'claro' };
  return <TemaContext.Provider value={value}>{children}</TemaContext.Provider>;
}

export function useTema() {
  const ctx = useContext(TemaContext);
  if (!ctx) throw new Error('useTema debe usarse dentro de TemaProvider');
  return ctx;
}

export function useColors() {
  return useTema().colores;
}

// Crea estilos que dependen de la paleta activa. Se calculan una vez por paleta.
type Estilo = ViewStyle | TextStyle | ImageStyle;
type NamedStyles<T> = { [P in keyof T]: Estilo };

export function makeStyles<T extends NamedStyles<T> | NamedStyles<any>>(fn: (c: Paleta) => T & NamedStyles<any>) {
  const cache = new Map<Paleta, T>();
  return function useStyles(): T {
    const c = useColors();
    const guardado = cache.get(c);
    if (guardado) return guardado;
    const estilos = StyleSheet.create(fn(c));
    cache.set(c, estilos);
    return estilos;
  };
}
