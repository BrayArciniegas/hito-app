import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';
import { HitoProvider } from '@/data/store';

export default function RootLayout() {
  return (
    <HitoProvider>
      <StatusBar style="light" />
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
        <Stack.Screen
          name="cumbre/[id]"
          options={{ presentation: 'modal', title: 'Tu tarjeta de cumbre' }}
        />
      </Stack>
    </HitoProvider>
  );
}
