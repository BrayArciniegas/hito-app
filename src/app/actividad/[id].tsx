import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, useWindowDimensions, View } from 'react-native';

import { PioneroBadge } from '@/components/pionero-badge';
import { RouteShape } from '@/components/route-shape';
import { Boton, Icon, Stat, Tarjeta } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { formatoDuracion, formatoKm } from '@/data/geo';
import { formatoFecha, formatoMetros, useActividad, useHito } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

export default function ActividadScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cerroPorId } = useHito();
  const { width } = useWindowDimensions();
  const { actividad: act } = useActividad(id);

  if (!act) {
    return (
      <View style={styles.vacio}>
        <Text>No encontramos esta actividad.</Text>
      </View>
    );
  }

  const cerro = cerroPorId(act.cerroId);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.contenido}>
      <View style={{ gap: 4 }}>
        <Text style={styles.titulo}>{act.titulo}</Text>
        <Text style={styles.fecha}>{formatoFecha(act.fecha)}</Text>
        {cerro?.pionero && <PioneroBadge />}
      </View>

      <Tarjeta style={styles.ruta}>
        <RouteShape puntos={act.puntos} width={width - Spacing.md * 4} height={220} color={Colors.textoDestacado} />
      </Tarjeta>

      <Tarjeta style={styles.stats}>
        <Stat icon="map-marker-distance" valor={formatoKm(act.distanciaM)} etiqueta="Distancia" />
        <Stat icon="clock-outline" valor={formatoDuracion(act.duracionSeg)} etiqueta="Tiempo" />
        <Stat icon="trending-up" valor={formatoMetros(act.desnivelM)} etiqueta="Desnivel" />
        <Stat icon="summit" valor={act.altitudMax ? formatoMetros(act.altitudMax) : '—'} etiqueta="Máx." />
      </Tarjeta>

      {!act.cerroId && (
        <View style={styles.pionero}>
          <Icon name="star-four-points" size={26} color={Colors.textoDestacado} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.pioneroTitulo}>¿Subiste un cerro que no está en Hito?</Text>
            <Text style={styles.pioneroTexto}>
              Agrégalo con este recorrido como ruta. Quedarás registrado como su pionero: la primera persona en
              subirlo en Hito.
            </Text>
          </View>
        </View>
      )}

      <Boton
        titulo="Compartir en historias"
        icon="instagram"
        onPress={() => router.push({ pathname: '/compartir/[id]', params: { id: act.id } })}
      />
      {!act.cerroId && (
        <Boton
          titulo="Agregar cerro y ser pionero"
          icon="map-marker-plus-outline"
          variante="secundario"
          onPress={() => router.push({ pathname: '/pionero/[id]', params: { id: act.id } })}
        />
      )}
      {cerro && (
        <Boton
          titulo={`Ver ${cerro.nombre}`}
          icon="image-filter-hdr"
          variante="secundario"
          onPress={() => router.push({ pathname: '/cerro/[id]', params: { id: cerro.id } })}
        />
      )}
    </ScrollView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  vacio: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  contenido: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl * 2 },
  titulo: { fontSize: 24, fontWeight: '800', color: Colors.texto },
  fecha: { fontSize: 14, color: Colors.textoSuave },
  ruta: { alignItems: 'center' },
  stats: { flexDirection: 'row', paddingVertical: Spacing.md },
  pionero: {
    flexDirection: 'row',
    gap: Spacing.md,
    backgroundColor: Colors.destacadoSuave,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.destacado,
  },
  pioneroTitulo: { fontSize: 16, fontWeight: '800', color: Colors.destacadoOscuro },
  pioneroTexto: { fontSize: 14, lineHeight: 20, color: Colors.destacadoOscuro },
}));
