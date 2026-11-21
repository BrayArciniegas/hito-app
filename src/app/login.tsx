import { Image } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, Icon } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/data/auth';
import { makeStyles, useColors } from '@/theme';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LARGO_MINIMO = 8;

type Modo = 'entrar' | 'crear';

export default function LoginScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { entrar, registrarse } = useAuth();
  const [modo, setModo] = useState<Modo>('entrar');
  const [email, setEmail] = useState('');
  const [clave, setClave] = useState('');
  const [repetir, setRepetir] = useState('');
  const [verClave, setVerClave] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiarModo = (m: Modo) => {
    setModo(m);
    setError('');
    setRepetir('');
  };

  const continuar = async () => {
    const correo = email.trim().toLowerCase();
    if (!EMAIL.test(correo)) return setError('Escribe un correo válido.');
    if (modo === 'crear') {
      if (clave.length < LARGO_MINIMO) return setError(`La contraseña debe tener al menos ${LARGO_MINIMO} caracteres.`);
      if (clave !== repetir) return setError('Las contraseñas no coinciden.');
    } else if (!clave) {
      return setError('Escribe tu contraseña.');
    }
    setEnviando(true);
    const err = modo === 'entrar' ? await entrar(correo, clave) : await registrarse(correo, clave);
    setEnviando(false);
    // Si sale bien, la navegación cambia sola a la bienvenida o a la app.
    if (err) setError(err);
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
          <View style={styles.marca}>
            <Image source={require('@/assets/images/hito-logo.png')} style={styles.logo} />
            <Text style={styles.lema}>Tus cerros, tus cumbres</Text>
          </View>

          <View style={styles.pestanas}>
            {(['entrar', 'crear'] as Modo[]).map((m) => (
              <Pressable key={m} onPress={() => cambiarModo(m)} style={[styles.pestana, modo === m && styles.pestanaActiva]}>
                <Text style={[styles.pestanaTexto, modo === m && styles.pestanaTextoActiva]}>
                  {m === 'entrar' ? 'Entrar' : 'Crear cuenta'}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.etiqueta}>Correo</Text>
          <TextInput
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setError('');
            }}
            placeholder="nombre@correo.cl"
            placeholderTextColor={Colors.piedraOscura}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            style={styles.input}
          />

          <Text style={styles.etiqueta}>Contraseña</Text>
          <View style={styles.claveCaja}>
            <TextInput
              value={clave}
              onChangeText={(t) => {
                setClave(t);
                setError('');
              }}
              placeholder={modo === 'crear' ? `Mínimo ${LARGO_MINIMO} caracteres` : 'Tu contraseña'}
              placeholderTextColor={Colors.piedraOscura}
              secureTextEntry={!verClave}
              autoCapitalize="none"
              autoComplete={modo === 'crear' ? 'new-password' : 'current-password'}
              autoCorrect={false}
              returnKeyType={modo === 'entrar' ? 'go' : 'next'}
              onSubmitEditing={() => (modo === 'entrar' ? void continuar() : undefined)}
              style={[styles.input, { flex: 1, paddingRight: 48 }]}
            />
            <Pressable
              onPress={() => setVerClave((v) => !v)}
              style={styles.ojo}
              hitSlop={8}
              accessibilityLabel={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
              <Icon name={verClave ? 'eye-off-outline' : 'eye-outline'} size={22} color={Colors.textoSuave} />
            </Pressable>
          </View>

          {modo === 'crear' && (
            <>
              <Text style={styles.etiqueta}>Repite la contraseña</Text>
              <TextInput
                value={repetir}
                onChangeText={(t) => {
                  setRepetir(t);
                  setError('');
                }}
                placeholder="La misma contraseña"
                placeholderTextColor={Colors.piedraOscura}
                secureTextEntry={!verClave}
                autoCapitalize="none"
                autoComplete="new-password"
                autoCorrect={false}
                returnKeyType="go"
                onSubmitEditing={() => void continuar()}
                style={styles.input}
              />
            </>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {enviando ? (
            <ActivityIndicator color={Colors.textoDestacado} style={{ paddingVertical: 14 }} />
          ) : (
            <Boton
              titulo={modo === 'entrar' ? 'Entrar' : 'Crear mi cuenta'}
              icon={modo === 'entrar' ? 'login' : 'account-plus-outline'}
              variante="destacado"
              onPress={() => void continuar()}
            />
          )}

          <Pressable onPress={() => cambiarModo(modo === 'entrar' ? 'crear' : 'entrar')} style={styles.cambiar}>
            <Text style={styles.cambiarTexto}>
              {modo === 'entrar' ? '¿Primera vez en Hito? Crea tu cuenta' : '¿Ya tienes cuenta? Entra'}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { flexGrow: 1, justifyContent: 'center', padding: Spacing.lg, gap: Spacing.sm },
  marca: { alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  logo: { width: 140, height: 140 },
  lema: { fontSize: 15, color: Colors.textoSuave },
  pestanas: {
    flexDirection: 'row',
    backgroundColor: Colors.suave,
    borderRadius: Radius.md,
    padding: 4,
    marginBottom: Spacing.sm,
  },
  pestana: { flex: 1, paddingVertical: 10, borderRadius: Radius.sm, alignItems: 'center' },
  pestanaActiva: { backgroundColor: Colors.verde },
  pestanaTexto: { fontSize: 15, fontWeight: '700', color: Colors.textoSuave },
  pestanaTextoActiva: { color: Colors.crema },
  etiqueta: { fontSize: 14, fontWeight: '800', color: Colors.texto, marginTop: Spacing.sm },
  input: {
    backgroundColor: Colors.tarjeta,
    borderWidth: 1,
    borderColor: Colors.borde,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.texto,
  },
  claveCaja: { flexDirection: 'row', alignItems: 'center' },
  ojo: { position: 'absolute', right: 14 },
  error: { fontSize: 13, color: Colors.error, fontWeight: '600', marginTop: Spacing.sm },
  cambiar: { alignSelf: 'center', padding: Spacing.md },
  cambiarTexto: { fontSize: 14, fontWeight: '700', color: Colors.marca },
}));
