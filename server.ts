import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  const allowedOrigins = new Set([
    'https://localhost',
    'http://localhost',
    'capacitor://localhost',
  ]);
  if (origin && (allowedOrigins.has(origin) || origin.startsWith('http://localhost:'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Falta configurar GEMINI_API_KEY en el entorno del servidor (Settings > Secrets).'
    ) as Error & { status?: number };
    err.status = 403;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleGeminiError(error: unknown, res: express.Response) {
  const errObj = error as { status?: number; code?: number; message?: string };
  const rawMessage = errObj?.message || 'Error inesperado al conectar con Gemini.';
  const status =
    typeof errObj?.status === 'number'
      ? errObj.status
      : typeof errObj?.code === 'number'
        ? errObj.code
        : 500;

  if (
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED') ||
    status === 403
  ) {
    return res.status(403).json({
      error:
        'La clave de API de Gemini no es válida o no está configurada. Verifica GEMINI_API_KEY en Settings > Secrets.',
    });
  }

  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return res.status(429).json({
      error:
        'Se alcanzó temporalmente el límite de solicitudes de Gemini. Intenta nuevamente en unos segundos.',
    });
  }

  return res.status(status >= 400 && status < 600 ? status : 500).json({
    error: rawMessage,
  });
}

const METHOD_DESCRIPTIONS: Record<string, string> = {
  inductivo:
    'Método Inductivo (OIA): estructura los bloques progresivamente en Observación (qué dice el texto), Interpretación (qué significó y principios teológicos) y Aplicación.',
  expositivo:
    'Estudio Expositivo: sigue el hilo argumental verso por verso del pasaje, destacando la teología bíblica y coherencia del texto.',
  grupo_pequeno:
    'Grupo Pequeño / Célula: tono cercano y conversacional con preguntas abiertas que invitan a participar sin intimidar, cuidando los tiempos.',
  devocional:
    'Devocional Personal: ritmo pausado, meditación contemplativa, preguntas de autoexamen honesto y oración personal.',
  jovenes:
    'Estudio para Jóvenes: lenguaje claro y directo, conectando fielmente el texto bíblico con decisiones de identidad, vocación, relaciones y cultura actual.',
};

const AUDIENCE_DESCRIPTIONS: Record<string, string> = {
  general: 'Adultos y audiencia general de iglesia.',
  jovenes: 'Jóvenes universitarios y jóvenes adultos.',
  nuevos_creyentes:
    'Personas nuevas en la fe; evita jerga teológica innecesaria o explícala con claridad.',
  lideres:
    'Líderes, maestros y servidores con mayor recorrido bíblico; profundiza en estructura literaria y teología pastoral.',
};

app.post('/api/studies/generate', async (req, res) => {
  try {
    const {
      pasajeOTema,
      metodo = 'inductivo',
      publico = 'general',
      duracionMin = 45,
      traduccion = 'RVR1960',
      incluirPalabrasOriginales = true,
      incluirNotasLider = true,
    } = req.body ?? {};

    if (!pasajeOTema || typeof pasajeOTema !== 'string' || !pasajeOTema.trim()) {
      return res.status(400).json({
        error: 'Por favor escribe un pasaje bíblico o un tema para crear el estudio.',
      });
    }

    const ai = getGeminiClient();

    const prompt = `Crea un estudio bíblico completo, fiel al texto bíblico, pastoralmente sabio y práctico en español sobre: "${pasajeOTema.trim()}".

Parámetros del estudio:
- Método: ${METHOD_DESCRIPTIONS[metodo] || METHOD_DESCRIPTIONS.inductivo}
- Público objetivo: ${AUDIENCE_DESCRIPTIONS[publico] || AUDIENCE_DESCRIPTIONS.general}
- Duración total aproximada: ${Number(duracionMin) || 45} minutos (distribuye los minutos de forma coherente entre rompehielos y bloques).
- Traducción bíblica de referencia: ${traduccion}
- Palabras en idioma original (hebreo/griego/arameo): ${
      incluirPalabrasOriginales
        ? 'Incluye 2 o 3 palabras clave genuinas del pasaje en su idioma original con transliteración exacta y relevancia práctica.'
        : 'Devuelve un arreglo vacío en palabrasClave.'
    }
- Notas para el líder: ${
      incluirNotasLider
        ? 'Para cada pregunta incluye una nota breve y útil que oriente al líder con claves del texto.'
        : 'Deja notaLider como cadena vacía "" en cada pregunta.'
    }

Requisitos de calidad:
- Fidelidad exegética: no inventes versículos ni cites textos fuera de contexto; usa la traducción ${traduccion} para el versículo clave.
- Preguntas verdaderamente útiles para dialogar: evita preguntas obvias de sí/no; combina observación del texto con reflexión real.
- Genera entre 2 y 3 bloques bien estructurados, con 2 a 3 preguntas por bloque y 1 a 2 referencias cruzadas relevantes por bloque.
- Las aplicaciones prácticas deben ser 3 pasos concretos, realizables durante la semana.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'Eres un teólogo bíblico y educador cristiano experimentado en hispanoamérica. Redactas estudios bíblicos claros, equilibrados, fieles a la Escritura en su contexto histórico-gramatical y útiles para enseñar en comunidad.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titulo: { type: Type.STRING },
            pasajePrincipal: { type: Type.STRING },
            versiculoClave: {
              type: Type.OBJECT,
              properties: {
                cita: { type: Type.STRING },
                texto: { type: Type.STRING },
              },
              required: ['cita', 'texto'],
            },
            ideaCentral: { type: Type.STRING },
            objetivos: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            rompehielos: {
              type: Type.OBJECT,
              properties: {
                pregunta: { type: Type.STRING },
                duracionMin: { type: Type.INTEGER },
              },
              required: ['pregunta', 'duracionMin'],
            },
            contextoHistorico: { type: Type.STRING },
            palabrasClave: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  termino: { type: Type.STRING },
                  idiomaOriginal: { type: Type.STRING },
                  transliteracion: { type: Type.STRING },
                  significado: { type: Type.STRING },
                  relevancia: { type: Type.STRING },
                },
                required: [
                  'termino',
                  'idiomaOriginal',
                  'transliteracion',
                  'significado',
                  'relevancia',
                ],
              },
            },
            bloques: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  titulo: { type: Type.STRING },
                  rangoVersiculos: { type: Type.STRING },
                  duracionMin: { type: Type.INTEGER },
                  explicacion: { type: Type.STRING },
                  preguntas: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        pregunta: { type: Type.STRING },
                        notaLider: { type: Type.STRING },
                      },
                      required: ['pregunta', 'notaLider'],
                    },
                  },
                  referenciasCruzadas: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        cita: { type: Type.STRING },
                        razon: { type: Type.STRING },
                      },
                      required: ['cita', 'razon'],
                    },
                  },
                },
                required: [
                  'titulo',
                  'rangoVersiculos',
                  'duracionMin',
                  'explicacion',
                  'preguntas',
                  'referenciasCruzadas',
                ],
              },
            },
            aplicacionPractica: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            guiaOracion: { type: Type.STRING },
          },
          required: [
            'titulo',
            'pasajePrincipal',
            'versiculoClave',
            'ideaCentral',
            'objetivos',
            'rompehielos',
            'contextoHistorico',
            'palabrasClave',
            'bloques',
            'aplicacionPractica',
            'guiaOracion',
          ],
        },
      },
    });

    const jsonText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(jsonText);
    return res.json(parsed);
  } catch (error) {
    return handleGeminiError(error, res);
  }
});

app.post('/api/studies/assist', async (req, res) => {
  try {
    const {
      pasajePrincipal,
      titulo,
      ideaCentral,
      publico = 'general',
      traduccion = 'RVR1960',
      accion,
      instruccionUsuario = '',
    } = req.body ?? {};

    if (!pasajePrincipal || !accion) {
      return res.status(400).json({
        error: 'Faltan datos del estudio actual para generar la ayuda contextual.',
      });
    }

    const ai = getGeminiClient();

    const actionPrompts: Record<string, string> = {
      preguntas_extra:
        'Genera 2 preguntas adicionales de diálogo profundo y aplicación sobre este pasaje, con su respectiva nota breve para el líder. Devuelve vacíos los demás arreglos.',
      explicar_versiculo: `Responde en "resumen" con una explicación clara, exegética y pastoral sobre la consulta específica del usuario: "${instruccionUsuario || pasajePrincipal}". Si aporta valor, incluye 1 referencia cruzada.`,
      palabra_original:
        'Analiza 1 o 2 palabras clave importantes del idioma original (hebreo o griego) de este pasaje en "palabrasNuevas", explicando su relevancia en el texto.',
      referencias_cruzadas:
        'Sugiere 3 referencias cruzadas bíblicas (Antiguo y Nuevo Testamento) que iluminen este pasaje en "referenciasNuevas", con una explicación breve de por qué conectan.',
      aplicacion_practica:
        'Propón 2 acciones concretas y realistas para vivir este pasaje esta semana en "aplicacionesNuevas".',
      consulta_libre: `Responde de manera práctica y fiel al texto a la petición del líder: "${instruccionUsuario}". Llena "resumen" y, si corresponde, sugiere preguntas, palabras o referencias útiles para insertar en el estudio.`,
    };

    const prompt = `Contexto del estudio bíblico actual:
- Título: ${titulo || 'Sin título'}
- Pasaje: ${pasajePrincipal} (${traduccion})
- Idea central: ${ideaCentral || 'No especificada'}
- Público: ${AUDIENCE_DESCRIPTIONS[publico] || AUDIENCE_DESCRIPTIONS.general}

Tarea solicitada:
${actionPrompts[accion] || actionPrompts.consulta_libre}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'Eres un asistente exegético y pedagógico para líderes de estudio bíblico. Responde en español con claridad, precisión bíblica y brevedad útil.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            resumen: { type: Type.STRING },
            preguntasNuevas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  pregunta: { type: Type.STRING },
                  notaLider: { type: Type.STRING },
                },
                required: ['pregunta', 'notaLider'],
              },
            },
            palabrasNuevas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  termino: { type: Type.STRING },
                  idiomaOriginal: { type: Type.STRING },
                  transliteracion: { type: Type.STRING },
                  significado: { type: Type.STRING },
                  relevancia: { type: Type.STRING },
                },
                required: [
                  'termino',
                  'idiomaOriginal',
                  'transliteracion',
                  'significado',
                  'relevancia',
                ],
              },
            },
            referenciasNuevas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  cita: { type: Type.STRING },
                  razon: { type: Type.STRING },
                },
                required: ['cita', 'razon'],
              },
            },
            aplicacionesNuevas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            'resumen',
            'preguntasNuevas',
            'palabrasNuevas',
            'referenciasNuevas',
            'aplicacionesNuevas',
          ],
        },
      },
    });

    const jsonText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(jsonText);
    return res.json(parsed);
  } catch (error) {
    return handleGeminiError(error, res);
  }
});

async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lámpara server listening on http://localhost:${PORT}`);
  });
}

startServer();
