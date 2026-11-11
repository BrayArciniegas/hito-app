import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, Text, View, type ViewStyle } from 'react-native';

import type { Dificultad } from '@/data/cerros';
import { Radius, Spacing } from '@/constants/theme';
import { makeStyles, useColors, useTema } from '@/theme';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export function Icon({ name, size = 18, color }: { name: IconName; size?: number; color?: string }) {
  const Colors = useColors();
  return <MaterialCommunityIcons name={name} size={size} color={color ?? Colors.texto} />;
}

type ColorPill = { bg: string; fg: string };
const coloresDificultad: Record<Dificultad, { claro: ColorPill; oscuro: ColorPill }> = {
  Fácil: { claro: { bg: '#DDEBDD', fg: '#2E5E3A' }, oscuro: { bg: '#1E3A28', fg: '#9FE0B0' } },
  Moderado: { claro: { bg: '#F6E6CC', fg: '#80520F' }, oscuro: { bg: '#3A2E14', fg: '#F5C97A' } },
  Difícil: { claro: { bg: '#F3D9D3', fg: '#86301F' }, oscuro: { bg: '#3D1F1A', fg: '#FF9F8A' } },
};

export function DificultadPill({ dificultad }: { dificultad: Dificultad }) {
  const styles = useStyles();
  const { oscuro } = useTema();
  const c = coloresDificultad[dificultad][oscuro ? 'oscuro' : 'claro'];
  return (
    <View style={[styles.pill, { backgroundColor: c.bg }]}>
      <Text style={[styles.pillText, { color: c.fg }]}>{dificultad}</Text>
    </View>
  );
}

export function Stat({ icon, valor, etiqueta }: { icon: IconName; valor: string; etiqueta: string }) {
  const Colors = useColors();
  const styles = useStyles();
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={20} color={Colors.marca} />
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
  variante?: 'primario' | 'secundario' | 'destacado';
  style?: ViewStyle;
}) {
  const Colors = useColors();
  const styles = useStyles();
  const primario = variante === 'primario';
  const fg = primario ? Colors.crema : variante === 'destacado' ? Colors.sobreDestacado : Colors.marca;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.boton,
        primario ? styles.botonPrimario : variante === 'destacado' ? styles.botonDestacado : styles.botonSecundario,
        pressed && { opacity: 0.8 },
        style,
      ]}>
      {icon && <Icon name={icon} size={20} color={fg} />}
      <Text style={[styles.botonTexto, { color: fg }]}>{titulo}</Text>
    </Pressable>
  );
}

export function Tarjeta({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const styles = useStyles();
  return <View style={[styles.tarjeta, style]}>{children}</View>;
}

export function Titulo({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <Text style={styles.titulo}>{children}</Text>;
}

const useStyles = makeStyles((Colors) => ({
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
  botonDestacado: { backgroundColor: Colors.destacado },
  botonSecundario: { backgroundColor: Colors.suave, borderWidth: 1, borderColor: Colors.borde },
  botonTexto: { fontSize: 16, fontWeight: '700' },
  tarjeta: {
    backgroundColor: Colors.tarjeta,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  titulo: { fontSize: 20, fontWeight: '800', color: Colors.texto },
}));
