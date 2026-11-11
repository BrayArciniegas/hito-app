import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Boton, Icon } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import type { Dificultad } from '@/data/cerros';
import { useHito } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

const DIFICULTADES: Dificultad[] = ['Fácil', 'Moderado', 'Difícil'];

// Formulario para agregar un cerro nuevo a partir de un recorrido grabado.
export default function PioneroScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { actividadPorId, agregarCerroPionero } = useHito();
  const act = actividadPorId(id);

  const [nombre, setNombre] = useState('');
  const [zona, setZona] = useState('');
  const [altitud, setAltitud] = useState(act?.altitudMax ? String(act.altitudMax) : '');
  const [dificultad, setDificultad] = useState<Dificultad>('Moderado');
  const [error, setError] = useState('');

  const guardar = () => {
    const alt = Number(altitud.replace(/\D/g, ''));
    if (nombre.trim().length < 3) return setError('Escribe el nombre del cerro.');
    if (!alt || alt < 100 || alt > 7000) return setError('Ingresa una altitud válida, en metros.');
    const cerroId = agregarCerroPionero(
      { nombre: nombre.trim(), zona: zona.trim(), altitud: alt, dificultad },
      act?.id,
    );
    Alert.alert('¡Eres pionero!', `${nombre.trim()} ya está en Hito y tu nombre queda como su primera cumbre.`);
    router.dismiss();
    router.push({ pathname: '/cerro/[id]', params: { id: cerroId } });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.root} contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <View style={styles.cabecera}>
          <Icon name="star-four-points" size={36} color={Colors.textoDestacado} />
          <Text style={styles.titulo}>Agrega un cerro a Hito</Text>
          <Text style={styles.sub}>
            Tu recorrido quedará como la ruta del cerro y tú como su pionero. El equipo de Hito revisará los datos
            antes de publicarlo para todos.
          </Text>
        </View>

        <Campo etiqueta="Nombre del cerro" valor={nombre} onChange={(t) => { setNombre(t); setError(''); }} placeholder="Ej: Cerro Las Lagunitas" />
        <Campo etiqueta="Zona o comuna" valor={zona} onChange={setZona} placeholder="Ej: Pirque" />
        <Campo
          etiqueta="Altitud de la cumbre (m)"
          valor={altitud}
          onChange={(t) => { setAltitud(t); setError(''); }}
          placeholder="Ej: 1450"
          numerico
        />
        {act?.altitudMax ? <Text style={styles.ayuda}>Tu GPS marcó {act.altitudMax} m como punto más alto.</Text> : null}

        <Text style={styles.etiqueta}>Dificultad</Text>
        <View style={styles.fila}>
          {DIFICULTADES.map((d) => (
            <Pressable key={d} onPress={() => setDificultad(d)} style={[styles.chip, dificultad === d && styles.chipActivo]}>
              <Text style={[styles.chipTexto, dificultad === d && { color: Colors.crema }]}>{d}</Text>
            </Pressable>
          ))}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Boton titulo="Agregar y ser pionero" icon="flag-plus-outline" onPress={guardar} variante="destacado" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Campo({
  etiqueta,
  valor,
  onChange,
  placeholder,
  numerico,
}: {
  etiqueta: string;
  valor: string;
  onChange: (t: string) => void;
  placeholder: string;
  numerico?: boolean;
}) {
  const Colors = useColors();
  const styles = useStyles();
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <TextInput
        value={valor}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={Colors.piedraOscura}
        keyboardType={numerico ? 'number-pad' : 'default'}
        style={styles.input}
      />
    </View>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl * 2 },
  cabecera: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.sm },
  titulo: { fontSize: 22, fontWeight: '800', color: Colors.texto },
  sub: { fontSize: 14, lineHeight: 20, color: Colors.textoSuave, textAlign: 'center' },
  etiqueta: { fontSize: 14, fontWeight: '700', color: Colors.texto },
  input: {
    backgroundColor: Colors.tarjeta,
    borderWidth: 1,
    borderColor: Colors.borde,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.texto,
  },
  ayuda: { fontSize: 12, color: Colors.textoSuave, marginTop: -8 },
  fila: { flexDirection: 'row', gap: Spacing.sm },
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
  error: { fontSize: 13, color: Colors.error, fontWeight: '600' },
}));
