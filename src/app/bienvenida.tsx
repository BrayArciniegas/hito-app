import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, Icon } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth, type Nivel } from '@/data/auth';
import { makeStyles, useColors } from '@/theme';

const NIVELES: { id: Nivel; nombre: string; detalle: string }[] = [
  { id: 'principiante', nombre: 'Principiante', detalle: 'Cerros urbanos y rutas cortas' },
  { id: 'intermedio', nombre: 'Intermedio', detalle: 'Subidas de medio día' },
  { id: 'experimentado', nombre: 'Experimentado', detalle: 'Rutas largas y alta montaña' },
];

// Primer ingreso: el usuario elige cómo se va a llamar en Hito.
export default function BienvenidaScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { crearPerfil, cerrarSesion } = useAuth();
  const [nombre, setNombre] = useState('');
  const [usuario, setUsuario] = useState('');
  const [comuna, setComuna] = useState('');
  const [nivel, setNivel] = useState<Nivel>('principiante');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    const n = nombre.trim();
    const u = usuario.trim().toLowerCase();
    if (n.length < 2) return setError('Escribe tu nombre.');
    if (!/^[a-z0-9._]{3,20}$/.test(u)) return setError('El usuario debe tener de 3 a 20 letras, números, punto o guion bajo.');
    setGuardando(true);
    const err = await crearPerfil({ nombre: n, usuario: u, comuna: comuna.trim() || null, nivel });
    setGuardando(false);
    if (err) setError(err);
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
          <Icon name="hand-wave-outline" size={40} color={Colors.textoDestacado} />
          <Text style={styles.titulo}>¡Bienvenido a Hito!</Text>
          <Text style={styles.sub}>Cuéntanos quién eres. Tu usuario aparecerá en tus cumbres y en las salidas.</Text>

          <Text style={styles.etiqueta}>Tu nombre</Text>
          <TextInput value={nombre} onChangeText={(t) => { setNombre(t); setError(''); }} placeholder="Camila Rojas" placeholderTextColor={Colors.piedraOscura} style={styles.input} autoComplete="name" />

          <Text style={styles.etiqueta}>Nombre de usuario</Text>
          <View style={styles.usuarioCaja}>
            <Text style={styles.arroba}>@</Text>
            <TextInput
              value={usuario}
              onChangeText={(t) => { setUsuario(t.toLowerCase().replace(/[^a-z0-9._]/g, '')); setError(''); }}
              placeholder="cami.cumbres"
              placeholderTextColor={Colors.piedraOscura}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
              style={[styles.input, styles.usuarioInput]}
            />
          </View>

          <Text style={styles.etiqueta}>Comuna (opcional)</Text>
          <TextInput value={comuna} onChangeText={setComuna} placeholder="Ñuñoa" placeholderTextColor={Colors.piedraOscura} style={styles.input} />

          <Text style={styles.etiqueta}>Tu experiencia</Text>
          {NIVELES.map((n) => {
            const activo = nivel === n.id;
            return (
              <Pressable key={n.id} onPress={() => setNivel(n.id)} style={[styles.nivel, activo && styles.nivelActivo]}>
                <Icon name={activo ? 'radiobox-marked' : 'radiobox-blank'} size={22} color={activo ? Colors.textoDestacado : Colors.textoSuave} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.nivelNombre}>{n.nombre}</Text>
                  <Text style={styles.nivelDetalle}>{n.detalle}</Text>
                </View>
              </Pressable>
            );
          })}

          {error ? <Text style={styles.error}>{error}</Text> : null}
          {guardando ? (
            <ActivityIndicator color={Colors.textoDestacado} style={{ paddingVertical: 14 }} />
          ) : (
            <Boton titulo="Empezar a subir" icon="image-filter-hdr" variante="destacado" onPress={() => void guardar()} />
          )}
          <Pressable onPress={() => void cerrarSesion()} style={{ alignSelf: 'center', padding: Spacing.sm }}>
            <Text style={styles.salir}>Usar otro correo</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { padding: Spacing.lg, gap: Spacing.sm, paddingBottom: Spacing.xl * 2 },
  titulo: { fontSize: 26, fontWeight: '800', color: Colors.texto, marginTop: Spacing.sm },
  sub: { fontSize: 15, color: Colors.textoSuave, lineHeight: 21, marginBottom: Spacing.sm },
  etiqueta: { fontSize: 14, fontWeight: '800', color: Colors.texto, marginTop: Spacing.sm },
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
  usuarioCaja: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  arroba: { fontSize: 20, fontWeight: '800', color: Colors.marca },
  usuarioInput: { flex: 1 },
  nivel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.tarjeta,
    borderWidth: 1,
    borderColor: Colors.borde,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  nivelActivo: { borderColor: Colors.destacado, borderWidth: 2 },
  nivelNombre: { fontSize: 15, fontWeight: '700', color: Colors.texto },
  nivelDetalle: { fontSize: 13, color: Colors.textoSuave },
  error: { fontSize: 13, color: Colors.error, fontWeight: '600', marginTop: Spacing.sm },
  salir: { fontSize: 14, fontWeight: '600', color: Colors.textoSuave },
}));
