import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, type IconName, Tarjeta, Titulo } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { cerrosDeCumbres, formatoMetros, useHito } from '@/data/store';

type Insignia = { icon: IconName; nombre: string; logrado: boolean };

export default function PerfilScreen() {
  const { usuario, cumbres } = useHito();
  const lista = cerrosDeCumbres(cumbres);
  const masAlta = lista.reduce((m, c) => Math.max(m, c.cerro.altitud), 0);

  const insignias: Insignia[] = [
    { icon: 'shoe-print', nombre: 'Primera cumbre', logrado: lista.length >= 1 },
    { icon: 'numeric-3-circle-outline', nombre: '3 cumbres', logrado: lista.length >= 3 },
    { icon: 'image-filter-hdr', nombre: 'Sobre 1.500 m', logrado: masAlta >= 1500 },
    { icon: 'fire', nombre: 'Cerro difícil', logrado: lista.some((c) => c.cerro.dificultad === 'Difícil') },
    { icon: 'city-variant-outline', nombre: 'Clásicos urbanos', logrado: ['santa-lucia', 'san-cristobal'].every((id) => lista.some((c) => c.cerro.id === id)) },
    { icon: 'crown-outline', nombre: 'Reto completo', logrado: lista.length >= 9 },
  ];

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <ScrollView contentContainerStyle={styles.contenido}>
        <View style={styles.cabecera}>
          <View style={styles.avatar}>
            <Icon name="account" size={44} color={Colors.crema} />
          </View>
          <Text style={styles.nombre}>{usuario.nombre}</Text>
          <Text style={styles.usuario}>{usuario.usuario}</Text>
        </View>

        <Tarjeta style={styles.stats}>
          <Dato valor={String(lista.length)} etiqueta="Cumbres" />
          <Dato valor={masAlta ? formatoMetros(masAlta) : '—'} etiqueta="Más alta" />
          <Dato valor={String(insignias.filter((i) => i.logrado).length)} etiqueta="Insignias" />
        </Tarjeta>

        <Titulo>Insignias</Titulo>
        <View style={styles.grid}>
          {insignias.map((i) => (
            <View key={i.nombre} style={[styles.insignia, !i.logrado && { opacity: 0.4 }]}>
              <View style={[styles.insigniaIcono, i.logrado && { backgroundColor: Colors.verde }]}>
                <Icon name={i.logrado ? i.icon : 'lock-outline'} size={26} color={i.logrado ? Colors.crema : Colors.textoSuave} />
              </View>
              <Text style={styles.insigniaTexto}>{i.nombre}</Text>
            </View>
          ))}
        </View>

        <View style={styles.acerca}>
          <Image source={require('@/assets/images/hito-logo.png')} style={styles.logo} />
          <Text style={styles.nota}>Hito · prototipo v0.1 · datos de ejemplo</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Dato({ valor, etiqueta }: { valor: string; etiqueta: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={styles.datoValor}>{valor}</Text>
      <Text style={styles.datoEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl * 2 },
  cabecera: { alignItems: 'center', gap: 4, paddingTop: Spacing.md },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.verdeMedio,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  nombre: { fontSize: 22, fontWeight: '800', color: Colors.texto },
  usuario: { fontSize: 14, color: Colors.textoSuave },
  stats: { flexDirection: 'row' },
  datoValor: { fontSize: 18, fontWeight: '800', color: Colors.verde },
  datoEtiqueta: { fontSize: 12, color: Colors.textoSuave },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  insignia: {
    width: '31%',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.tarjeta,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  insigniaIcono: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.crema,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insigniaTexto: { fontSize: 12, fontWeight: '600', color: Colors.texto, textAlign: 'center' },
  acerca: { alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.lg },
  logo: { width: 120, height: 120 },
  nota: { fontSize: 12, color: Colors.textoSuave },
});
