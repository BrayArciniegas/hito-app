import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SalidaCard } from '@/components/salida-card';
import { Icon, Tarjeta, Titulo } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useHito } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

export default function SalidasScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { salidas, usuario } = useHito();
  const mias = salidas.filter((s) => s.participantes.includes(usuario.usuario));
  const otras = salidas.filter((s) => !s.participantes.includes(usuario.usuario));

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <ScrollView contentContainerStyle={styles.contenido}>
        <Titulo>Salidas</Titulo>
        <Text style={styles.sub}>Sube acompañado. Únete a una salida o organiza la tuya.</Text>

        <Pressable
          onPress={() => router.push('/salida/nueva')}
          style={({ pressed }) => [styles.crear, pressed && { opacity: 0.85 }]}>
          <Icon name="account-group-outline" size={24} color={Colors.sobreDestacado} />
          <View style={{ flex: 1 }}>
            <Text style={styles.crearTitulo}>Organizar una salida</Text>
            <Text style={styles.crearTexto}>Di qué cerro subes y a qué hora</Text>
          </View>
          <Icon name="plus" size={24} color={Colors.sobreDestacado} />
        </Pressable>

        {mias.length > 0 && (
          <>
            <Text style={styles.seccion}>Tus próximas salidas</Text>
            {mias.map((s) => (
              <SalidaCard key={s.id} salida={s} />
            ))}
          </>
        )}

        <Text style={styles.seccion}>Salidas abiertas</Text>
        {otras.length === 0 ? (
          <Tarjeta>
            <Text style={styles.vacio}>No hay otras salidas por ahora. ¡Organiza la primera!</Text>
          </Tarjeta>
        ) : (
          otras.map((s) => <SalidaCard key={s.id} salida={s} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl * 2 },
  sub: { fontSize: 14, color: Colors.textoSuave, marginTop: -8 },
  crear: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.destacado,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  crearTitulo: { fontSize: 16, fontWeight: '800', color: Colors.sobreDestacado },
  crearTexto: { fontSize: 13, color: Colors.sobreDestacado, opacity: 0.8 },
  seccion: { fontSize: 17, fontWeight: '800', color: Colors.texto, marginTop: Spacing.sm },
  vacio: { fontSize: 14, color: Colors.textoSuave, textAlign: 'center' },
}));
