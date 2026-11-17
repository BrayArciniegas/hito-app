import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Share, Text, View } from 'react-native';

import { Icon } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { horaCorta, linkMapa, useSeguridad } from '@/data/seguridad';
import { makeStyles, useColors } from '@/theme';

// Aviso visible mientras hay una salida segura activa.
export function BannerSeguro() {
  const Colors = useColors();
  const styles = useStyles();
  const { activa, llegueBien } = useSeguridad();
  const [ahora, setAhora] = useState(() => Date.now());

  // Refresca cada minuto para saber si ya pasó la hora de regreso.
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 60 * 1000);
    return () => clearInterval(t);
  }, []);

  if (!activa) return null;
  const atrasado = ahora > activa.regresoEstimado.getTime();

  const compartirUbicacion = async () => {
    let lat = activa.ultimaLat;
    let lon = activa.ultimaLon;
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        lat = pos.coords.latitude;
        lon = pos.coords.longitude;
      }
    } catch {
      // Se usa la última ubicación guardada.
    }
    if (lat == null || lon == null) {
      Alert.alert('Sin ubicación', 'No pudimos obtener tu ubicación. Revisa que el GPS esté activo.');
      return;
    }
    await Share.share({
      message: `Estoy en ${activa.cerroNombre}. Mi ubicación: ${linkMapa(lat, lon)}\nVuelvo a las ${horaCorta(activa.regresoEstimado)}. — Hito`,
    });
  };

  const confirmarLlegada = () =>
    Alert.alert('¿Llegaste bien?', 'Se cierra tu salida segura. Avísale a tus contactos que ya bajaste.', [
      { text: 'Todavía no', style: 'cancel' },
      {
        text: 'Llegué bien',
        onPress: async () => {
          await llegueBien();
          await Share.share({ message: `Ya bajé de ${activa.cerroNombre}, llegué bien. — Hito` });
        },
      },
    ]);

  return (
    <View style={[styles.banner, atrasado && styles.atrasado]}>
      <View style={styles.fila}>
        <Icon
          name={atrasado ? 'alert-circle-outline' : 'shield-check-outline'}
          size={22}
          color={atrasado ? Colors.error : Colors.textoDestacado}
        />
        <View style={{ flex: 1 }}>
          <Text style={[styles.titulo, atrasado && { color: Colors.error }]}>
            {atrasado ? 'Pasó tu hora de regreso' : 'Salida segura activa'}
          </Text>
          <Text style={styles.detalle}>
            {activa.cerroNombre} · regreso {horaCorta(activa.regresoEstimado)}
          </Text>
        </View>
      </View>
      <View style={styles.fila}>
        <Pressable onPress={() => void compartirUbicacion()} style={({ pressed }) => [styles.boton, pressed && { opacity: 0.8 }]}>
          <Icon name="map-marker-radius-outline" size={18} color={Colors.marca} />
          <Text style={styles.botonTexto}>Compartir ubicación</Text>
        </Pressable>
        <Pressable onPress={confirmarLlegada} style={({ pressed }) => [styles.boton, styles.llegue, pressed && { opacity: 0.8 }]}>
          <Icon name="home-outline" size={18} color={Colors.sobreDestacado} />
          <Text style={[styles.botonTexto, { color: Colors.sobreDestacado }]}>Llegué bien</Text>
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = makeStyles((Colors) => ({
  banner: {
    backgroundColor: Colors.destacadoSuave,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.destacado,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  atrasado: { borderColor: Colors.error, borderWidth: 2 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  titulo: { fontSize: 15, fontWeight: '800', color: Colors.destacadoOscuro },
  detalle: { fontSize: 13, color: Colors.destacadoOscuro },
  boton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: Radius.sm,
    backgroundColor: Colors.tarjeta,
  },
  llegue: { backgroundColor: Colors.destacado },
  botonTexto: { fontSize: 13, fontWeight: '700', color: Colors.marca },
}));
