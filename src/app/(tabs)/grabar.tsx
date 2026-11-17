import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BannerSeguro } from '@/components/banner-seguro';
import { RouteShape } from '@/components/route-shape';
import { Boton, Icon, Tarjeta, Titulo } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import {
  altitudMaxima,
  desnivelPositivo,
  distanciaTotal,
  formatoDuracion,
  formatoKm,
  rutaDemo,
  type Punto,
} from '@/data/geo';
import { useSeguridad } from '@/data/seguridad';
import { formatoMetros, useHito } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

type Estado = 'preparar' | 'grabando' | 'pausado';
const SEG_POR_PUNTO_DEMO = 20; // cada punto simulado equivale a 20 s de caminata

export default function GrabarScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { cerros, guardarActividad } = useHito();
  const { activa, actualizarUbicacion } = useSeguridad();
  // El GPS usa siempre la versión más reciente (la salida segura puede activarse después).
  const ubicacionRef = useRef(actualizarUbicacion);
  useEffect(() => {
    ubicacionRef.current = actualizarUbicacion;
  }, [actualizarUbicacion]);
  const { width } = useWindowDimensions();

  const [estado, setEstado] = useState<Estado>('preparar');
  const [cerroId, setCerroId] = useState<string | null>(null);
  const [puntos, setPuntos] = useState<Punto[]>([]);
  const [segundos, setSegundos] = useState(0);
  const [demo, setDemo] = useState(false);

  const gpsRef = useRef<Location.LocationSubscription | null>(null);
  const relojRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const demoRef = useRef<{ ruta: Punto[]; i: number } | null>(null);

  const detener = () => {
    gpsRef.current?.remove();
    gpsRef.current = null;
    if (relojRef.current) clearInterval(relojRef.current);
    relojRef.current = null;
  };

  useEffect(() => detener, []);

  const correrGps = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Sin permiso de ubicación', 'Hito necesita tu ubicación para grabar el recorrido. Puedes probar el modo demo.');
      return false;
    }
    gpsRef.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5 },
      (loc) => {
        setPuntos((prev) => [
          ...prev,
          { lat: loc.coords.latitude, lon: loc.coords.longitude, alt: loc.coords.altitude, t: loc.timestamp },
        ]);
        ubicacionRef.current(loc.coords.latitude, loc.coords.longitude);
      },
    );
    relojRef.current = setInterval(() => setSegundos((s) => s + 1), 1000);
    return true;
  };

  const correrDemo = () => {
    if (!demoRef.current) demoRef.current = { ruta: rutaDemo(), i: 0 };
    relojRef.current = setInterval(() => {
      const d = demoRef.current;
      if (!d || d.i >= d.ruta.length) return;
      const p = d.ruta[d.i];
      d.i += 1;
      setPuntos((prev) => [...prev, p]);
      setSegundos((s) => s + SEG_POR_PUNTO_DEMO);
    }, 200);
  };

  const iniciar = async (modoDemo: boolean) => {
    setDemo(modoDemo);
    setPuntos([]);
    setSegundos(0);
    demoRef.current = null;
    if (modoDemo) correrDemo();
    else if (!(await correrGps())) return;
    setEstado('grabando');
  };

  const pausar = () => {
    detener();
    setEstado('pausado');
  };

  const reanudar = async () => {
    if (demo) correrDemo();
    else if (!(await correrGps())) return;
    setEstado('grabando');
  };

  const reiniciar = () => {
    detener();
    setPuntos([]);
    setSegundos(0);
    setEstado('preparar');
  };

  const terminar = () => {
    detener();
    if (puntos.length < 2) {
      Alert.alert('Recorrido muy corto', 'Camina un poco más para poder guardar el recorrido.', [
        { text: 'Seguir', onPress: () => void reanudar() },
        { text: 'Descartar', style: 'destructive', onPress: reiniciar },
      ]);
      return;
    }
    const cerro = cerros.find((c) => c.id === cerroId);
    const id = guardarActividad({
      cerroId,
      titulo: cerro ? `Subida al ${cerro.nombre}` : 'Recorrido en un cerro nuevo',
      fecha: new Date(),
      duracionSeg: segundos,
      distanciaM: distanciaTotal(puntos),
      desnivelM: desnivelPositivo(puntos),
      altitudMax: altitudMaxima(puntos),
      puntos,
    });
    reiniciar();
    router.push({ pathname: '/actividad/[id]', params: { id } });
  };

  if (estado === 'preparar') {
    return (
      <SafeAreaView edges={['top']} style={styles.root}>
        <ScrollView contentContainerStyle={styles.contenido}>
          <Titulo>Grabar recorrido</Titulo>
          <BannerSeguro />
          <Text style={styles.sub}>¿A qué cerro vas?</Text>
          <View style={styles.opciones}>
            {cerros.map((c) => (
              <Opcion key={c.id} texto={c.nombre} activo={cerroId === c.id} onPress={() => setCerroId(c.id)} />
            ))}
            <Opcion
              texto="Un cerro que no está en Hito"
              icon="map-marker-plus-outline"
              activo={cerroId === null}
              onPress={() => setCerroId(null)}
            />
          </View>

          {cerroId === null && (
            <View style={styles.aviso}>
              <Icon name="star-four-points" size={18} color={Colors.destacadoOscuro} />
              <Text style={styles.avisoTexto}>
                Si llegas a la cumbre de un cerro nuevo, podrás agregarlo a Hito y quedar como su pionero.
              </Text>
            </View>
          )}

          {!activa && (
            <Pressable
              onPress={() => router.push({ pathname: '/salida-segura', params: cerroId ? { cerro: cerroId } : {} })}
              style={({ pressed }) => [styles.seguro, pressed && { opacity: 0.85 }]}>
              <Icon name="shield-account-outline" size={24} color={Colors.textoDestacado} />
              <View style={{ flex: 1 }}>
                <Text style={styles.seguroTitulo}>Avisa si no vuelvo</Text>
                <Text style={styles.seguroTexto}>Dile a alguien adónde vas y a qué hora vuelves</Text>
              </View>
              <Icon name="chevron-right" size={22} color={Colors.textoSuave} />
            </Pressable>
          )}

          <Pressable onPress={() => void iniciar(false)} style={({ pressed }) => [styles.grabar, pressed && { opacity: 0.85 }]}>
            <Icon name="record-circle-outline" size={28} color={Colors.sobreDestacado} />
            <Text style={styles.grabarTexto}>Iniciar con GPS</Text>
          </Pressable>
          <Boton titulo="Probar modo demo" icon="play-circle-outline" variante="secundario" onPress={() => void iniciar(true)} />
          <Text style={styles.nota}>
            El modo demo simula una subida de unos 50 minutos en 30 segundos, para probar la app sin salir.
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const distancia = distanciaTotal(puntos);
  const desnivel = desnivelPositivo(puntos);
  const altActual = puntos.at(-1)?.alt;

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <ScrollView contentContainerStyle={styles.contenido}>
        <View style={styles.estadoFila}>
          <View style={[styles.punto, estado === 'pausado' && { backgroundColor: Colors.piedraOscura }]} />
          <Text style={styles.estadoTexto}>
            {estado === 'grabando' ? 'Grabando' : 'En pausa'}
            {demo ? ' · modo demo' : ''}
          </Text>
        </View>

        <BannerSeguro />

        <Text style={styles.reloj}>{formatoDuracion(segundos)}</Text>

        <View style={styles.metricas}>
          <Metrica valor={formatoKm(distancia)} etiqueta="Distancia" />
          <Metrica valor={formatoMetros(desnivel)} etiqueta="Desnivel" />
          <Metrica valor={altActual != null ? formatoMetros(Math.round(altActual)) : '—'} etiqueta="Altitud" />
        </View>

        <Tarjeta style={styles.mapa}>
          {puntos.length < 2 ? (
            <Text style={styles.esperando}>Esperando señal GPS…</Text>
          ) : (
            <RouteShape puntos={puntos} width={width - Spacing.md * 4} height={240} color={Colors.textoDestacado} />
          )}
        </Tarjeta>

        <View style={styles.controles}>
          {estado === 'grabando' ? (
            <Boton titulo="Pausar" icon="pause" variante="secundario" onPress={pausar} style={{ flex: 1 }} />
          ) : (
            <Boton titulo="Reanudar" icon="play" variante="secundario" onPress={() => void reanudar()} style={{ flex: 1 }} />
          )}
          <Pressable onPress={terminar} style={({ pressed }) => [styles.terminar, pressed && { opacity: 0.85 }]}>
            <Icon name="flag-checkered" size={20} color={Colors.sobreDestacado} />
            <Text style={styles.terminarTexto}>Terminar</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Opcion({
  texto,
  activo,
  onPress,
  icon,
}: {
  texto: string;
  activo: boolean;
  onPress: () => void;
  icon?: 'map-marker-plus-outline';
}) {
  const Colors = useColors();
  const styles = useStyles();
  return (
    <Pressable onPress={onPress} style={[styles.opcion, activo && styles.opcionActiva]}>
      {icon && <Icon name={icon} size={16} color={activo ? Colors.crema : Colors.marca} />}
      <Text style={[styles.opcionTexto, activo && { color: Colors.crema }]}>{texto}</Text>
    </Pressable>
  );
}

function Metrica({ valor, etiqueta }: { valor: string; etiqueta: string }) {
  const styles = useStyles();
  return (
    <View style={styles.metrica}>
      <Text style={styles.metricaValor}>{valor}</Text>
      <Text style={styles.metricaEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl * 2 },
  sub: { fontSize: 15, fontWeight: '600', color: Colors.textoSuave },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Colors.tarjeta,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  opcionActiva: { backgroundColor: Colors.verde, borderColor: Colors.verde },
  opcionTexto: { fontSize: 14, fontWeight: '600', color: Colors.texto },
  aviso: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: Colors.destacadoSuave,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  avisoTexto: { flex: 1, fontSize: 14, color: Colors.destacadoOscuro, lineHeight: 20 },
  grabar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.destacado,
    paddingVertical: 18,
    borderRadius: Radius.lg,
    marginTop: Spacing.sm,
  },
  grabarTexto: { fontSize: 18, fontWeight: '800', color: Colors.sobreDestacado },
  seguro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.tarjeta,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.borde,
    padding: Spacing.md,
  },
  seguroTitulo: { fontSize: 16, fontWeight: '800', color: Colors.texto },
  seguroTexto: { fontSize: 13, color: Colors.textoSuave },
  nota: { fontSize: 12, color: Colors.textoSuave, textAlign: 'center' },
  estadoFila: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, alignSelf: 'center' },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.destacado },
  estadoTexto: { fontSize: 14, fontWeight: '700', color: Colors.textoSuave },
  reloj: { fontSize: 56, fontWeight: '800', color: Colors.marca, textAlign: 'center', fontVariant: ['tabular-nums'] },
  metricas: { flexDirection: 'row', gap: Spacing.sm },
  metrica: { flex: 1, backgroundColor: Colors.verde, borderRadius: Radius.md, padding: Spacing.md, alignItems: 'center' },
  metricaValor: { fontSize: 17, fontWeight: '800', color: Colors.crema },
  metricaEtiqueta: { fontSize: 12, color: Colors.piedra },
  mapa: { height: 272, alignItems: 'center', justifyContent: 'center' },
  esperando: { fontSize: 14, color: Colors.textoSuave },
  controles: { flexDirection: 'row', gap: Spacing.sm },
  terminar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.destacado,
    borderRadius: Radius.md,
    paddingVertical: 14,
  },
  terminarTexto: { fontSize: 16, fontWeight: '700', color: Colors.sobreDestacado },
}));
