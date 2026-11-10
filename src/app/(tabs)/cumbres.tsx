import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MountainArt } from '@/components/mountain-art';
import { Icon, Tarjeta, Titulo } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { cerrosDeCumbres, formatoFecha, formatoMetros, useHito } from '@/data/store';

export default function CumbresScreen() {
  const { cumbres } = useHito();
  const lista = cerrosDeCumbres(cumbres);
  const metros = lista.reduce((s, c) => s + c.cerro.desnivel, 0);
  const masAlta = lista.reduce((m, c) => Math.max(m, c.cerro.altitud), 0);

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <ScrollView contentContainerStyle={styles.contenido}>
        <Titulo>Mis cumbres</Titulo>

        <View style={styles.resumen}>
          <Resumen valor={String(lista.length)} etiqueta="Cumbres" />
          <Resumen valor={formatoMetros(metros)} etiqueta="Desnivel total" />
          <Resumen valor={masAlta ? formatoMetros(masAlta) : '—'} etiqueta="Más alta" />
        </View>

        {lista.length === 0 && (
          <Tarjeta>
            <Text style={styles.vacio}>Todavía no marcas ninguna cumbre. ¡Elige un cerro en Explorar!</Text>
          </Tarjeta>
        )}

        {lista.map(({ cerro, fecha }) => (
          <Pressable
            key={cerro.id}
            onPress={() => router.push({ pathname: '/cumbre/[id]', params: { id: cerro.id } })}
            style={({ pressed }) => [styles.item, pressed && { opacity: 0.85 }]}>
            <View style={styles.miniatura}>
              <MountainArt tono={cerro.tono} width={72} height={72} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.nombre}>{cerro.nombre}</Text>
              <Text style={styles.detalle}>
                {formatoMetros(cerro.altitud)} · {formatoFecha(fecha)}
              </Text>
            </View>
            <Icon name="chevron-right" size={22} color={Colors.textoSuave} />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function Resumen({ valor, etiqueta }: { valor: string; etiqueta: string }) {
  return (
    <View style={styles.resumenItem}>
      <Text style={styles.resumenValor}>{valor}</Text>
      <Text style={styles.resumenEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl * 2 },
  resumen: { flexDirection: 'row', gap: Spacing.sm },
  resumenItem: {
    flex: 1,
    backgroundColor: Colors.verde,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: 2,
  },
  resumenValor: { fontSize: 18, fontWeight: '800', color: Colors.crema },
  resumenEtiqueta: { fontSize: 12, color: Colors.piedra },
  vacio: { fontSize: 15, color: Colors.textoSuave, textAlign: 'center' },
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
  miniatura: { width: 72, height: 72, borderRadius: Radius.sm, overflow: 'hidden' },
  nombre: { fontSize: 16, fontWeight: '700', color: Colors.texto },
  detalle: { fontSize: 13, color: Colors.textoSuave },
});
