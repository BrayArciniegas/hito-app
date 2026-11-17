import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BannerSeguro } from '@/components/banner-seguro';
import { CerroCard } from '@/components/cerro-card';
import { Icon, Titulo } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { CERROS, type Dificultad } from '@/data/cerros';
import { useHito } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

const FILTROS: ('Todos' | Dificultad)[] = ['Todos', 'Fácil', 'Moderado', 'Difícil'];

export default function ExplorarScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { cumbres, cerros } = useHito();
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>('Todos');

  const lista = filtro === 'Todos' ? cerros : cerros.filter((c) => c.dificultad === filtro);
  // El reto cuenta solo los cerros clásicos de Santiago.
  const hechas = CERROS.filter((c) => cumbres.some((x) => x.cerroId === c.id)).length;
  const total = CERROS.length;

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.header}>
        <View style={styles.marca}>
          <Image source={require('@/assets/images/hito-icono.png')} style={styles.logo} />
          <View>
            <Text style={styles.marcaNombre}>Hito</Text>
            <Text style={styles.marcaLema}>Tus cerros, tus cumbres</Text>
          </View>
        </View>

        <View style={styles.reto}>
          <View style={styles.retoFila}>
            <Icon name="trophy-outline" size={20} color={Colors.crema} />
            <Text style={styles.retoTitulo}>Reto: cumbres de Santiago</Text>
          </View>
          <View style={styles.barra}>
            <View style={[styles.barraLlena, { width: `${(hechas / total) * 100}%` }]} />
          </View>
          <Text style={styles.retoTexto}>
            {hechas} de {total} cumbres · te faltan {total - hechas}
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.contenido}>
        <BannerSeguro />
        <Titulo>Cerros cerca de ti</Titulo>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtros}>
          {FILTROS.map((f) => {
            const activo = f === filtro;
            return (
              <Pressable
                key={f}
                onPress={() => setFiltro(f)}
                style={[styles.chip, activo && styles.chipActivo]}>
                <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>{f}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        {lista.map((cerro) => (
          <CerroCard key={cerro.id} cerro={cerro} />
        ))}
        <Text style={styles.nota}>Prototipo con datos de ejemplo.</Text>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  header: {
    backgroundColor: Colors.verde,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomLeftRadius: Radius.lg,
    borderBottomRightRadius: Radius.lg,
    gap: Spacing.md,
  },
  marca: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingTop: Spacing.sm },
  logo: { width: 48, height: 48, borderRadius: 12 },
  marcaNombre: { fontSize: 26, fontWeight: '900', color: Colors.crema, letterSpacing: 1 },
  marcaLema: { fontSize: 13, color: Colors.piedra },
  reto: { backgroundColor: Colors.verdeMedio, borderRadius: Radius.md, padding: Spacing.md, gap: Spacing.sm },
  retoFila: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  retoTitulo: { fontSize: 16, fontWeight: '700', color: Colors.crema },
  barra: { height: 10, backgroundColor: Colors.verde, borderRadius: 999, overflow: 'hidden' },
  barraLlena: { height: '100%', backgroundColor: Colors.destacado, borderRadius: 999 },
  retoTexto: { fontSize: 13, color: Colors.crema },
  contenido: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl * 2 },
  filtros: { gap: Spacing.sm },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Colors.tarjeta,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  chipActivo: { backgroundColor: Colors.verde, borderColor: Colors.verde },
  chipTexto: { fontSize: 14, color: Colors.texto, fontWeight: '600' },
  chipTextoActivo: { color: Colors.crema },
  nota: { textAlign: 'center', fontSize: 12, color: Colors.textoSuave },
}));
