import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import type { Dificultad } from '@/data/cerros';
import { Colors, Radius, Spacing } from '@/constants/theme';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export function Icon({ name, size = 18, color = Colors.texto }: { name: IconName; size?: number; color?: string }) {
  return <MaterialCommunityIcons name={name} size={size} color={color} />;
}

const coloresDificultad: Record<Dificultad, { bg: string; fg: string }> = {
  Fácil: { bg: '#DDEBDD', fg: '#2E5E3A' },
  Moderado: { bg: '#F6E6CC', fg: '#80520F' },
  Difícil: { bg: '#F3D9D3', fg: '#86301F' },
};

export function DificultadPill({ dificultad }: { dificultad: Dificultad }) {
  const c = coloresDificultad[dificultad];
  return (
    <View style={[styles.pill, { backgroundColor: c.bg }]}>
      <Text style={[styles.pillText, { color: c.fg }]}>{dificultad}</Text>
    </View>
  );
}

export function Stat({ icon, valor, etiqueta }: { icon: IconName; valor: string; etiqueta: string }) {
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={20} color={Colors.verdeMedio} />
      <Text style={styles.statValor}>{valor}</Text>
      <Text style={styles.statEtiqueta}>{etiqueta}</Text>
    </View>
  );
}

export function Boton({
  titulo,
  icon,
  onPress,
  variante = 'primario',
  style,
}: {
  titulo: string;
  icon?: IconName;
  onPress: () => void;
  variante?: 'primario' | 'secundario';
  style?: ViewStyle;
}) {
  const primario = variante === 'primario';
  const fg = primario ? Colors.crema : Colors.verde;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.boton,
        primario ? styles.botonPrimario : styles.botonSecundario,
        pressed && { opacity: 0.8 },
        style,
      ]}>
      {icon && <Icon name={icon} size={20} color={fg} />}
      <Text style={[styles.botonTexto, { color: fg }]}>{titulo}</Text>
    </Pressable>
  );
}

export function Tarjeta({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.tarjeta, style]}>{children}</View>;
}

export function Titulo({ children }: { children: ReactNode }) {
  return <Text style={styles.titulo}>{children}</Text>;
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  pillText: { fontSize: 12, fontWeight: '600' },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValor: { fontSize: 16, fontWeight: '700', color: Colors.texto },
  statEtiqueta: { fontSize: 12, color: Colors.textoSuave },
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: 14,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
  },
  botonPrimario: { backgroundColor: Colors.verde },
  botonSecundario: { backgroundColor: Colors.crema, borderWidth: 1, borderColor: Colors.borde },
  botonTexto: { fontSize: 16, fontWeight: '700' },
  tarjeta: {
    backgroundColor: Colors.tarjeta,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  titulo: { fontSize: 20, fontWeight: '800', color: Colors.texto },
});
