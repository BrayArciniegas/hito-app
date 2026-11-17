import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MountainArt } from '@/components/mountain-art';
import { RouteShape } from '@/components/route-shape';
import { Boton, Icon, type IconName, Tarjeta, Titulo } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/data/auth';
import { formatoDuracion, formatoKm } from '@/data/geo';
import { cerrosDeCumbres, formatoFecha, formatoMetros, useHito } from '@/data/store';
import { makeStyles, MODOS, PALETAS, useColors, useTema } from '@/theme';

type Insignia = { icon: IconName; nombre: string; logrado: boolean; destacada?: boolean };

export default function PerfilScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { modo, setModo } = useTema();
  const { usuario, cumbres, cerros, actividades } = useHito();
  const { cerrarSesion } = useAuth();
  const lista = cerrosDeCumbres(cumbres, cerros);
  const masAlta = lista.reduce((m, c) => Math.max(m, c.cerro.altitud), 0);
  const pionerias = cerros.filter((c) => c.pionero?.usuario === usuario.usuario).length;

  const insignias: Insignia[] = [
    { icon: 'shoe-print', nombre: 'Primera cumbre', logrado: lista.length >= 1 },
    { icon: 'numeric-3-circle-outline', nombre: '3 cumbres', logrado: lista.length >= 3 },
    { icon: 'image-filter-hdr', nombre: 'Sobre 1.500 m', logrado: masAlta >= 1500 },
    { icon: 'fire', nombre: 'Cerro difícil', logrado: lista.some((c) => c.cerro.dificultad === 'Difícil') },
    { icon: 'star-four-points', nombre: 'Pionero', logrado: pionerias > 0, destacada: true },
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
          <Dato valor={String(actividades.length)} etiqueta="Recorridos" />
          <Dato valor={String(pionerias)} etiqueta="Pionero" destacado={pionerias > 0} />
        </Tarjeta>

        <Titulo>Mis recorridos</Titulo>
        {actividades.length === 0 ? (
          <Pressable onPress={() => router.navigate('/grabar')}>
            <Tarjeta style={styles.vacioCaja}>
              <Icon name="record-circle-outline" size={22} color={Colors.textoDestacado} />
              <Text style={styles.vacio}>Aún no grabas recorridos. Toca aquí para grabar el primero.</Text>
            </Tarjeta>
          </Pressable>
        ) : (
          actividades.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => router.push({ pathname: '/actividad/[id]', params: { id: a.id } })}
              style={({ pressed }) => [styles.item, pressed && { opacity: 0.85 }]}>
              <View style={[styles.miniatura, { backgroundColor: Colors.verde }]}>
                <RouteShape puntos={a.puntos} width={72} height={72} grosor={2.5} padding={8} marcas={false} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.itemNombre} numberOfLines={1}>
                  {a.titulo}
                </Text>
                <Text style={styles.detalle}>
                  {formatoKm(a.distanciaM)} · {formatoDuracion(a.duracionSeg)} · {formatoMetros(a.desnivelM)}
                </Text>
              </View>
              <Icon name="chevron-right" size={22} color={Colors.textoSuave} />
            </Pressable>
          ))
        )}

        <Titulo>Mis cumbres</Titulo>
        {lista.map(({ cerro, fecha }) => (
          <Pressable
            key={cerro.id}
            onPress={() => router.push({ pathname: '/cumbre/[id]', params: { id: cerro.id } })}
            style={({ pressed }) => [styles.item, pressed && { opacity: 0.85 }]}>
            <View style={styles.miniatura}>
              <MountainArt tono={cerro.tono} width={72} height={72} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.itemNombre}>{cerro.nombre}</Text>
              <Text style={styles.detalle}>
                {formatoMetros(cerro.altitud)} · {formatoFecha(fecha)}
              </Text>
            </View>
            <Icon name="chevron-right" size={22} color={Colors.textoSuave} />
          </Pressable>
        ))}

        <Titulo>Insignias</Titulo>
        <View style={styles.grid}>
          {insignias.map((i) => {
            const fondo = i.logrado ? (i.destacada ? Colors.destacado : Colors.verde) : Colors.suave;
            return (
              <View key={i.nombre} style={[styles.insignia, !i.logrado && { opacity: 0.4 }]}>
                <View style={[styles.insigniaIcono, { backgroundColor: fondo }]}>
                  <Icon
                    name={i.logrado ? i.icon : 'lock-outline'}
                    size={26}
                    color={i.logrado ? (i.destacada ? Colors.sobreDestacado : Colors.crema) : Colors.textoSuave}
                  />
                </View>
                <Text style={styles.insigniaTexto}>{i.nombre}</Text>
              </View>
            );
          })}
        </View>

        <Pressable onPress={() => router.push('/seguridad')} style={({ pressed }) => [styles.item, pressed && { opacity: 0.85 }]}>
          <View style={[styles.miniatura, styles.seguridadIcono]}>
            <Icon name="shield-account-outline" size={32} color={Colors.textoDestacado} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.itemNombre}>Seguridad y emergencias</Text>
            <Text style={styles.detalle}>Contactos de confianza, ficha médica y números de emergencia</Text>
          </View>
          <Icon name="chevron-right" size={22} color={Colors.textoSuave} />
        </Pressable>

        <Titulo>Apariencia</Titulo>
        <View style={styles.temas}>
          {MODOS.map((m) => {
            const p = PALETAS[m.id];
            const activo = modo === m.id;
            return (
              <Pressable key={m.id} onPress={() => setModo(m.id)} style={[styles.tema, activo && styles.temaActivo]}>
                <View style={[styles.muestra, { backgroundColor: p.fondo, borderColor: p.borde }]}>
                  <View style={[styles.muestraBarra, { backgroundColor: p.verde }]} />
                  <View style={[styles.muestraTarjeta, { backgroundColor: p.tarjeta }]}>
                    <View style={[styles.muestraPunto, { backgroundColor: p.destacado }]} />
                  </View>
                </View>
                <Text style={[styles.temaTexto, activo && { color: Colors.marca }]}>{m.nombre}</Text>
              </Pressable>
            );
          })}
        </View>

        <Boton
          titulo="Cerrar sesión"
          icon="logout"
          variante="secundario"
          onPress={() =>
            Alert.alert('¿Cerrar sesión?', 'Tus cumbres y recorridos quedan guardados en tu cuenta.', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Cerrar sesión', style: 'destructive', onPress: () => void cerrarSesion() },
            ])
          }
        />

        <View style={styles.acerca}>
          <Image source={require('@/assets/images/hito-logo.png')} style={styles.logo} />
          <Text style={styles.nota}>Hito · v0.4</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Dato({ valor, etiqueta, destacado }: { valor: string; etiqueta: string; destacado?: boolean }) {
  const Colors = useColors();
  const styles = useStyles();
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={[styles.datoValor, destacado && { color: Colors.textoDestacado }]}>{valor}</Text>
      <Text style={styles.datoEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

const useStyles = makeStyles((Colors) => ({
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
  datoValor: { fontSize: 18, fontWeight: '800', color: Colors.marca },
  datoEtiqueta: { fontSize: 12, color: Colors.textoSuave },
  vacioCaja: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  vacio: { flex: 1, fontSize: 14, color: Colors.textoSuave },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.tarjeta,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  seguridadIcono: { backgroundColor: Colors.destacadoSuave, alignItems: 'center', justifyContent: 'center' },
  miniatura: { width: 72, height: 72, borderRadius: Radius.sm, overflow: 'hidden' },
  itemNombre: { fontSize: 16, fontWeight: '700', color: Colors.texto },
  detalle: { fontSize: 13, color: Colors.textoSuave },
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  insigniaTexto: { fontSize: 12, fontWeight: '600', color: Colors.texto, textAlign: 'center' },
  temas: { flexDirection: 'row', gap: Spacing.sm },
  tema: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    padding: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: Colors.tarjeta,
  },
  temaActivo: { borderColor: Colors.destacado },
  muestra: { width: '100%', height: 64, borderRadius: Radius.sm, borderWidth: 1, overflow: 'hidden', padding: 6, gap: 6 },
  muestraBarra: { height: 12, borderRadius: 3 },
  muestraTarjeta: { flex: 1, borderRadius: 4, justifyContent: 'center', paddingLeft: 6 },
  muestraPunto: { width: 10, height: 10, borderRadius: 5 },
  temaTexto: { fontSize: 13, fontWeight: '700', color: Colors.textoSuave },
  acerca: { alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.lg },
  logo: { width: 120, height: 120 },
  nota: { fontSize: 12, color: Colors.textoSuave },
}));
