import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { Boton } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { makeStyles } from '@/theme';

// Muestra qué versión está corriendo y permite buscar una nueva sin esperar.
export function VersionApp() {
  const styles = useStyles();
  const [buscando, setBuscando] = useState(false);
  const version = Constants.expoConfig?.version ?? '—';
  const fecha = Updates.createdAt?.toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' });

  const buscar = async () => {
    if (buscando) return;
    setBuscando(true);
    try {
      const { isAvailable } = await Updates.checkForUpdateAsync();
      if (!isAvailable) {
        Alert.alert('Todo al día', 'Ya tienes la última versión de Hito.');
        return;
      }
      await Updates.fetchUpdateAsync();
      Alert.alert('Actualización lista', 'Hito se reiniciará para aplicarla.', [
        { text: 'Después', style: 'cancel' },
        { text: 'Reiniciar', onPress: () => void Updates.reloadAsync() },
      ]);
    } catch {
      Alert.alert('No se pudo actualizar', 'Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setBuscando(false);
    }
  };

  return (
    <View style={styles.caja}>
      {Updates.isEnabled && (
        <Boton
          titulo={buscando ? 'Buscando…' : 'Buscar actualización'}
          icon="update"
          variante="secundario"
          onPress={() => void buscar()}
        />
      )}
      <Text style={styles.texto}>
        Hito · versión {version}
        {fecha ? `\nPublicada el ${fecha}` : ''}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((Colors) => ({
  caja: { alignSelf: 'stretch', gap: Spacing.sm },
  texto: { fontSize: 12, lineHeight: 18, color: Colors.textoSuave, textAlign: 'center' },
}));
