// Catálogo inicial: se muestra mientras carga Supabase o si no hay señal.
// Debe coincidir con supabase/migrations/0004_datos_cerros.sql.
export type Dificultad = 'Fácil' | 'Moderado' | 'Difícil';

export type Cerro = {
  id: string;
  nombre: string;
  zona: string;
  altitud: number; // metros sobre el nivel del mar
  desnivel: number; // metros de subida
  distanciaKm: number; // ida y vuelta
  horas: number; // tiempo estimado ida y vuelta
  dificultad: Dificultad;
  descripcion: string;
  acceso: string;
  tono: string; // color de la ilustración
  lat?: number | null; // coordenadas de la cumbre
  lon?: number | null;
  aviso?: string; // qué confirmar o tener en cuenta antes de ir
  revisado?: string | null; // AAAA-MM-DD
  // Si un usuario agregó el cerro a Hito, queda como pionero.
  pionero?: { usuario: string; fecha: Date };
};

export const CERROS: Cerro[] = [
  {
    id: 'santa-lucia',
    nombre: 'Cerro Santa Lucía',
    zona: 'Santiago Centro',
    altitud: 629,
    desnivel: 70,
    distanciaKm: 1.5,
    horas: 0.5,
    dificultad: 'Fácil',
    descripcion:
      'Un clásico en pleno centro. Escaleras, miradores y la Terraza Neptuno. Ideal para partir.',
    acceso: 'Metro Santa Lucía, línea 1.',
    tono: '#7FA88F',
    lat: -33.4402996,
    lon: -70.6434267,
    revisado: '2026-12-30',
    aviso: 'Tiene horario de cierre. Confírmalo antes de ir.',
  },
  {
    id: 'san-cristobal',
    nombre: 'Cerro San Cristóbal',
    zona: 'Parque Metropolitano',
    altitud: 880,
    desnivel: 208,
    distanciaKm: 4.3,
    horas: 2,
    dificultad: 'Fácil',
    descripcion:
      'El cerro más visitado de Santiago. Varios senderos hasta la Virgen, con vista a toda la ciudad.',
    acceso: 'Entrada Pío Nono y sendero Zorro Vidal. Metro Baquedano.',
    tono: '#6E9C82',
    lat: -33.420324,
    lon: -70.6298493,
    revisado: '2026-12-30',
    aviso: 'El parque tiene horario de cierre. Confírmalo en parquemet.gob.cl antes de subir.',
  },
  {
    id: 'chena',
    nombre: 'Cerro Chena',
    zona: 'San Bernardo',
    altitud: 952,
    desnivel: 380,
    distanciaKm: 7,
    horas: 2.5,
    dificultad: 'Fácil',
    descripcion: 'Cerro isla al poniente de San Bernardo, con las ruinas de un pucará.',
    acceso: 'San Bernardo. Acceso por confirmar.',
    tono: '#8DA77A',
    lat: -33.595406,
    lon: -70.7310362,
    revisado: '2026-12-30',
    aviso: 'No pudimos verificar el acceso ni el horario. Confírmalos antes de ir.',
  },
  {
    id: 'manquehuito',
    nombre: 'Cerro Manquehuito',
    zona: 'Vitacura',
    altitud: 1316,
    desnivel: 450,
    distanciaKm: 5,
    horas: 2.5,
    dificultad: 'Moderado',
    descripcion: 'El hermano menor del Manquehue. Subida corta pero empinada.',
    acceso: 'Vía Café, Lo Curro (Vitacura), por confirmar.',
    tono: '#5E8B76',
    lat: -33.3554004,
    lon: -70.5667529,
    revisado: '2026-12-30',
    aviso: 'La entrada por Vía Roja figura cerrada. Confirma el acceso antes de ir. Terreno suelto y sin agua en la ruta.',
  },
  {
    id: 'manquehue',
    nombre: 'Cerro Manquehue',
    zona: 'Vitacura',
    altitud: 1635,
    desnivel: 800,
    distanciaKm: 7,
    horas: 4,
    dificultad: 'Moderado',
    descripcion:
      'Una de las cumbres más reconocibles de Santiago. Terreno suelto en el tramo final.',
    acceso: 'Vía Café, Lo Curro (Vitacura), por confirmar.',
    tono: '#4F7E68',
    lat: -33.3507682,
    lon: -70.5821636,
    revisado: '2026-12-30',
    aviso: 'La entrada por Vía Roja figura cerrada. Confirma el acceso antes de ir. Terreno suelto y sin agua en la ruta.',
  },
  {
    id: 'pochoco',
    nombre: 'Cerro Pochoco',
    zona: 'Lo Barnechea',
    altitud: 1804,
    desnivel: 800,
    distanciaKm: 6,
    horas: 4,
    dificultad: 'Moderado',
    descripcion: 'Subida constante con vista al valle de El Arrayán y a la cordillera.',
    acceso: 'El Arrayán, Lo Barnechea, por Camino El Alto.',
    tono: '#6F8F6A',
    lat: -33.3545568,
    lon: -70.450163,
    revisado: '2026-12-30',
    aviso: 'Pendiente fuerte y mucho material suelto, sobre todo al bajar. Confirma el acceso antes de ir.',
  },
  {
    id: 'la-campana',
    nombre: 'Cerro La Campana',
    zona: 'Región de Valparaíso',
    altitud: 1880,
    desnivel: 1538,
    distanciaKm: 12.6,
    horas: 8,
    dificultad: 'Difícil',
    descripcion:
      'Parque nacional con bosque de robles. Darwin subió por aquí en 1834.',
    acceso: 'Sector Granizo, avenida Granizo paradero 45, Olmué.',
    tono: '#3B6A5A',
    lat: -32.9539804,
    lon: -71.1205252,
    revisado: '2026-12-30',
    aviso: 'La cumbre se cierra en invierno (desde junio) y hay hora límite para subir. Confirma fechas, horario y entrada con CONAF.',
  },
  {
    id: 'provincia',
    nombre: 'Cerro Provincia',
    zona: 'Lo Barnechea',
    altitud: 2750,
    desnivel: 1816,
    distanciaKm: 18.3,
    horas: 9,
    dificultad: 'Difícil',
    descripcion:
      'Exigente y largo. Desde arriba se ve la ciudad completa y la alta cordillera.',
    acceso: 'Puente Ñilhue, camino a Farellones.',
    tono: '#2F5B4D',
    lat: -33.4264597,
    lon: -70.4348721,
    revisado: '2026-12-30',
    aviso: 'Último ingreso a las 13:00, pero para la cumbre hay que partir temprano. La última agua está cerca del km 2. Lleva linterna. Confirma horario y tarifa.',
  },
  {
    id: 'ramon',
    nombre: 'Cerro San Ramón',
    zona: 'Peñalolén',
    altitud: 3253,
    desnivel: 2300,
    distanciaKm: 20,
    horas: 12,
    dificultad: 'Difícil',
    descripcion:
      'El techo de la Sierra de Ramón. Se suele hacer en dos días con campamento.',
    acceso: 'Parque Quebrada de Macul, Peñalolén.',
    tono: '#24493F',
    lat: -33.4857957,
    lon: -70.4387891,
    revisado: '2026-12-30',
    aviso: 'Alta montaña: solo con experiencia. No pudimos verificar la ruta ni el acceso. Confírmalos antes de ir.',
  },
];

export type Montanista = {
  nombre: string;
  usuario: string;
  cumbres: number;
  metros: number;
  esTu?: boolean;
};
