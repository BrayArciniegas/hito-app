import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Share, Text, View } from 'react-native';

import { MountainArt } from '@/components/mountain-art';
import { Boton } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { formatoFecha, formatoMetros, useHito } from '@/data/store';
import { makeStyles } from '@/theme';

// Tarjeta que el usuario comparte en sus historias al llegar a una cumbre.
export default function CumbreScreen() {
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cumbreDe, usuario, cumbres, cerroPorId } = useHito();
  const cerro = cerroPorId(id);
  const cumbre = cerro ? cumbreDe(cerro.id) : undefined;

  if (!cerro || !cumbre) {
    return (
      <View style={styles.vacio}>
        <Text>Aún no tienes esta cumbre.</Text>
      </View>
    );
  }

  const compartir = () =>
    Share.share({
      message: `¡Hice cumbre en el ${cerro.nombre} (${formatoMetros(cerro.altitud)})! Mi cumbre n.° ${cumbres.length} con Hito.`,
    });

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.contenido}>
      <View style={styles.card}>
        <MountainArt tono={cerro.tono} height={260} />
        <View style={styles.cardCuerpo}>
          <Text style={styles.etiqueta}>CUMBRE ALCANZADA</Text>
          <Text style={styles.nombre}>{cerro.nombre}</Text>
          <Text style={styles.altitud}>{formatoMetros(cerro.altitud)}</Text>
          <Text style={styles.fecha}>{formatoFecha(cumbre.fecha)}</Text>
          <View style={styles.pie}>
            <Image source={require('@/assets/images/hito-icono.png')} style={styles.logo} />
            <Text style={styles.pieTexto}>{usuario.usuario} · cumbre n.° {cumbres.length}</Text>
          </View>
        </View>
      </View>

      <Boton titulo="Compartir" icon="share-variant" onPress={compartir} />
      <Boton titulo="Listo" variante="secundario" onPress={() => router.back()} />
    </ScrollView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  vacio: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  contenido: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl * 2 },
  card: { backgroundColor: Colors.verde, borderRadius: Radius.lg, overflow: 'hidden' },
  cardCuerpo: { padding: Spacing.lg, gap: 4 },
  etiqueta: { fontSize: 12, fontWeight: '800', letterSpacing: 2, color: Colors.destacado },
  nombre: { fontSize: 28, fontWeight: '900', color: Colors.crema },
  altitud: { fontSize: 20, fontWeight: '700', color: Colors.piedra },
  fecha: { fontSize: 14, color: Colors.piedra },
  pie: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.md },
  logo: { width: 32, height: 32, borderRadius: 8 },
  pieTexto: { fontSize: 14, fontWeight: '600', color: Colors.crema },
}));
