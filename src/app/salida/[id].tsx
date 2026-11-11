import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Share, Text, View } from 'react-native';

import { MountainArt } from '@/components/mountain-art';
import { Avatares } from '@/components/salida-card';
import { Boton, DificultadPill, Icon, Tarjeta } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { formatoFechaHora, formatoMetros, useHito } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

export default function SalidaScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { salidas, cerroPorId, usuario, alternarParticipacion } = useHito();
  const salida = salidas.find((s) => s.id === id);

  if (!salida) {
    return (
      <View style={styles.vacio}>
        <Text>Esta salida ya no existe.</Text>
      </View>
    );
  }

  const cerro = cerroPorId(salida.cerroId);
  const voy = salida.participantes.includes(usuario.usuario);
  const organizo = salida.organizador === usuario.usuario;
  const libres = salida.cupos - salida.participantes.length;

  const invitar = () =>
    Share.share({
      message: `Subo el ${cerro?.nombre ?? 'cerro'} el ${formatoFechaHora(salida.fechaHora)}. Punto de encuentro: ${salida.puntoEncuentro}. ¡Súmate en Hito!`,
    });

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: Spacing.xl * 2 }}>
      <MountainArt tono={cerro?.tono ?? Colors.verdeClaro} height={180} />
      <View style={styles.cuerpo}>
        <View style={{ gap: 6 }}>
          <Text style={styles.fecha}>{formatoFechaHora(salida.fechaHora)}</Text>
          <Text style={styles.nombre}>{cerro?.nombre}</Text>
          {cerro && (
            <View style={styles.fila}>
              <Text style={styles.detalle}>{formatoMetros(cerro.altitud)}</Text>
              <DificultadPill dificultad={cerro.dificultad} />
            </View>
          )}
        </View>

        <Tarjeta style={{ gap: Spacing.md }}>
          <Dato icon="map-marker-outline" titulo="Punto de encuentro" texto={salida.puntoEncuentro} />
          <Dato icon="account-star-outline" titulo="Organiza" texto={organizo ? 'Tú' : salida.organizador} />
          {salida.nota ? <Dato icon="message-text-outline" titulo="Nota" texto={salida.nota} /> : null}
        </Tarjeta>

        <View style={styles.grupo}>
          <View style={styles.fila}>
            <Text style={styles.subtitulo}>
              Van {salida.participantes.length} de {salida.cupos}
            </Text>
            {libres > 0 && <Text style={styles.libres}>· quedan {libres} cupos</Text>}
          </View>
          <Avatares usuarios={salida.participantes} max={8} tam={38} />
          {salida.participantes.map((p) => (
            <Text key={p} style={styles.participante}>
              {p === usuario.usuario ? 'Tú' : p}
              {p === salida.organizador ? ' · organiza' : ''}
            </Text>
          ))}
        </View>

        {organizo ? (
          <Boton titulo="Invitar amigos" icon="share-variant" onPress={invitar} variante="destacado" />
        ) : voy ? (
          <>
            <Boton titulo="Invitar amigos" icon="share-variant" onPress={invitar} />
            <Boton titulo="Ya no voy" variante="secundario" onPress={() => alternarParticipacion(salida.id)} />
          </>
        ) : libres > 0 ? (
          <Boton
            titulo="Unirme a la salida"
            icon="account-plus-outline"
            onPress={() => alternarParticipacion(salida.id)}
            variante="destacado"
          />
        ) : (
          <Text style={styles.completa}>La salida está completa.</Text>
        )}

        {cerro && (
          <Boton
            titulo="Ver ruta del cerro"
            icon="image-filter-hdr"
            variante="secundario"
            onPress={() => router.push({ pathname: '/cerro/[id]', params: { id: cerro.id } })}
          />
        )}
      </View>
    </ScrollView>
  );
}

function Dato({ icon, titulo, texto }: { icon: 'map-marker-outline' | 'account-star-outline' | 'message-text-outline'; titulo: string; texto: string }) {
  const Colors = useColors();
  const styles = useStyles();
  return (
    <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
      <Icon name={icon} size={20} color={Colors.marca} />
      <View style={{ flex: 1 }}>
        <Text style={styles.datoTitulo}>{titulo}</Text>
        <Text style={styles.datoTexto}>{texto}</Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  vacio: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  cuerpo: { padding: Spacing.md, gap: Spacing.md },
  fecha: { fontSize: 14, fontWeight: '800', color: Colors.textoDestacado },
  nombre: { fontSize: 26, fontWeight: '800', color: Colors.texto },
  fila: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  detalle: { fontSize: 14, color: Colors.textoSuave },
  grupo: { gap: Spacing.sm, backgroundColor: Colors.tarjeta, borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.borde },
  subtitulo: { fontSize: 17, fontWeight: '800', color: Colors.texto },
  libres: { fontSize: 14, color: Colors.textoDestacado, fontWeight: '700' },
  participante: { fontSize: 14, color: Colors.texto },
  datoTitulo: { fontSize: 12, fontWeight: '700', color: Colors.textoSuave },
  datoTexto: { fontSize: 15, color: Colors.texto, lineHeight: 21 },
  completa: { fontSize: 15, textAlign: 'center', color: Colors.textoSuave },
}));
