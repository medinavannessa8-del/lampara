import type { BibleStudy, StudyAudience, StudyMethod } from '../types/study';

export const METHOD_LABELS: Record<StudyMethod, { label: string; description: string }> = {
  inductivo: {
    label: 'Inductivo (OIA)',
    description: 'Observación cuidadosa del texto, interpretación fiel y aplicación personal.',
  },
  expositivo: {
    label: 'Expositivo',
    description: 'Recorrido verso por verso centrado en la estructura teológica del pasaje.',
  },
  grupo_pequeno: {
    label: 'Grupo pequeño',
    description: 'Diálogo participativo con rompehielos, preguntas abiertas y oración comunitaria.',
  },
  devocional: {
    label: 'Devocional',
    description: 'Lectura pausada orientada a la meditación, examen interior y respuesta espiritual.',
  },
  jovenes: {
    label: 'Jóvenes',
    description: 'Puente claro hacia decisiones cotidianas, identidad y cultura actual.',
  },
};

export const AUDIENCE_LABELS: Record<StudyAudience, string> = {
  general: 'Adultos / General',
  jovenes: 'Jóvenes',
  nuevos_creyentes: 'Nuevos creyentes',
  lideres: 'Líderes y maestros',
};

export const QUICK_PASSAGES = [
  { label: 'Romanos 8:1-17', topic: 'Vida en el Espíritu y adopción' },
  { label: 'Salmo 23', topic: 'Confianza en el Buen Pastor' },
  { label: 'Lucas 15:11-32', topic: 'La gracia del Padre y dos hijos' },
  { label: 'Efesios 2:1-10', topic: 'Salvos por gracia para buenas obras' },
  { label: 'Juan 15:1-12', topic: 'Permanecer en la vid verdadera' },
  { label: 'Santiago 1:2-18', topic: 'Sabiduría y gozo en las pruebas' },
];

