// Datos de ejemplo para el prototipo. Las cifras son aproximadas.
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
  },
  {
    id: 'san-cristobal',
    nombre: 'Cerro San Cristóbal',
    zona: 'Parque Metropolitano',
    altitud: 880,
    desnivel: 300,
    distanciaKm: 6,
    horas: 2,
    dificultad: 'Fácil',
    descripcion:
      'El cerro más visitado de Santiago. Varios senderos hasta la Virgen, con vista a toda la ciudad.',
    acceso: 'Entrada Pío Nono, metro Baquedano.',
    tono: '#6E9C82',
  },
  {
    id: 'chena',
    nombre: 'Cerro Chena',
    zona: 'San Bernardo',
    altitud: 950,
    desnivel: 380,
    distanciaKm: 7,
    horas: 2.5,
    dificultad: 'Fácil',
    descripcion: 'Cerro isla con huellas anchas y una pukara inca en la cima.',
    acceso: 'Desde el sector Lo Herrera, San Bernardo.',
    tono: '#8DA77A',
  },
  {
    id: 'manquehuito',
    nombre: 'Cerro Manquehuito',
    zona: 'Vitacura',
    altitud: 1290,
    desnivel: 450,
    distanciaKm: 5,
    horas: 2.5,
    dificultad: 'Moderado',
    descripcion: 'El hermano menor del Manquehue. Subida corta pero empinada.',
    acceso: 'Acceso por Santa Teresa de Los Andes, Vitacura.',
    tono: '#5E8B76',
  },
  {
    id: 'manquehue',
    nombre: 'Cerro Manquehue',
    zona: 'Vitacura',
    altitud: 1638,
    desnivel: 800,
    distanciaKm: 7,
    horas: 4,
    dificultad: 'Moderado',
    descripcion:
      'Una de las cumbres más reconocibles de Santiago. Terreno suelto en el tramo final.',
    acceso: 'Acceso por Santa Teresa de Los Andes, Vitacura.',
    tono: '#4F7E68',
  },
  {
    id: 'pochoco',
    nombre: 'Cerro Pochoco',
    zona: 'Lo Barnechea',
    altitud: 1806,
    desnivel: 800,
    distanciaKm: 6,
    horas: 4,
    dificultad: 'Moderado',
    descripcion: 'Subida constante con vista al valle de El Arrayán y a la cordillera.',
    acceso: 'Camino a Farellones, curva 1.',
    tono: '#6F8F6A',
  },
  {
    id: 'la-campana',
    nombre: 'Cerro La Campana',
    zona: 'Región de Valparaíso',
    altitud: 1880,
    desnivel: 1100,
    distanciaKm: 14,
    horas: 7,
    dificultad: 'Difícil',
    descripcion:
      'Parque nacional con bosque de robles. Darwin subió por aquí en 1834.',
    acceso: 'Sector Granizo, Olmué.',
    tono: '#3B6A5A',
  },
  {
    id: 'provincia',
    nombre: 'Cerro Provincia',
    zona: 'Lo Barnechea',
    altitud: 2750,
    desnivel: 1900,
    distanciaKm: 16,
    horas: 9,
    dificultad: 'Difícil',
    descripcion:
      'Exigente y largo. Desde arriba se ve la ciudad completa y la alta cordillera.',
    acceso: 'Sector San Carlos de Apoquindo.',
    tono: '#2F5B4D',
  },
  {
    id: 'ramon',
    nombre: 'Cerro Ramón',
    zona: 'Peñalolén',
    altitud: 3249,
    desnivel: 2300,
    distanciaKm: 20,
    horas: 12,
    dificultad: 'Difícil',
    descripcion:
      'El techo de la Sierra de Ramón. Se suele hacer en dos días con campamento.',
    acceso: 'Parque Quebrada de Macul, Peñalolén.',
    tono: '#24493F',
  },
];

export function buscarCerro(id: string | undefined): Cerro | undefined {
  return CERROS.find((c) => c.id === id);
}

export type Montanista = {
  nombre: string;
  usuario: string;
  cumbres: number;
  metros: number;
  esTu?: boolean;
};

export const RANKING: Montanista[] = [
  { nombre: 'Camila R.', usuario: '@cami.cumbres', cumbres: 9, metros: 14500 },
  { nombre: 'Diego M.', usuario: '@diegotrek', cumbres: 7, metros: 11200 },
  { nombre: 'Valentina S.', usuario: '@vale.sube', cumbres: 6, metros: 9800 },
  { nombre: 'Matías P.', usuario: '@mati_andes', cumbres: 5, metros: 7300 },
  { nombre: 'Fernanda L.', usuario: '@fer.cerros', cumbres: 4, metros: 5100 },
  { nombre: 'Tomás A.', usuario: '@tomas.hito', cumbres: 3, metros: 3900 },
  { nombre: 'Josefa C.', usuario: '@jose.montana', cumbres: 2, metros: 1800 },
];
