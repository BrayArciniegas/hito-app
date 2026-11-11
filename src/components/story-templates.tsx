import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { MountainArt } from '@/components/mountain-art';
import { RouteShape } from '@/components/route-shape';
import { Colors } from '@/constants/theme';
import { formatoDuracion, formatoKm } from '@/data/geo';
import { formatoFecha, formatoMetros, type Actividad } from '@/data/store';

export type PlantillaId = 'clasica' | 'transparente' | 'cumbre' | 'minimal';

export const PLANTILLAS: { id: PlantillaId; nombre: string }[] = [
  { id: 'clasica', nombre: 'Clásica' },
  { id: 'transparente', nombre: 'Sobre tu foto' },
  { id: 'cumbre', nombre: 'Cumbre' },
  { id: 'minimal', nombre: 'Minimal' },
];

type Props = {
  plantilla: PlantillaId;
  actividad: Actividad;
  nombreCerro: string;
  tono: string;
  usuario: string;
  pionero: boolean;
  ancho: number; // la altura sale de la proporción 9:16
};

// Plantillas de historia (9:16). Todas las medidas se escalan con `u`,
// así la misma plantilla se ve igual en la vista previa y en la imagen exportada.
export function StoryTemplate({ plantilla, actividad, nombreCerro, tono, usuario, pionero, ancho }: Props) {
  const alto = (ancho * 16) / 9;
  const u = ancho / 100;
  const datos = [
    { etiqueta: 'Distancia', valor: formatoKm(actividad.distanciaM) },
    { etiqueta: 'Desnivel', valor: formatoMetros(actividad.desnivelM) },
    { etiqueta: 'Tiempo', valor: formatoDuracion(actividad.duracionSeg) },
  ];

  if (plantilla === 'transparente') {
    // Sin fondo: pensada para ponerla encima de una foto en Instagram.
    return (
      <View style={{ width: ancho, height: alto, justifyContent: 'flex-end', padding: 8 * u, gap: 4 * u }}>
        {pionero && <Pionero u={u} />}
        <Text style={[s.sombra, { fontSize: 8 * u, fontWeight: '900', color: '#fff' }]}>{nombreCerro}</Text>
        <RouteShape puntos={actividad.puntos} width={84 * u} height={60 * u} color="#fff" grosor={1.4 * u} padding={4 * u} />
        {datos.map((d) => (
          <View key={d.etiqueta}>
            <Text style={[s.sombra, { fontSize: 3.6 * u, fontWeight: '700', color: '#fff' }]}>{d.etiqueta}</Text>
            <Text style={[s.sombra, { fontSize: 8 * u, fontWeight: '900', color: '#fff' }]}>{d.valor}</Text>
          </View>
        ))}
        <Marca claro u={u} />
      </View>
    );
  }

  if (plantilla === 'cumbre') {
    return (
      <View style={{ width: ancho, height: alto, backgroundColor: Colors.verde }}>
        <MountainArt tono={tono} width={ancho} height={alto * 0.5} />
        <View style={{ flex: 1, padding: 8 * u, gap: 2 * u }}>
          {pionero && <Pionero u={u} />}
          <Text style={{ fontSize: 3.6 * u, fontWeight: '900', color: Colors.destacado, letterSpacing: 0.8 * u }}>CUMBRE ALCANZADA</Text>
          <Text style={{ fontSize: 9 * u, fontWeight: '900', color: Colors.crema }}>{nombreCerro}</Text>
          {actividad.altitudMax ? (
            <Text style={{ fontSize: 6 * u, fontWeight: '800', color: Colors.piedra }}>{formatoMetros(actividad.altitudMax)}</Text>
          ) : null}
          <View style={{ flexDirection: 'row', marginTop: 4 * u, gap: 4 * u }}>
            {datos.map((d) => (
              <View key={d.etiqueta} style={{ flex: 1 }}>
                <Text style={{ fontSize: 5 * u, fontWeight: '900', color: Colors.crema }}>{d.valor}</Text>
                <Text style={{ fontSize: 3.2 * u, color: Colors.piedra }}>{d.etiqueta}</Text>
              </View>
            ))}
          </View>
          <View style={{ flex: 1 }} />
          <View style={s.pie}>
            <Marca claro u={u} />
            <Text style={{ fontSize: 3.4 * u, color: Colors.piedra }}>{usuario}</Text>
          </View>
        </View>
      </View>
    );
  }

  if (plantilla === 'minimal') {
    return (
      <View style={{ width: ancho, height: alto, backgroundColor: Colors.crema, padding: 9 * u, gap: 3 * u }}>
        <Marca claro={false} u={u} />
        <View style={{ flex: 1, justifyContent: 'center', gap: 5 * u }}>
          {datos.map((d) => (
            <View key={d.etiqueta}>
              <Text style={{ fontSize: 4 * u, fontWeight: '700', color: Colors.textoSuave }}>{d.etiqueta}</Text>
              <Text style={{ fontSize: 13 * u, fontWeight: '900', color: Colors.verde }}>{d.valor}</Text>
            </View>
          ))}
        </View>
        {pionero && <Pionero u={u} />}
        <Text style={{ fontSize: 6 * u, fontWeight: '900', color: Colors.verde }}>{nombreCerro}</Text>
        <Text style={{ fontSize: 3.4 * u, color: Colors.textoSuave }}>
          {formatoFecha(actividad.fecha)} · {usuario}
        </Text>
      </View>
    );
  }

  // Clásica: fondo verde con la ruta en naranja.
  return (
    <View style={{ width: ancho, height: alto, backgroundColor: Colors.verde, padding: 8 * u, gap: 3 * u }}>
      <Marca claro u={u} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <RouteShape puntos={actividad.puntos} width={84 * u} height={80 * u} grosor={1.6 * u} padding={4 * u} />
      </View>
      {pionero && <Pionero u={u} />}
      <Text style={{ fontSize: 8 * u, fontWeight: '900', color: Colors.crema }}>{nombreCerro}</Text>
      <Text style={{ fontSize: 3.4 * u, color: Colors.piedra }}>{formatoFecha(actividad.fecha)}</Text>
      <View style={[s.datos, { borderRadius: 4 * u, padding: 4 * u, marginTop: 2 * u }]}>
        {datos.map((d) => (
          <View key={d.etiqueta} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ fontSize: 5.2 * u, fontWeight: '900', color: Colors.crema }}>{d.valor}</Text>
            <Text style={{ fontSize: 3.2 * u, color: Colors.piedra }}>{d.etiqueta}</Text>
          </View>
        ))}
      </View>
      <Text style={{ fontSize: 3.4 * u, color: Colors.piedra, textAlign: 'center' }}>{usuario}</Text>
    </View>
  );
}

