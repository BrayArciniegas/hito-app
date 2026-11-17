import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Boton, Icon, Tarjeta, Titulo } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { EMERGENCIAS, GRUPOS, useSeguridad, type GrupoSanguineo } from '@/data/seguridad';
import { makeStyles, useColors } from '@/theme';

// Números de emergencia, ficha médica y contactos de confianza.
export default function SeguridadScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { ficha, guardarFicha, contactos, agregarContacto, borrarContacto } = useSeguridad();

  const [grupo, setGrupo] = useState<GrupoSanguineo | null>(ficha.grupoSanguineo);
  const [alergias, setAlergias] = useState(ficha.alergias);
  const [condiciones, setCondiciones] = useState(ficha.condiciones);
  const [fichaGuardada, setFichaGuardada] = useState(false);

  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('+56 9 ');
  const [error, setError] = useState('');

  const llamar = (numero: string, quien: string) =>
    Alert.alert(`¿Llamar a ${quien}?`, `Se marcará el ${numero}.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Llamar', onPress: () => void Linking.openURL(`tel:${numero}`) },
    ]);

  const guardar = async () => {
    const ok = await guardarFicha({ grupoSanguineo: grupo, alergias, condiciones });
    setFichaGuardada(ok);
  };

  const agregar = async () => {
    const err = await agregarContacto(nombre, telefono);
    if (err) return setError(err);
    setNombre('');
    setTelefono('+56 9 ');
    setError('');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.root} contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Titulo>Emergencias en Chile</Titulo>
        <View style={styles.grid}>
          {EMERGENCIAS.map((e) => (
            <Pressable key={e.numero} onPress={() => llamar(e.numero, e.nombre)} style={({ pressed }) => [styles.emergencia, pressed && { opacity: 0.8 }]}>
              <Text style={styles.numero}>{e.numero}</Text>
              <Text style={styles.emergenciaNombre}>{e.nombre}</Text>
              <Text style={styles.emergenciaDetalle}>{e.detalle}</Text>
            </Pressable>
          ))}
        </View>

        <Titulo>Contactos de confianza</Titulo>
        <Text style={styles.sub}>Las personas a las que avisas cuando subes un cerro. Hasta 5.</Text>
        {contactos.map((c) => (
          <View key={c.id} style={styles.contacto}>
            <View style={styles.avatar}>
              <Text style={styles.avatarTexto}>{c.nombre.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.contactoNombre}>{c.nombre}</Text>
              <Text style={styles.contactoTelefono}>{c.telefono}</Text>
            </View>
            <Pressable
              onPress={() =>
                Alert.alert('¿Quitar contacto?', c.nombre, [
                  { text: 'Cancelar', style: 'cancel' },
                  { text: 'Quitar', style: 'destructive', onPress: () => borrarContacto(c.id) },
                ])
              }
              hitSlop={10}
              accessibilityLabel={`Quitar a ${c.nombre}`}>
              <Icon name="close" size={20} color={Colors.textoSuave} />
            </Pressable>
          </View>
        ))}
        {contactos.length < 5 && (
          <Tarjeta style={{ gap: Spacing.sm }}>
            <TextInput value={nombre} onChangeText={(t) => { setNombre(t); setError(''); }} placeholder="Nombre (ej: Mamá)" placeholderTextColor={Colors.piedraOscura} style={styles.input} />
            <TextInput value={telefono} onChangeText={(t) => { setTelefono(t); setError(''); }} placeholder="+56 9 1234 5678" placeholderTextColor={Colors.piedraOscura} keyboardType="phone-pad" style={styles.input} />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Boton titulo="Agregar contacto" icon="account-plus-outline" variante="secundario" onPress={() => void agregar()} />
          </Tarjeta>
        )}

        <Titulo>Ficha de emergencia</Titulo>
        <Text style={styles.sub}>Solo tú la ves. Sirve para que quien te ayude sepa cómo atenderte.</Text>
        <Text style={styles.etiqueta}>Grupo sanguíneo</Text>
        <View style={styles.chips}>
          {GRUPOS.map((g) => (
            <Pressable key={g} onPress={() => { setGrupo(grupo === g ? null : g); setFichaGuardada(false); }} style={[styles.chip, grupo === g && styles.chipActivo]}>
              <Text style={[styles.chipTexto, grupo === g && { color: Colors.crema }]}>{g}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.etiqueta}>Alergias</Text>
        <TextInput value={alergias} onChangeText={(t) => { setAlergias(t); setFichaGuardada(false); }} placeholder="Penicilina, picadura de abeja…" placeholderTextColor={Colors.piedraOscura} style={styles.input} maxLength={300} />
        <Text style={styles.etiqueta}>Condiciones o medicamentos</Text>
        <TextInput value={condiciones} onChangeText={(t) => { setCondiciones(t); setFichaGuardada(false); }} placeholder="Asma (uso inhalador), diabetes…" placeholderTextColor={Colors.piedraOscura} style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]} multiline maxLength={300} />
        <Boton titulo={fichaGuardada ? 'Ficha guardada' : 'Guardar ficha'} icon={fichaGuardada ? 'check' : 'content-save-outline'} onPress={() => void guardar()} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl * 2 },
  sub: { fontSize: 14, color: Colors.textoSuave, marginTop: -8, lineHeight: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  emergencia: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: Colors.tarjeta,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borde,
    padding: Spacing.md,
    gap: 2,
  },
  numero: { fontSize: 28, fontWeight: '900', color: Colors.error },
  emergenciaNombre: { fontSize: 15, fontWeight: '700', color: Colors.texto },
  emergenciaDetalle: { fontSize: 12, color: Colors.textoSuave },
  contacto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.tarjeta,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borde,
    padding: Spacing.sm,
  },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.verdeClaro, alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { fontSize: 17, fontWeight: '800', color: Colors.crema },
  contactoNombre: { fontSize: 15, fontWeight: '700', color: Colors.texto },
  contactoTelefono: { fontSize: 13, color: Colors.textoSuave },
  etiqueta: { fontSize: 14, fontWeight: '800', color: Colors.texto },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: Colors.tarjeta, borderWidth: 1, borderColor: Colors.borde },
  chipActivo: { backgroundColor: Colors.verde, borderColor: Colors.verde },
  chipTexto: { fontSize: 14, fontWeight: '700', color: Colors.texto },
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
  error: { fontSize: 13, color: Colors.error, fontWeight: '600' },
}));
