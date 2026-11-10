import Svg, { Ellipse, Path, Rect } from 'react-native-svg';

import { Colors } from '@/constants/theme';

type Props = {
  tono: string;
  width?: number | `${number}%`;
  height?: number;
  conHito?: boolean;
};

// Ilustración de cerro con el estilo del logo: cordillera atrás,
// cara iluminada y cara en sombra, y el hito con banderín en la cumbre.
export function MountainArt({ tono, width = '100%', height = 160, conHito = true }: Props) {
  return (
    <Svg width={width} height={height} viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice">
      <Rect x="0" y="0" width="400" height="200" fill={tono} />
      <Path
        d="M0 150 L60 105 L95 122 L150 80 L190 104 L250 70 L300 98 L345 82 L400 110 L400 200 L0 200 Z"
        fill={Colors.verde}
        opacity={0.35}
      />
      <Path d="M70 200 L150 120 L175 132 L205 58 L240 104 L262 96 L330 200 Z" fill={Colors.crema} />
      <Path
        d="M205 58 L240 104 L262 96 L330 200 L236 200 L228 160 L214 128 L220 100 Z"
        fill={Colors.piedra}
      />
      <Path d="M262 96 L256 124 L272 150" fill="none" stroke={Colors.piedraOscura} strokeWidth={3} />
      <Path d="M175 132 L166 160 L150 176" fill="none" stroke="#E2D8C5" strokeWidth={3} />
      {conHito && (
        <>
          <Ellipse cx="205" cy="54" rx="11" ry="5" fill={Colors.crema} />
          <Ellipse cx="205" cy="45" rx="8" ry="4" fill={Colors.piedra} />
          <Ellipse cx="205" cy="38" rx="5" ry="3.2" fill={Colors.crema} />
          <Rect x="204" y="10" width="2" height="26" fill={Colors.crema} />
          <Path d="M206 11 L226 17 L206 23 Z" fill={Colors.crema} />
        </>
      )}
    </Svg>
  );
}
