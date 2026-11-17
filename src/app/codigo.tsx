import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Boton, Icon } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/data/auth';
import { makeStyles, useColors } from '@/theme';

const ESPERA_REENVIO = 60; // segundos

export default function CodigoScreen() {
  const Colors = useColors();
  const styles = useStyles();
  const { email } = useLocalSearchParams<{ email: string }>();
  const { verificarCodigo, enviarCodigo } = useAuth();
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [verificando, setVerificando] = useState(false);
  const [espera, setEspera] = useState(ESPERA_REENVIO);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  const verificar = async (valor = codigo) => {
    if (valor.length < 6) return setError('El código tiene 6 dígitos.');
    setVerificando(true);
    const err = await verificarCodigo(email ?? '', valor);
    setVerificando(false);
    // Si sale bien, la navegación cambia sola a la bienvenida o a la app.
    if (err) setError(err);
  };

  const reenviar = async () => {
    setError('');
    const err = await enviarCodigo(email ?? '');
    if (err) return setError(err);
    setAviso('Te enviamos un código nuevo.');
    setEspera(ESPERA_REENVIO);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.root} contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Icon name="email-check-outline" size={44} color={Colors.textoDestacado} />
        <View style={{ gap: Spacing.sm }}>
          <Text style={styles.titulo}>Revisa tu correo</Text>
          <Text style={styles.sub}>
            Escribe el código que enviamos a <Text style={styles.email}>{email}</Text>. Si no aparece, revisa spam.
          </Text>
        </View>

        <TextInput
          value={codigo}
          onChangeText={(t) => {
            const solo = t.replace(/\D/g, '').slice(0, 8);
            setCodigo(solo);
            setError('');
            if (solo.length === 6) void verificar(solo);
          }}
          placeholder="000000"
          placeholderTextColor={Colors.piedraOscura}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={8}
          autoFocus
          style={styles.input}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {aviso && !error ? <Text style={styles.aviso}>{aviso}</Text> : null}

        {verificando ? (
          <ActivityIndicator color={Colors.textoDestacado} style={{ paddingVertical: 14 }} />
        ) : (
          <Boton titulo="Entrar" icon="login" variante="destacado" onPress={() => void verificar()} />
        )}

        <Pressable onPress={() => void reenviar()} disabled={espera > 0} style={{ alignSelf: 'center', padding: Spacing.sm }}>
          <Text style={[styles.reenviar, espera > 0 && { color: Colors.textoSuave }]}>
            {espera > 0 ? `Reenviar código en ${espera} s` : 'Reenviar código'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles((Colors) => ({
  root: { flex: 1, backgroundColor: Colors.fondo },
  contenido: { padding: Spacing.lg, gap: Spacing.md, paddingTop: Spacing.xl },
  titulo: { fontSize: 24, fontWeight: '800', color: Colors.texto },
  sub: { fontSize: 15, color: Colors.textoSuave, lineHeight: 21 },
  email: { fontWeight: '700', color: Colors.texto },
  input: {
    backgroundColor: Colors.tarjeta,
    borderWidth: 1,
    borderColor: Colors.borde,
    borderRadius: Radius.md,
    paddingVertical: 14,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 10,
    textAlign: 'center',
    color: Colors.texto,
  },
  error: { fontSize: 13, color: Colors.error, fontWeight: '600' },
  aviso: { fontSize: 13, color: Colors.marca, fontWeight: '600' },
  reenviar: { fontSize: 14, fontWeight: '700', color: Colors.marca },
}));
