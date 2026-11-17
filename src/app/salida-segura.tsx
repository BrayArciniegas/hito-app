import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Share, Text, View } from 'react-native';

import { Boton, Icon, Tarjeta } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { horaCorta, linkMapa, useSeguridad } from '@/data/seguridad';
import { useHito } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

const OPCIONES_HORAS = [2, 3, 4, 6, 8];

// Antes de subir: a qué hora vuelves y a quién avisas.
export default function SalidaSeguraScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { cerro: cerroParam } = useLocalSearchParams<{ cerro?: string }>();
  const { cerroPorId } = useHito();
  const { contactos, activar } = useSeguridad();
  const cerro = cerroPorId(cerroParam);
  const [horas, setHoras] = useState(cerro ? Math.max(2, Math.ceil(cerro.horas + 1)) : 3);
  const [activando, setActivando] = useState(false);
  // La hora de referencia es cuando se abrió esta pantalla.
  const [abierta] = useState(() => Date.now());

  const regreso = new Date(abierta + horas * 60 * 60 * 1000);
  const cerroNombre = cerro?.nombre ?? 'un cerro';

  const activarYAvisar = async () => {
    setActivando(true);
    const salida = await activar({ cerroId: cerro?.id ?? null, cerroNombre, regresoEstimado: regreso });
    if (!salida) return setActivando(false);

    // Ubicación actual para el mensaje (si hay permiso y señal).
    let ubicacion = '';
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        ubicacion = `\nMi ubicación al salir: ${linkMapa(pos.coords.latitude, pos.coords.longitude)}`;
      }
    } catch {
      // Sin ubicación igual se envía el aviso.
    }
    setActivando(false);

    const nombres = contactos.map((c) => c.nombre).join(', ');
    await Share.share({
      message:
        `Voy a subir ${cerroNombre}. Pienso volver a las ${horaCorta(regreso)}.` +
        ubicacion +
        `\nSi a esa hora no te aviso que llegué bien, llámame y si no contesto, llama al Socorro Andino (136).` +
        `\n— enviado con Hito`,
      title: nombres ? `Avisar a ${nombres}` : 'Avisar a tus contactos',
    });
    router.back();
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.contenido}>
      <View style={styles.cabecera}>
        <Icon name="shield-account-outline" size={40} color={Colors.textoDestacado} />
        <Text style={styles.titulo}>Avisa si no vuelvo</Text>
        <Text style={styles.sub}>
          Avisa a alguien de confianza adónde vas y a qué hora vuelves. Mientras grabas, Hito guarda tu última ubicación.
        </Text>
      </View>

      <Tarjeta style={{ gap: 4 }}>
        <Text style={styles.etiqueta}>Vas a</Text>
        <Text style={styles.cerro}>{cerro?.nombre ?? 'Un cerro que no está en Hito'}</Text>
      </Tarjeta>

      <Text style={styles.etiqueta}>¿En cuánto tiempo vuelves?</Text>
      <View style={styles.chips}>
        {OPCIONES_HORAS.map((h) => (
          <Pressable key={h} onPress={() => setHoras(h)} style={[styles.chip, horas === h && styles.chipActivo]}>
            <Text style={[styles.chipTexto, horas === h && { color: Colors.crema }]}>{h} h</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.regreso}>
        <Icon name="clock-check-outline" size={22} color={Colors.textoDestacado} />
        <Text style={styles.regresoTexto}>
          Regreso estimado: <Text style={styles.regresoHora}>{horaCorta(regreso)}</Text>
        </Text>
      </View>

      <Text style={styles.etiqueta}>Tus contactos de confianza</Text>
      {contactos.length === 0 ? (
        <Pressable onPress={() => router.push('/seguridad')}>
          <Tarjeta style={styles.sinContactos}>
            <Icon name="account-plus-outline" size={22} color={Colors.textoDestacado} />
            <Text style={styles.sinContactosTexto}>Aún no tienes contactos. Toca para agregar a alguien de confianza.</Text>
          </Tarjeta>
        </Pressable>
      ) : (
        <Text style={styles.contactos}>{contactos.map((c) => c.nombre).join(' · ')}</Text>
      )}

      {activando ? (
        <ActivityIndicator color={Colors.textoDestacado} style={{ paddingVertical: 14 }} />
      ) : (
        <Boton titulo="Activar y avisar" icon="shield-check-outline" variante="destacado" onPress={() => void activarYAvisar()} />
      )}
      <Text style={styles.nota}>
        Se abrirá el menú para compartir: elige WhatsApp y envíalo a tus contactos. Cuando bajes, toca “Llegué bien”.
      </Text>
    </ScrollView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl * 2 },
  cabecera: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.sm },
  titulo: { fontSize: 24, fontWeight: '800', color: Colors.texto },
  sub: { fontSize: 14, lineHeight: 20, color: Colors.textoSuave, textAlign: 'center' },
  etiqueta: { fontSize: 14, fontWeight: '800', color: Colors.texto },
  cerro: { fontSize: 20, fontWeight: '800', color: Colors.marca },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, backgroundColor: Colors.tarjeta, borderWidth: 1, borderColor: Colors.borde },
  chipActivo: { backgroundColor: Colors.verde, borderColor: Colors.verde },
  chipTexto: { fontSize: 15, fontWeight: '700', color: Colors.texto },
  regreso: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.destacadoSuave, padding: Spacing.md, borderRadius: Radius.md },
  regresoTexto: { fontSize: 15, color: Colors.destacadoOscuro },
  regresoHora: { fontWeight: '900' },
  sinContactos: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  sinContactosTexto: { flex: 1, fontSize: 14, color: Colors.textoSuave },
  contactos: { fontSize: 15, color: Colors.texto },
  nota: { fontSize: 12, color: Colors.textoSuave, textAlign: 'center', lineHeight: 18 },
}));
