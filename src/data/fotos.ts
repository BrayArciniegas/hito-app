// Fotos del catálogo, con licencia libre (Wikimedia Commons). Van dentro de la app
// para que se vean sin señal. La licencia exige mostrar autor, licencia y enlace.

export type FotoCerro = {
  fuente: number; // resultado de require()
  autor: string;
  licencia: string;
  licenciaUrl: string;
  pagina: string;
  posicionY: `${number}%`; // qué parte se ve al recortar
};

export const FOTOS_CERROS: Record<string, FotoCerro> = {
  'santa-lucia': {
    fuente: require('@/assets/cerros/santa-lucia.jpg'),
    autor: 'Rjcastillo',
    licencia: 'CC BY-SA 4.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    pagina: 'https://commons.wikimedia.org/wiki/File:Vista_lateral_Cerro_Santa_Lucia.jpg',
    posicionY: '50%',
  },
  'san-cristobal': {
    fuente: require('@/assets/cerros/san-cristobal.jpg'),
    autor: 'Carlos yo',
    licencia: 'CC BY-SA 4.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    pagina: 'https://commons.wikimedia.org/wiki/File:San_Crist%C3%B3bal_altura.jpg',
    posicionY: '60%',
  },
  chena: {
    fuente: require('@/assets/cerros/chena.jpg'),
    autor: 'Gi',
    licencia: 'CC BY-SA 3.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    pagina: 'https://commons.wikimedia.org/wiki/File:Chena.jpg',
    posicionY: '45%',
  },
  manquehue: {
    fuente: require('@/assets/cerros/manquehue.jpg'),
    autor: 'Penarc',
    licencia: 'CC BY-SA 3.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    pagina: 'https://commons.wikimedia.org/wiki/File:25juli09_Manquehue_01.jpg',
    posicionY: '48%',
  },
  pochoco: {
    fuente: require('@/assets/cerros/pochoco.jpg'),
    autor: 'Erazo-Fischer',
    licencia: 'CC BY-SA 2.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
    pagina: 'https://commons.wikimedia.org/wiki/File:Cerro_Pochoco.jpg',
    posicionY: '42%',
  },
  'la-campana': {
    fuente: require('@/assets/cerros/la-campana.jpg'),
    autor: 'Carlos Figueroa Rojas',
    licencia: 'CC BY-SA 4.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    pagina: 'https://commons.wikimedia.org/wiki/File:Cerro_La_Campana,_Olmu%C3%A9_20211002.jpg',
    posicionY: '45%',
  },
  provincia: {
    fuente: require('@/assets/cerros/provincia.jpg'),
    autor: 'Lion Hirth',
    licencia: 'CC BY-SA 2.5',
    licenciaUrl: 'https://creativecommons.org/licenses/by-sa/2.5',
    pagina: 'https://commons.wikimedia.org/wiki/File:Cerro_Provincia_Winter.jpg',
    posicionY: '50%',
  },
  ramon: {
    fuente: require('@/assets/cerros/ramon.jpg'),
    autor: 'Lonkonao',
    licencia: 'CC BY-SA 4.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    pagina: 'https://commons.wikimedia.org/wiki/File:Cerro_de_Ram%C3%B3n.JPG',
    posicionY: '60%',
  },
};
