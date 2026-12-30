import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Alert, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { PLANTILLAS, StoryTemplate, type PlantillaId } from '@/components/story-templates';
import { Boton } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useActividad, useHito } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

export default function CompartirScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cerroPorId, usuario } = useHito();
  const { width } = useWindowDimensions();
  const [plantilla, setPlantilla] = useState<PlantillaId>('clasica');
  const [exportando, setExportando] = useState(false);
  const vistaRef = useRef<ComponentRef<typeof View>>(null);

  const { actividad: act, cargandoRuta } = useActividad(id);
  if (!act) {
    return (
      <View style={styles.vacio}>
        <Text>No encontramos esta actividad.</Text>
      </View>
    );
  }
  const cerro = cerroPorId(act.cerroId);
  const ancho = Math.min(width * 0.72, 320);

  const compartir = async () => {
    if (exportando || cargandoRuta) return;
    try {
      setExportando(true);
      const uri = await captureRef(vistaRef, { format: 'png', quality: 1, result: 'tmpfile', width: 1080, height: 1920 });
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('No disponible', 'Compartir no está disponible en este dispositivo.');
        return;
      }
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Compartir en historias' });
    } catch {
      Alert.alert('Ups', 'No pudimos generar la imagen. Inténtalo de nuevo.');
    } finally {
      setExportando(false);
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.contenido}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.opciones}>
        {PLANTILLAS.map((p) => (
          <Pressable key={p.id} onPress={() => setPlantilla(p.id)} style={[styles.chip, plantilla === p.id && styles.chipActivo]}>
            <Text style={[styles.chipTexto, plantilla === p.id && { color: Colors.crema }]}>{p.nombre}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* El fondo a cuadros solo se ve aquí: indica que la plantilla es transparente. */}
      <View style={[styles.marco, plantilla === 'transparente' && styles.marcoTransparente]}>
        <View ref={vistaRef} collapsable={false} style={{ borderRadius: Radius.md, overflow: 'hidden' }}>
          <StoryTemplate
            plantilla={plantilla}
            actividad={act}
            nombreCerro={cerro?.nombre ?? 'Cerro nuevo'}
            tono={cerro?.tono ?? Colors.verdeClaro}
            usuario={usuario.usuario}
            pionero={!!cerro?.pionero}
            ancho={ancho}
          />
        </View>
      </View>

      {plantilla === 'transparente' && (
        <Text style={styles.nota}>Sin fondo: en Instagram ponla encima de tu foto de la cumbre.</Text>
      )}

      <Boton
        titulo={cargandoRuta ? 'Cargando recorrido…' : exportando ? 'Generando imagen…' : 'Compartir imagen'}
        icon="share-variant"
        onPress={() => void compartir()}
        variante="destacado"
      />
      <Text style={styles.nota}>Desde el menú de compartir puedes elegir Instagram o guardarla en tu galería.</Text>
    </ScrollView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  vacio: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  contenido: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl * 2, alignItems: 'stretch' },
  opciones: { gap: Spacing.sm },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Colors.tarjeta,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  chipActivo: { backgroundColor: Colors.verde, borderColor: Colors.verde },
  chipTexto: { fontSize: 14, fontWeight: '600', color: Colors.texto },
  marco: { alignItems: 'center', paddingVertical: Spacing.md, borderRadius: Radius.lg },
  marcoTransparente: { backgroundColor: '#8A9A92' },
  nota: { fontSize: 12, color: Colors.textoSuave, textAlign: 'center' },
}));
