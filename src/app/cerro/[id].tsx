import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, ScrollView, Text, View } from 'react-native';

import { CerroFoto, CreditoFoto } from '@/components/cerro-foto';
import { Boton, DificultadPill, Icon, Stat, Tarjeta } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { PioneroBadge } from '@/components/pionero-badge';
import { SalidaCard } from '@/components/salida-card';
import { formatoFecha, formatoMetros, useHito } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

export default function CerroScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cumbreDe, marcarCumbre, cerroPorId, salidas } = useHito();
  const cerro = cerroPorId(id);

  if (!cerro) {
    return (
      <View style={styles.vacio}>
        <Text>No encontramos este cerro.</Text>
      </View>
    );
  }

  const cumbre = cumbreDe(cerro.id);
  const salidasCerro = salidas.filter((s) => s.cerroId === cerro.id);
  const verTarjeta = () => router.push({ pathname: '/cumbre/[id]', params: { id: cerro.id } });

  const onMarcar = () => {
    Alert.alert(
      '¿Llegaste a la cumbre?',
      'En la app final esto se validará con el GPS de tu teléfono. En el prototipo se marca directo.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: '¡Llegué!',
          onPress: () => {
            marcarCumbre(cerro.id);
            verTarjeta();
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: Spacing.xl * 2 }}>
      <Stack.Screen options={{ title: cerro.nombre }} />
      <CerroFoto cerro={cerro} height={240} />
      <CreditoFoto cerroId={cerro.id} />

      <View style={styles.cuerpo}>
        <View style={styles.encabezado}>
          <Text style={styles.nombre}>{cerro.nombre}</Text>
          <View style={styles.fila}>
            <Icon name="map-marker-outline" size={16} color={Colors.textoSuave} />
            <Text style={styles.zona}>{cerro.zona}</Text>
            <DificultadPill dificultad={cerro.dificultad} />
          </View>
        </View>

        {cerro.pionero && (
          <View style={styles.pionero}>
            <PioneroBadge usuario={cerro.pionero.usuario} />
            <Text style={styles.pioneroTexto}>
              Primera cumbre registrada en Hito, el {formatoFecha(cerro.pionero.fecha)}.
            </Text>
          </View>
        )}

        <Tarjeta style={styles.stats}>
          <Stat icon="summit" valor={formatoMetros(cerro.altitud)} etiqueta="Altitud" />
          <Stat icon="trending-up" valor={formatoMetros(cerro.desnivel)} etiqueta="Desnivel" />
          <Stat icon="map-marker-distance" valor={`${cerro.distanciaKm.toLocaleString('es-CL')} km`} etiqueta="Ida y vuelta" />
          <Stat icon="clock-outline" valor={`${cerro.horas.toLocaleString('es-CL')} h`} etiqueta="Tiempo" />
        </Tarjeta>

        {cumbre && (
          <View style={styles.hecha}>
            <Icon name="flag-variant" size={20} color={Colors.marca} />
            <Text style={styles.hechaTexto}>Hiciste cumbre el {formatoFecha(cumbre.fecha)}</Text>
          </View>
        )}

        {!!cerro.aviso && (
          <View style={styles.aviso}>
            <Icon name="alert-outline" size={22} color={Colors.destacadoOscuro} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.avisoTitulo}>Antes de ir</Text>
              <Text style={styles.avisoTexto}>{cerro.aviso}</Text>
            </View>
          </View>
        )}

        <View style={styles.seccion}>
          <Text style={styles.subtitulo}>Sobre la ruta</Text>
          <Text style={styles.parrafo}>{cerro.descripcion}</Text>
        </View>

        <View style={styles.seccion}>
          <Text style={styles.subtitulo}>Cómo llegar</Text>
          <Text style={styles.parrafo}>{cerro.acceso}</Text>
          {cerro.revisado && (
            <Text style={styles.revisado}>
              Datos referenciales, revisados el {formatoFecha(new Date(`${cerro.revisado}T12:00:00`))}.
            </Text>
          )}
        </View>

        {cumbre ? (
          <Boton titulo="Ver mi tarjeta de cumbre" icon="card-account-details-star-outline" onPress={verTarjeta} />
        ) : (
          <Boton titulo="Marcar cumbre" icon="flag-checkered" onPress={onMarcar} />
        )}

        <View style={styles.seccion}>
          <Text style={styles.subtitulo}>Próximas salidas</Text>
          {salidasCerro.length === 0 ? (
            <Text style={styles.parrafo}>Nadie ha organizado una salida a este cerro todavía.</Text>
          ) : (
            salidasCerro.map((s) => <SalidaCard key={s.id} salida={s} />)
          )}
        </View>
        <Boton
          titulo="Organizar salida a este cerro"
          icon="account-group-outline"
          variante="secundario"
          onPress={() => router.push({ pathname: '/salida/nueva', params: { cerro: cerro.id } })}
        />
      </View>
    </ScrollView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  vacio: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  cuerpo: { padding: Spacing.md, gap: Spacing.md },
  encabezado: { gap: 6 },
  nombre: { fontSize: 26, fontWeight: '800', color: Colors.texto },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  zona: { fontSize: 14, color: Colors.textoSuave, marginRight: 4 },
  stats: { flexDirection: 'row', paddingVertical: Spacing.md },
  hecha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.suave,
    padding: Spacing.md,
    borderRadius: 14,
  },
  hechaTexto: { fontSize: 15, fontWeight: '600', color: Colors.marca, flex: 1 },
  aviso: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: Colors.destacadoSuave,
    borderRadius: 14,
    padding: Spacing.md,
  },
  avisoTitulo: { fontSize: 15, fontWeight: '800', color: Colors.destacadoOscuro },
  avisoTexto: { fontSize: 14, lineHeight: 20, color: Colors.destacadoOscuro },
  revisado: { fontSize: 12, color: Colors.textoSuave },
  seccion: { gap: Spacing.sm },
  pionero: {
    gap: Spacing.sm,
    backgroundColor: Colors.destacadoSuave,
    borderRadius: 14,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.destacado,
  },
  pioneroTexto: { fontSize: 14, color: Colors.destacadoOscuro, fontWeight: '600' },
  subtitulo: { fontSize: 17, fontWeight: '700', color: Colors.texto },
  parrafo: { fontSize: 15, lineHeight: 22, color: Colors.texto },
}));