export const SAMPLE_STUDIES: BibleStudy[] = [
  {
    id: 'sample-salmo-23',
    titulo: 'El Pastor que camina contigo en el valle',
    pasajePrincipal: 'Salmo 23:1-6',
    traduccion: 'RVR1960',
    metodo: 'grupo_pequeno',
    publico: 'general',
    duracionTotalMin: 45,
    versiculoClave: {
      cita: 'Salmo 23:4',
      texto:
        'Aunque ande en valle de sombra de muerte, no temeré mal alguno, porque tú estarás conmigo; tu vara y tu cayado me infundirán aliento.',
    },
    ideaCentral:
      'Cuando el Señor es nuestro Pastor, la suficiencia no nace de circunstancias fáciles sino de su presencia constante, guía y cuidado hasta el final.',
    objetivos: [
      'Identificar las dos metáforas centrales del salmo: el Pastor (vv. 1-4) y el Anfitrión (vv. 5-6).',
      'Distinguir entre la ausencia de problemas y la promesa de compañía divina en medio de la oscuridad.',
      'Practicar una oración de descanso y entrega frente a una inquietud concreta de esta semana.',
    ],
    rompehielos: {
      pregunta:
        'Cuando atraviesas una semana exigente o incierta, ¿qué es lo primero que suele darte sensación de seguridad o control?',
      duracionMin: 7,
    },
    contextoHistorico:
      'Escrito por David, quien conoció el oficio de pastor en las colinas de Judea antes de llegar al trono. En el Antiguo Cercano Oriente, "pastor" era también un título real para describir a un gobernante que protege y provee para su pueblo. El salmo cambia sutilmente de hablar "acerca de" Dios en tercera persona (vv. 1-3) a hablar directamente "con" Él en segunda persona ("tú estarás conmigo", v. 4) justo cuando aparece el peligro del valle.',
    palabrasClave: [
      {
        id: 'kw-roeh',
        termino: 'Mi pastor',
        idiomaOriginal: 'Hebreo',
        transliteracion: "Ro'i (רֹעִי)",
        significado: 'Aquel que apacienta, alimenta, guía y protege personalmente al rebaño.',
        relevancia:
          'No es un título abstracto; el sufijo posesivo ("mi") subraya una relación personal y constante de cuidado.',
      },
      {
        id: 'kw-tsalmavet',
        termino: 'Sombra de muerte',
        idiomaOriginal: 'Hebreo',
        transliteracion: 'Tsalmavet (צַלְמָוֶת)',
        significado: 'Oscuridad profunda, desfiladero sombrío o amenaza extrema.',
        relevancia:
          'Describe barrancos estrechos donde el rebaño pierde visibilidad y depende por completo de la cercanía del pastor.',
      },
    ],
    bloques: [
      {
        id: 'blk-1',
        titulo: 'Provisión y dirección en campo abierto',
        rangoVersiculos: 'Salmo 23:1-3',
        duracionMin: 15,
        explicacion:
          'Los primeros tres versículos retratan la rutina diaria del rebaño: descanso en pastos tiernos, aguas tranquilas (no torrentes peligrosos) y restauración del alma. La guía por "sendas de justicia" apunta al camino recto que honra el nombre mismo de Dios.',
        preguntas: [
          {
            id: 'q-1',
            pregunta:
              'Según los versículos 2 y 3, ¿qué acciones toma el Pastor mientras la oveja descansa y camina?',
            notaLider:
              'Ayude al grupo a observar los verbos: hacer descansar, pastorear junto a aguas de reposo, confortar/restaurar el alma y guiar.',
          },
          {
            id: 'q-2',
            pregunta:
              '¿Por qué dice David que Dios nos guía "por amor de su nombre" y no simplemente por mérito nuestro?',
            notaLider:
              'El carácter fiel de Dios garantiza su cuidado. Nuestra estabilidad descansa en su fidelidad, no en nuestra perfección.',
          },
        ],
        referenciasCruzadas: [
          {
            id: 'ref-1',
            cita: 'Juan 10:11-15',
            razon: 'Jesús se identifica como el Buen Pastor que conoce a sus ovejas y da su vida por ellas.',
          },
          {
            id: 'ref-2',
            cita: 'Ezequiel 34:11-16',
            razon: 'Promesa profética de que Dios mismo buscará y vendará a su rebaño disperso.',
          },
        ],
      },
      {
        id: 'blk-2',
        titulo: 'Compañía en el valle y mesa en presencia de adversarios',
        rangoVersiculos: 'Salmo 23:4-6',
        duracionMin: 15,
        explicacion:
          'En el versículo 4 el tono íntimo aparece justo en el valle oscuro: la fuente de valentía es "tú estarás conmigo". La vara defendía contra depredadores y el cayado orientaba a la oveja. Luego, los vv. 5-6 cambian de escenario a una tienda hospitalaria donde Dios sirve mesa de honor y su bondad y misericordia persiguen al creyente cada día.',
        preguntas: [
          {
            id: 'q-3',
            pregunta:
              '¿Qué cambio notas entre los versículos 1-3 y el versículo 4 en la manera en que David se refiere a Dios?',
            notaLider:
              'Pasa de hablar de Él ("Jehová es...", "me hará...") a hablarle directamente ("tú estarás conmigo"). La prueba profundiza la oración.',
          },
          {
            id: 'q-4',
            pregunta:
              'En el v. 6, la palabra "seguirán" tiene el sentido de perseguir activamente. ¿Cómo cambia tu perspectiva saber que el bien y la misericordia de Dios van detrás de ti?',
            notaLider:
              'Anime a compartir situaciones donde alguien teme el futuro; la promesa cubre cada día ("todos los días de mi vida").',
          },
        ],
        referenciasCruzadas: [
          {
            id: 'ref-3',
            cita: 'Isaías 43:2',
            razon: 'Promesa de compañía al cruzar aguas profundas y fuego, no inmunidad ante ellos.',
          },
        ],
      },
    ],
    aplicacionPractica: [
      'Identifica un "valle" actual en tu vida (laboral, familiar o emocional) y nómbralo explícitamente en oración hoy.',
      'Elige un versículo de este salmo para memorizar y repetir antes de comenzar tu jornada durante los próximos 7 días.',
      'Contacta esta semana a alguien de la comunidad que esté pasando por dificultad y ofrécele compañía concreta.',
    ],
    guiaOracion:
      'Oren en parejas o tríos dando gracias por una provisión reciente de Dios y pidiendo confianza serena frente a una incertidumbre específica de esta semana.',
    notasPersonales: '',
    creadoEn: '2026-11-20T09:00:00.000Z',
    actualizadoEn: '2026-11-20T09:00:00.000Z',
  },
  {
    id: 'sample-filipenses-2',
    titulo: 'La mente de Cristo en la vida comunitaria',
    pasajePrincipal: 'Filipenses 2:1-11',
    traduccion: 'NVI',
    metodo: 'inductivo',
    publico: 'general',
    duracionTotalMin: 60,
    versiculoClave: {
      cita: 'Filipenses 2:5',
      texto: 'La actitud de ustedes debe ser como la de Cristo Jesús.',
    },
    ideaCentral:
      'La unidad genuina de la iglesia florece cuando cada creyente adopta la humildad voluntaria de Cristo, quien descendió para servir y fue exaltado por el Padre.',
    objetivos: [
      'Observar las bases espirituales de la unidad cristiana descritas en los vv. 1-2.',
      'Comprender el movimiento descendente y ascendente del himno cristológico (vv. 6-11).',
      'Evaluar una relación cercana donde necesitemos reemplazar orgullo por servicio humilde.',
    ],
    rompehielos: {
      pregunta:
        '¿Qué rasgo admiras más en una persona que tiene autoridad o influencia pero elige servir a los demás sin buscar reconocimiento?',
      duracionMin: 8,
    },
    contextoHistorico:
      'Pablo escribe desde prisión a la iglesia de Filipos, una colonia romana orgullosa de su estatus ciudadano y jerarquías de honor. Aunque los filipenses eran generosos con el apóstol, existían tensiones internas alimentadas por rivalidad y vanagloria (Fil. 2:3; 4:2). Pablo cita probablemente un himno cristiano temprano (vv. 6-11) para mostrar que el camino de Jesús invierte la lógica romana de prestigio.',
    palabrasClave: [
      {
        id: 'kw-kenosis',
        termino: 'Se despojó a sí mismo',
        idiomaOriginal: 'Griego',
        transliteracion: 'Ekenōsen (ἐκένωσεν)',
        significado: 'Se vació a sí mismo, renunció voluntariamente a sus privilegios y gloria visible.',
        relevancia:
          'Cristo no dejó de ser Dios; asumió la condición de siervo y la vulnerabilidad humana por amor redentor.',
      },
      {
        id: 'kw-tapeinophrosyne',
        termino: 'Humildad',
        idiomaOriginal: 'Griego',
        transliteracion: 'Tapeinophrosynē (ταπεινοφροσύνη)',
        significado: 'Disposición mental humilde que valora con sobriedad el bien del otro.',
        relevancia:
          'En la cultura grecorromana era vista como debilidad; el evangelio la transforma en fortaleza moral comunitaria.',
      },
    ],
    bloques: [
      {
        id: 'blk-fil-1',
        titulo: 'Observación: El llamado a un mismo sentir',
        rangoVersiculos: 'Filipenses 2:1-4',
        duracionMin: 20,
        explicacion:
          'Pablo encadena cuatro motivaciones ("si tienen algún aliento en Cristo...") que ya son realidad para el creyente, para luego pedir que completen su alegría mediante la armonía. Contrapone el egoísmo y la vanidad frente a considerar los intereses ajenos.',
        preguntas: [
          {
            id: 'q-fil-1',
            pregunta:
              '¿Qué cuatro realidades en el versículo 1 fundamentan el llamado a la unidad en el versículo 2?',
            notaLider:
              'Consuelo en Cristo, estímulo de su amor, comunión del Espíritu, afecto y compasión. Primero va la gracia recibida, luego el deber.',
          },
          {
            id: 'q-fil-2',
            pregunta:
              '¿Qué diferencia práctica existe entre "no hacer nada por egoísmo" y descuidar el propio bienestar? ¿Cómo equilibra el v. 4 ambos aspectos?',
            notaLider:
              'El texto dice "no mirando cada uno por lo suyo propio *solamente*, sino cada cual también por lo de los otros". No anula el cuidado propio, sino el egocentrismo.',
          },
        ],
        referenciasCruzadas: [
          {
            id: 'ref-fil-1',
            cita: 'Juan 13:3-15',
            razon: 'Jesús lava los pies de sus discípulos como ejemplo visible de autoridad puesta al servicio.',
          },
        ],
      },
      {
        id: 'blk-fil-2',
        titulo: 'Interpretación: El descenso y la exaltación de Cristo',
        rangoVersiculos: 'Filipenses 2:5-11',
        duracionMin: 22,
        explicacion:
          'El pasaje traza una curva en "V": desde la forma de Dios, pasando por la condición de siervo y la muerte de cruz (el punto más bajo para un ciudadano romano), hasta la exaltación suprema donde toda rodilla reconoce que Jesús es el Señor (Kyrios).',
        preguntas: [
          {
            id: 'q-fil-3',
            pregunta:
              'Observa los pasos del descenso de Cristo en los vv. 6-8. ¿Qué te sorprende más de esa progresión?',
            notaLider:
              'Destaque que nadie le arrebató su posición; fue una entrega voluntaria ("se despojó", "se humilló", "se hizo obediente").',
          },
          {
            id: 'q-fil-4',
            pregunta:
              '¿Por qué la resurrección y exaltación de Jesús (vv. 9-11) nos dan libertad para servir sin miedo a ser pisoteados?',
            notaLider:
              'Porque la vindicación final pertenece a Dios Padre, no a nuestra autopromoción.',
          },
        ],
        referenciasCruzadas: [
          {
            id: 'ref-fil-2',
            cita: 'Isaías 45:23',
            razon: 'Pablo aplica a Jesús una promesa exclusiva de YHWH en el Antiguo Testamento.',
          },
        ],
      },
    ],
    aplicacionPractica: [
      'Identifica una conversación o decisión esta semana donde puedas ceder preferencia por el bien de otra persona.',
      'Realiza un acto discreto de servicio en tu hogar o iglesia sin mencionarlo después.',
      'Antes de responder en un desacuerdo, haz una pausa y ora pidiendo la actitud de Filipenses 2:3-4.',
    ],
    guiaOracion:
      'Confesemos en silencio áreas donde buscamos reconocimiento propio y agradezcamos juntos a Jesús por su entrega hasta la cruz.',
    notasPersonales: '',
    creadoEn: '2026-11-22T15:30:00.000Z',
    actualizadoEn: '2026-11-22T15:30:00.000Z',
  },
];
