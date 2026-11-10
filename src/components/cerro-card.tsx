import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MountainArt } from '@/components/mountain-art';
import { DificultadPill, Icon } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Cerro } from '@/data/cerros';
import { formatoMetros, useHito } from '@/data/store';

export function CerroCard({ cerro }: { cerro: Cerro }) {
  const { cumbreDe } = useHito();
  const hecha = !!cumbreDe(cerro.id);

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/cerro/[id]', params: { id: cerro.id } })}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}>
      <View style={styles.arte}>
        <MountainArt tono={cerro.tono} height={110} />
        {hecha && (
          <View style={styles.badge}>
            <Icon name="flag-variant" size={14} color={Colors.verde} />
            <Text style={styles.badgeText}>Cumbre</Text>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <View style={styles.fila}>
          <Text style={styles.nombre} numberOfLines={1}>
            {cerro.nombre}
          </Text>
          <DificultadPill dificultad={cerro.dificultad} />
        </View>
        <Text style={styles.zona}>{cerro.zona}</Text>
        <View style={styles.datos}>
          <Dato icon="summit" texto={formatoMetros(cerro.altitud)} />
          <Dato icon="map-marker-distance" texto={`${cerro.distanciaKm} km`} />
          <Dato icon="clock-outline" texto={`${cerro.horas} h`} />
        </View>
      </View>
    </Pressable>
  );
}

function Dato({ icon, texto }: { icon: 'summit' | 'map-marker-distance' | 'clock-outline'; texto: string }) {
  return (
    <View style={styles.dato}>
      <Icon name={icon} size={15} color={Colors.textoSuave} />
      <Text style={styles.datoTexto}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.tarjeta,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  arte: { height: 110 },
  badge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.crema,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: Colors.verde },
  info: { padding: Spacing.md, gap: 4 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  nombre: { flex: 1, fontSize: 17, fontWeight: '700', color: Colors.texto },
  zona: { fontSize: 13, color: Colors.textoSuave },
  datos: { flexDirection: 'row', gap: Spacing.md, marginTop: 6 },
  dato: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  datoTexto: { fontSize: 13, color: Colors.textoSuave },
});
