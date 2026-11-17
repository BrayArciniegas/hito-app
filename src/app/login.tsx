import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/data/auth';
import { makeStyles, useColors } from '@/theme';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function LoginScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { enviarCodigo } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const continuar = async () => {
    const limpio = email.trim().toLowerCase();
    if (!EMAIL.test(limpio)) return setError('Escribe un correo válido.');
    setEnviando(true);
    const err = await enviarCodigo(limpio);
    setEnviando(false);
    if (err) return setError(err);
    router.push({ pathname: '/codigo', params: { email: limpio } });
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
          <View style={styles.marca}>
            <Image source={require('@/assets/images/hito-logo.png')} style={styles.logo} />
            <Text style={styles.lema}>Tus cerros, tus cumbres</Text>
          </View>

          <View style={{ gap: Spacing.sm }}>
            <Text style={styles.titulo}>Entra con tu correo</Text>
            <Text style={styles.sub}>Te enviamos un código para entrar. Sin contraseñas.</Text>
          </View>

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
            returnKeyType="send"
            onSubmitEditing={() => void continuar()}
            style={styles.input}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}

          {enviando ? (
            <ActivityIndicator color={Colors.textoDestacado} style={{ paddingVertical: 14 }} />
          ) : (
            <Boton titulo="Enviar código" icon="email-fast-outline" variante="destacado" onPress={() => void continuar()} />
          )}
          <Text style={styles.nota}>Si es tu primera vez, se crea tu cuenta automáticamente.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { flexGrow: 1, justifyContent: 'center', padding: Spacing.lg, gap: Spacing.md },
  marca: { alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.lg },
  logo: { width: 150, height: 150 },
  lema: { fontSize: 15, color: Colors.textoSuave },
  titulo: { fontSize: 24, fontWeight: '800', color: Colors.texto },
  sub: { fontSize: 15, color: Colors.textoSuave, lineHeight: 21 },
  input: {
    backgroundColor: Colors.tarjeta,
    borderWidth: 1,
    borderColor: Colors.borde,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    fontSize: 17,
    color: Colors.texto,
  },
  error: { fontSize: 13, color: Colors.error, fontWeight: '600' },
  nota: { fontSize: 12, color: Colors.textoSuave, textAlign: 'center' },
}));
