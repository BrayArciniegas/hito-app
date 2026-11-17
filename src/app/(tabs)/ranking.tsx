import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, Titulo } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { formatoMetros, useHito } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

const MEDALLAS = ['#D9A520', '#A7A9AC', '#B87333'];

export default function RankingScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { ranking: tabla, cargando, recargar } = useHito();

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.contenido}
        refreshControl={<RefreshControl refreshing={cargando} onRefresh={() => void recargar()} tintColor={Colors.textoDestacado} />}>
        <Titulo>Ranking de Hito</Titulo>
        <Text style={styles.sub}>Cumbres acumuladas · desliza hacia abajo para actualizar</Text>
        {tabla.length === 0 && <Text style={styles.sub}>Todavía no hay cumbres registradas. ¡Sé el primero!</Text>}

        {tabla.map((p, i) => (
          <View key={p.usuario} style={[styles.fila, p.esTu && styles.filaYo]}>
            <View style={[styles.pos, i < 3 && { backgroundColor: MEDALLAS[i] }]}>
              <Text style={[styles.posTexto, i < 3 && { color: '#fff' }]}>{i + 1}</Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarTexto}>{p.nombre[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.nombre, p.esTu && { color: Colors.crema }]}>{p.nombre}</Text>
              <Text style={[styles.usuario, p.esTu && { color: Colors.piedra }]}>{p.usuario}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <View style={styles.cumbres}>
                <Icon name="flag-variant" size={14} color={p.esTu ? Colors.crema : Colors.marca} />
                <Text style={[styles.cumbresTexto, p.esTu && { color: Colors.crema }]}>{p.cumbres}</Text>
              </View>
              <Text style={[styles.usuario, p.esTu && { color: Colors.piedra }]}>{formatoMetros(p.metros)}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { padding: Spacing.md, gap: Spacing.sm, paddingBottom: Spacing.xl * 2 },
  sub: { fontSize: 14, color: Colors.textoSuave, marginBottom: Spacing.sm },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.tarjeta,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  filaYo: { backgroundColor: Colors.verde, borderColor: Colors.verde },
  pos: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.suave,
  },
  posTexto: { fontSize: 13, fontWeight: '800', color: Colors.marca },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.verdeClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTexto: { fontSize: 17, fontWeight: '800', color: Colors.crema },
  nombre: { fontSize: 15, fontWeight: '700', color: Colors.texto },
  usuario: { fontSize: 12, color: Colors.textoSuave },
  cumbres: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cumbresTexto: { fontSize: 16, fontWeight: '800', color: Colors.marca },
}));