function Marca({ claro, u }: { claro: boolean; u: number }) {
  return (
    <View style={[s.marca, { gap: 2 * u }]}>
      <Image source={require('@/assets/images/hito-icono.png')} style={{ width: 9 * u, height: 9 * u, borderRadius: 2 * u }} />
      <Text style={{ fontSize: 5 * u, fontWeight: '900', color: claro ? Colors.crema : Colors.verde, letterSpacing: 0.5 * u }}>HITO</Text>
    </View>
  );
}

function Pionero({ u }: { u: number }) {
  return (
    <View style={[s.pionero, { paddingHorizontal: 3 * u, paddingVertical: 1.2 * u, borderRadius: 4 * u }]}>
      <Text style={{ fontSize: 3.4 * u, fontWeight: '900', color: Colors.sobreDestacado, letterSpacing: 0.4 * u }}>★ PIONERO EN HITO</Text>
    </View>
  );
}

const s = StyleSheet.create({
  marca: { flexDirection: 'row', alignItems: 'center' },
  pionero: { backgroundColor: Colors.destacado, alignSelf: 'flex-start' },
  pie: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  datos: { flexDirection: 'row', backgroundColor: Colors.verdeMedio },
  sombra: { textShadowColor: 'rgba(0,0,0,0.45)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
});
