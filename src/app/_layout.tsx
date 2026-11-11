import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import { HitoProvider } from '@/data/store';
import { TemaProvider, useTema } from '@/theme';

export default function RootLayout() {
  return (
    <TemaProvider>
      <HitoProvider>
        <Navegacion />
      </HitoProvider>
    </TemaProvider>
  );
}

function Navegacion() {
  const { colores: Colors, oscuro } = useTema();

  // Color de fondo nativo (se ve detrás de las pantallas al navegar).
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(Colors.fondo);
  }, [Colors.fondo]);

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
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="cerro/[id]" options={{ title: '' }} />
        <Stack.Screen name="cumbre/[id]" options={{ presentation: 'modal', title: 'Tu tarjeta de cumbre' }} />
        <Stack.Screen name="actividad/[id]" options={{ title: 'Tu recorrido' }} />
        <Stack.Screen name="compartir/[id]" options={{ presentation: 'modal', title: 'Compartir en historias' }} />
        <Stack.Screen name="pionero/[id]" options={{ presentation: 'modal', title: 'Cerro nuevo' }} />
        <Stack.Screen name="salida/[id]" options={{ title: 'Salida' }} />
        <Stack.Screen name="salida/nueva" options={{ presentation: 'modal', title: 'Organizar salida' }} />
      </Stack>
    </>
  );
}
