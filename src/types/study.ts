export type StudyMethod =
  | 'inductivo'
  | 'expositivo'
  | 'grupo_pequeno'
  | 'devocional'
  | 'jovenes';

export type StudyAudience =
  | 'general'
  | 'jovenes'
  | 'nuevos_creyentes'
  | 'lideres';

export type BibleTranslation = 'RVR1960' | 'NVI' | 'LBLA' | 'NTV';

export interface StudyQuestion {
  id: string;
  pregunta: string;
  notaLider: string;
}

export interface CrossReference {
  id: string;
  cita: string;
  razon: string;
}

export interface WordStudy {
  id: string;
  termino: string;
  idiomaOriginal: 'Hebreo' | 'Griego' | 'Arameo';
  transliteracion: string;
  significado: string;
  relevancia: string;
}

export interface StudyBlock {
  id: string;
  titulo: string;
  rangoVersiculos: string;
  duracionMin: number;
  explicacion: string;
  preguntas: StudyQuestion[];
  referenciasCruzadas: CrossReference[];
}

export interface BibleStudy {
  id: string;
  titulo: string;
  pasajePrincipal: string;
  traduccion: BibleTranslation;
  metodo: StudyMethod;
  publico: StudyAudience;
  duracionTotalMin: number;
  versiculoClave: {
    cita: string;
    texto: string;
  };
  ideaCentral: string;
  objetivos: string[];
  rompehielos: {
    pregunta: string;
    duracionMin: number;
  };
  contextoHistorico: string;
  palabrasClave: WordStudy[];
  bloques: StudyBlock[];
  aplicacionPractica: string[];
  guiaOracion: string;
  notasPersonales: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface GenerateStudyPayload {
  pasajeOTema: string;
  metodo: StudyMethod;
  publico: StudyAudience;
  duracionMin: number;
  traduccion: BibleTranslation;
  incluirPalabrasOriginales: boolean;
  incluirNotasLider: boolean;
}

export type AssistActionType =
  | 'preguntas_extra'
  | 'explicar_versiculo'
  | 'palabra_original'
  | 'referencias_cruzadas'
  | 'aplicacion_practica'
  | 'consulta_libre';

export interface AssistStudyPayload {
  pasajePrincipal: string;
  titulo: string;
  ideaCentral: string;
  publico: StudyAudience;
  traduccion: BibleTranslation;
  accion: AssistActionType;
  instruccionUsuario?: string;
}

export interface AssistStudyResult {
  resumen: string;
  preguntasNuevas: Array<{ pregunta: string; notaLider: string }>;
  palabrasNuevas: Array<{
    termino: string;
    idiomaOriginal: 'Hebreo' | 'Griego' | 'Arameo';
    transliteracion: string;
    significado: string;
    relevancia: string;
  }>;
  referenciasNuevas: Array<{ cita: string; razon: string }>;
  aplicacionesNuevas: string[];
}
