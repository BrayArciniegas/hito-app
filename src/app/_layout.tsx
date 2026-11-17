import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import { AuthProvider, useAuth } from '@/data/auth';
import { SeguridadProvider } from '@/data/seguridad';
import { HitoProvider } from '@/data/store';
import { TemaProvider, useTema } from '@/theme';

// La pantalla de carga se mantiene hasta saber si hay una sesión guardada.
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <TemaProvider>
      <AuthProvider>
        <HitoProvider>
          <SeguridadProvider>
            <Navegacion />
          </SeguridadProvider>
        </HitoProvider>
      </AuthProvider>
    </TemaProvider>
  );
}

function Navegacion() {
  const { colores: Colors, oscuro } = useTema();
  const { cargando, session, perfil } = useAuth();

  // Color de fondo nativo (se ve detrás de las pantallas al navegar).
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(Colors.fondo);
  }, [Colors.fondo]);

  useEffect(() => {
    if (!cargando) void SplashScreen.hideAsync();
  }, [cargando]);

  if (cargando) return null;

  const conSesion = !!session;
  const listo = conSesion && !!perfil;

  return (
    <>
      <StatusBar style={oscuro ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.verde },
          headerTintColor: Colors.crema,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: Colors.fondo },
          headerBackButtonDisplayMode: 'minimal',
        }}>
        {/* Sin sesión: correo y código */}
        <Stack.Protected guard={!conSesion}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="codigo" options={{ title: 'Código' }} />
        </Stack.Protected>

        {/* Con sesión pero sin perfil: primer ingreso */}
        <Stack.Protected guard={conSesion && !perfil}>
          <Stack.Screen name="bienvenida" options={{ headerShown: false }} />
        </Stack.Protected>

        {/* App completa */}
        <Stack.Protected guard={listo}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="cerro/[id]" options={{ title: '' }} />
          <Stack.Screen name="cumbre/[id]" options={{ presentation: 'modal', title: 'Tu tarjeta de cumbre' }} />
          <Stack.Screen name="actividad/[id]" options={{ title: 'Tu recorrido' }} />
          <Stack.Screen name="compartir/[id]" options={{ presentation: 'modal', title: 'Compartir en historias' }} />
          <Stack.Screen name="pionero/[id]" options={{ presentation: 'modal', title: 'Cerro nuevo' }} />
          <Stack.Screen name="salida/[id]" options={{ title: 'Salida' }} />
          <Stack.Screen name="salida/nueva" options={{ presentation: 'modal', title: 'Organizar salida' }} />
          <Stack.Screen name="seguridad" options={{ title: 'Seguridad' }} />
          <Stack.Screen name="salida-segura" options={{ presentation: 'modal', title: 'Avisa si no vuelvo' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
