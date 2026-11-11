import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { MountainArt } from '@/components/mountain-art';
import { Icon } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { formatoFechaHora, useHito, type Salida } from '@/data/store';
import { makeStyles, useColors } from '@/theme';

export function Avatares({ usuarios, max = 4, tam = 28 }: { usuarios: string[]; max?: number; tam?: number }) {
  const Colors = useColors();
  const styles = useStyles();
  const extra = usuarios.length - max;
  return (
    <View style={{ flexDirection: 'row' }}>
      {usuarios.slice(0, max).map((u, i) => (
        <View
          key={u}
          style={[
            styles.avatar,
            { width: tam, height: tam, borderRadius: tam / 2, marginLeft: i === 0 ? 0 : -tam / 3 },
            u === '@tu.usuario' && { backgroundColor: Colors.destacado },
          ]}>
          <Text style={[styles.avatarTexto, { fontSize: tam * 0.42 }, u === '@tu.usuario' && { color: Colors.sobreDestacado }]}>{u.replace('@', '').charAt(0).toUpperCase()}</Text>
        </View>
      ))}
      {extra > 0 && (
        <View style={[styles.avatar, styles.extra, { width: tam, height: tam, borderRadius: tam / 2, marginLeft: -tam / 3 }]}>
          <Text style={[styles.extraTexto, { fontSize: tam * 0.36 }]}>+{extra}</Text>
        </View>
      )}
    </View>
  );
}

export function SalidaCard({ salida }: { salida: Salida }) {
  const Colors = useColors();
  const styles = useStyles();
  const { cerroPorId, usuario } = useHito();
  const cerro = cerroPorId(salida.cerroId);
  const voy = salida.participantes.includes(usuario.usuario);
  const libres = salida.cupos - salida.participantes.length;

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/salida/[id]', params: { id: salida.id } })}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}>
      <View style={styles.arte}>
        <MountainArt tono={cerro?.tono ?? Colors.verdeClaro} width={88} height={110} conHito={false} />
      </View>
      <View style={styles.info}>
        <Text style={styles.fecha}>{formatoFechaHora(salida.fechaHora)}</Text>
        <Text style={styles.nombre} numberOfLines={1}>
          {cerro?.nombre ?? 'Cerro'}
        </Text>
        <View style={styles.fila}>
          <Icon name="map-marker-outline" size={14} color={Colors.textoSuave} />
          <Text style={styles.punto} numberOfLines={1}>
            {salida.puntoEncuentro}
          </Text>
        </View>
        <View style={[styles.fila, { justifyContent: 'space-between', marginTop: 4 }]}>
          <Avatares usuarios={salida.participantes} />
          {voy ? (
            <View style={styles.voy}>
              <Icon name="check" size={14} color={Colors.sobreDestacado} />
              <Text style={styles.voyTexto}>Voy</Text>
            </View>
          ) : (
            <Text style={[styles.cupos, libres <= 0 && { color: Colors.textoSuave }]}>
              {libres > 0 ? `${libres} cupos` : 'Completa'}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((Colors) => ({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.tarjeta,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borde,
  },
  arte: { width: 88 },
  info: { flex: 1, padding: Spacing.md, gap: 3 },
  fecha: { fontSize: 12, fontWeight: '800', color: Colors.textoDestacado },
  nombre: { fontSize: 17, fontWeight: '800', color: Colors.texto },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  punto: { flex: 1, fontSize: 13, color: Colors.textoSuave },
  avatar: {
    backgroundColor: Colors.verdeClaro,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.tarjeta,
  },
  avatarTexto: { fontWeight: '800', color: Colors.crema },
  extra: { backgroundColor: Colors.suave },
  extraTexto: { fontWeight: '800', color: Colors.marca },
  cupos: { fontSize: 13, fontWeight: '700', color: Colors.marca },
  voy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: Colors.destacado,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  voyTexto: { fontSize: 12, fontWeight: '800', color: Colors.sobreDestacado },
}));
