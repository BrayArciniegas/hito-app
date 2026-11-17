import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { supabase } from '@/lib/supabase';

export type Nivel = 'principiante' | 'intermedio' | 'experimentado';

export type Perfil = {
  id: string;
  usuario: string; // sin @
  nombre: string;
  comuna: string | null;
  nivel: Nivel;
};

type AuthState = {
  cargando: boolean;
  session: Session | null;
  perfil: Perfil | null;
  enviarCodigo: (email: string) => Promise<string | null>;
  verificarCodigo: (email: string, codigo: string) => Promise<string | null>;
  crearPerfil: (datos: Omit<Perfil, 'id'>) => Promise<string | null>;
  cerrarSesion: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

// Traduce los errores de Supabase a mensajes en español.
function mensajeError(msg: string) {
  const m = msg.toLowerCase();
  if (m.includes('rate limit') || m.includes('security purposes')) return 'Pediste muchos códigos seguidos. Espera un minuto e inténtalo de nuevo.';
  if (m.includes('expired') || m.includes('invalid')) return 'El código no es válido o ya expiró. Pide uno nuevo.';
  if (m.includes('duplicate') || m.includes('unique')) return 'Ese nombre de usuario ya está tomado. Prueba con otro.';
  if (m.includes('network')) return 'No hay conexión. Revisa tu internet.';
  return 'Algo salió mal. Inténtalo de nuevo.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [cargando, setCargando] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);

  const cargarPerfil = async (s: Session | null) => {
    if (!s) {
      setPerfil(null);
      return;
    }
    const { data } = await supabase
      .from('perfiles')
      .select('id, usuario, nombre, comuna, nivel')
      .eq('id', s.user.id)
      .maybeSingle();
    setPerfil((data as Perfil | null) ?? null);
  };

  useEffect(() => {
    let activo = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!activo) return;
      setSession(data.session);
      await cargarPerfil(data.session);
      if (activo) setCargando(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, s) => {
      setSession(s);
      // Se carga fuera del callback para no bloquear a Supabase.
      setTimeout(() => void cargarPerfil(s), 0);
    });
    return () => {
      activo = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value: AuthState = {
    cargando,
    session,
    perfil,
    enviarCodigo: async (email) => {
      const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
      return error ? mensajeError(error.message) : null;
    },
    verificarCodigo: async (email, codigo) => {
      const { data, error } = await supabase.auth.verifyOtp({ email, token: codigo, type: 'email' });
      if (error) return mensajeError(error.message);
      await cargarPerfil(data.session);
      return null;
    },
    crearPerfil: async (datos) => {
      if (!session) return 'Tu sesión expiró. Vuelve a entrar.';
      const nuevo: Perfil = { id: session.user.id, ...datos };
      const { error } = await supabase.from('perfiles').insert(nuevo);
      if (error) return mensajeError(error.message);
      setPerfil(nuevo);
      return null;
    },
    cerrarSesion: async () => {
      await supabase.auth.signOut();
      setPerfil(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
