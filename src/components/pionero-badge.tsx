import { Text, View } from 'react-native';

import { Icon } from '@/components/ui';
import { makeStyles, useColors } from '@/theme';

// Etiqueta para los cerros que un usuario agregó a Hito.
export function PioneroBadge({ usuario, compacto = false }: { usuario?: string; compacto?: boolean }) {
  const Colors = useColors();
  const styles = useStyles();
  return (
    <View style={[styles.badge, compacto && styles.compacto]}>
      <Icon name="star-four-points" size={compacto ? 12 : 14} color={Colors.sobreDestacado} />
      <Text style={[styles.texto, compacto && { fontSize: 11 }]}>
        {usuario ? `Pionero: ${usuario}` : 'Pionero'}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((Colors) => ({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: Colors.destacado,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  compacto: { paddingHorizontal: 8, paddingVertical: 3 },
  texto: { fontSize: 12, fontWeight: '800', color: Colors.sobreDestacado },
}));
