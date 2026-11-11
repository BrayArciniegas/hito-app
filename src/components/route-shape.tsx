import Svg, { Circle, Path, Polyline, Rect } from 'react-native-svg';

import { Colors } from '@/constants/theme';
import type { Punto } from '@/data/geo';

type Props = {
  puntos: Punto[];
  width: number;
  height: number;
  color?: string;
  grosor?: number;
  padding?: number;
  marcas?: boolean; // punto de inicio y banderín en el final
};

// Dibuja la forma del recorrido, como en Strava, escalada al espacio disponible.
export function RouteShape({
  puntos,
  width,
  height,
  color = Colors.destacado,
  grosor = 4,
  padding = 16,
  marcas = true,
}: Props) {
  if (puntos.length < 2) return <Svg width={width} height={height} />;

  // Corrige la longitud según la latitud para que la forma no se deforme.
  const latMedia = puntos.reduce((s, p) => s + p.lat, 0) / puntos.length;
  const k = Math.cos((latMedia * Math.PI) / 180);
  const xs = puntos.map((p) => p.lon * k);
  const ys = puntos.map((p) => -p.lat);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const rangoX = Math.max(...xs) - minX || 1e-9;
  const rangoY = Math.max(...ys) - minY || 1e-9;
  const escala = Math.min((width - padding * 2) / rangoX, (height - padding * 2) / rangoY);
  const offX = (width - rangoX * escala) / 2;
  const offY = (height - rangoY * escala) / 2;
  const coords = xs.map((x, i) => [offX + (x - minX) * escala, offY + (ys[i] - minY) * escala] as const);
  const texto = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const [x0, y0] = coords[0];
  const [xf, yf] = coords[coords.length - 1];

  return (
    <Svg width={width} height={height}>
      <Polyline
        points={texto}
        fill="none"
        stroke={color}
        strokeWidth={grosor}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {marcas && (
        <>
          <Circle cx={x0} cy={y0} r={grosor + 2} fill={Colors.crema} stroke={color} strokeWidth={2} />
          <Rect x={xf - 1} y={yf - 18} width={2} height={18} fill={color} />
          <Path d={`M${xf + 1} ${yf - 18} L${xf + 13} ${yf - 14} L${xf + 1} ${yf - 10} Z`} fill={color} />
        </>
      )}
    </Svg>
  );
}
