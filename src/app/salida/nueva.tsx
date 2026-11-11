import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Boton, Icon } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useHito } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

const HORAS = ['06:00', '07:00', '07:30', '08:00', '09:00', '10:00', '16:00', '18:00'];

function proximosDias(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    d.setHours(0, 0, 0, 0);
    return d;
  });
}

// Formulario para organizar una salida grupal.
export default function NuevaSalidaScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { cerro: cerroInicial } = useLocalSearchParams<{ cerro?: string }>();
  const { cerros, crearSalida } = useHito();
  const dias = proximosDias(10);

  const [cerroId, setCerroId] = useState<string | null>(cerroInicial ?? null);
  const [dia, setDia] = useState(0);
  const [hora, setHora] = useState('07:30');
  const [punto, setPunto] = useState('');
  const [cupos, setCupos] = useState(6);
  const [nota, setNota] = useState('');
  const [error, setError] = useState('');

  const publicar = () => {
    if (!cerroId) return setError('Elige el cerro que van a subir.');
    if (punto.trim().length < 4) return setError('Indica un punto de encuentro.');
    const [h, m] = hora.split(':').map(Number);
    const fechaHora = new Date(dias[dia]);
    fechaHora.setHours(h, m, 0, 0);
    const id = crearSalida({ cerroId, fechaHora, puntoEncuentro: punto.trim(), cupos, nota: nota.trim() });
    router.dismiss();
    router.push({ pathname: '/salida/[id]', params: { id } });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.root} contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Text style={styles.etiqueta}>Cerro</Text>
        <View style={styles.wrap}>
          {cerros.map((c) => (
            <Chip key={c.id} texto={c.nombre} activo={cerroId === c.id} onPress={() => { setCerroId(c.id); setError(''); }} />
          ))}
        </View>

        <Text style={styles.etiqueta}>Día</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.sm }}>
          {dias.map((d, i) => (
            <Pressable key={d.toISOString()} onPress={() => setDia(i)} style={[styles.dia, dia === i && styles.activo]}>
              <Text style={[styles.diaSemana, dia === i && { color: Colors.piedra }]}>
                {d.toLocaleDateString('es-CL', { weekday: 'short' })}
              </Text>
              <Text style={[styles.diaNumero, dia === i && { color: Colors.crema }]}>{d.getDate()}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.etiqueta}>Hora de salida</Text>
        <View style={styles.wrap}>
          {HORAS.map((h) => (
            <Chip key={h} texto={h} activo={hora === h} onPress={() => setHora(h)} />
          ))}
        </View>

        <Text style={styles.etiqueta}>Punto de encuentro</Text>
        <TextInput
          value={punto}
          onChangeText={(t) => { setPunto(t); setError(''); }}
          placeholder="Ej: Entrada del parque, junto al letrero"
          placeholderTextColor={Colors.piedraOscura}
          style={styles.input}
        />

        <Text style={styles.etiqueta}>Cupos (contándote)</Text>
        <View style={styles.cupos}>
          <Pressable onPress={() => setCupos((c) => Math.max(2, c - 1))} style={styles.cuposBoton}>
            <Icon name="minus" size={22} color={Colors.marca} />
          </Pressable>
          <Text style={styles.cuposValor}>{cupos}</Text>
          <Pressable onPress={() => setCupos((c) => Math.min(30, c + 1))} style={styles.cuposBoton}>
            <Icon name="plus" size={22} color={Colors.marca} />
          </Pressable>
        </View>

        <Text style={styles.etiqueta}>Nota para el grupo (opcional)</Text>
        <TextInput
          value={nota}
          onChangeText={setNota}
          placeholder="Ritmo, qué llevar, experiencia necesaria…"
          placeholderTextColor={Colors.piedraOscura}
          style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
          multiline
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Boton titulo="Publicar salida" icon="account-group-outline" onPress={publicar} variante="destacado" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Chip({ texto, activo, onPress }: { texto: string; activo: boolean; onPress: () => void }) {
  const Colors = useColors();
  const styles = useStyles();
  return (
    <Pressable onPress={onPress} style={[styles.chip, activo && styles.activo]}>
      <Text style={[styles.chipTexto, activo && { color: Colors.crema }]}>{texto}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { padding: Spacing.md, gap: Spacing.sm, paddingBottom: Spacing.xl * 2 },
  etiqueta: { fontSize: 14, fontWeight: '800', color: Colors.texto, marginTop: Spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Colors.tarjeta,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  activo: { backgroundColor: Colors.verde, borderColor: Colors.verde },
  chipTexto: { fontSize: 14, fontWeight: '600', color: Colors.texto },
  dia: {
    width: 56,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: Radius.md,
    backgroundColor: Colors.tarjeta,
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  diaSemana: { fontSize: 12, color: Colors.textoSuave, textTransform: 'capitalize' },
  diaNumero: { fontSize: 20, fontWeight: '800', color: Colors.texto },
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
  cupos: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
  cuposBoton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.suave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cuposValor: { fontSize: 24, fontWeight: '800', color: Colors.marca, minWidth: 32, textAlign: 'center' },
  error: { fontSize: 13, color: Colors.error, fontWeight: '600', marginTop: Spacing.sm },
}));
