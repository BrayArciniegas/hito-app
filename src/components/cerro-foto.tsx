import { Image } from 'expo-image';
import { Linking, Text, View } from 'react-native';

import { MountainArt } from '@/components/mountain-art';
import { Spacing } from '@/constants/theme';
import type { Cerro } from '@/data/cerros';
import { FOTOS_CERROS } from '@/data/fotos';
import { makeStyles } from '@/theme';

// Foto del cerro. Si no hay una con licencia libre, se muestra la ilustración.
export function CerroFoto({ cerro, height }: { cerro: Cerro; height: number }) {
  const foto = FOTOS_CERROS[cerro.id];
  if (!foto) return <MountainArt tono={cerro.tono} height={height} />;
  return (
    <Image
      source={foto.fuente}
      style={{ width: '100%', height, backgroundColor: cerro.tono }}
      contentFit="cover"
      contentPosition={{ left: '50%', top: foto.posicionY }}
      accessibilityLabel={`Foto de ${cerro.nombre}`}
    />
  );
}

// Crédito que exige la licencia: autor, enlace a la foto, licencia y aviso de recorte.
export function CreditoFoto({ cerroId }: { cerroId: string }) {
  const styles = useStyles();
  const foto = FOTOS_CERROS[cerroId];
  if (!foto) return null;
  return (
    <View style={styles.caja}>
      <Text style={styles.texto}>
        <Text style={styles.link} accessibilityRole="link" onPress={() => void Linking.openURL(foto.pagina)}>
          Foto: {foto.autor}
        </Text>
        {' · '}
        <Text style={styles.link} accessibilityRole="link" onPress={() => void Linking.openURL(foto.licenciaUrl)}>
          {foto.licencia}
        </Text>
        {' · recortada'}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((Colors) => ({
  caja: { paddingHorizontal: Spacing.md, paddingTop: Spacing.sm },
  texto: { fontSize: 12, color: Colors.textoSuave },
  link: { textDecorationLine: 'underline' },
}));
