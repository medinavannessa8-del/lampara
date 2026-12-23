import { useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Loader2,
  Plus,
  Printer,
  Send,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { AUDIENCE_LABELS, METHOD_LABELS } from '../data/sampleStudies';
import type {
  AssistActionType,
  AssistStudyResult,
  BibleStudy,
  BibleTranslation,
  CrossReference,
  StudyAudience,
  StudyBlock,
  StudyMethod,
  StudyQuestion,
  WordStudy,
} from '../types/study';
import { formatStudyAsText } from '../utils/exportStudy';
import { apiUrl } from '../utils/api';

interface StudyEditorProps {
  study: BibleStudy;
  onChange: (updated: BibleStudy) => void;
  onDuplicate: () => void;
  onPrint: () => void;
  onCreateNew: () => void;
}

type EditorMode = 'leader' | 'participant';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function StudyEditor({
  study,
  onChange,
  onDuplicate,
  onPrint,
  onCreateNew,
}: StudyEditorProps) {
  const [mode, setMode] = useState<EditorMode>('leader');
  const [copiedState, setCopiedState] = useState<'idle' | 'copied'>('idle');

  // Contextual Assistant state
  const [assistPrompt, setAssistPrompt] = useState('');
  const [assistLoading, setAssistLoading] = useState(false);
  const [assistError, setAssistError] = useState<string | null>(null);
  const [assistResult, setAssistResult] = useState<AssistStudyResult | null>(null);
  const [targetBlockId, setTargetBlockId] = useState<string>(study.bloques[0]?.id ?? '');

  const activeTargetBlockId =
    study.bloques.some((b) => b.id === targetBlockId)
      ? targetBlockId
      : study.bloques[0]?.id ?? '';

  const updateStudy = (patch: Partial<BibleStudy>) => {
    onChange({
      ...study,
      ...patch,
      actualizadoEn: new Date().toISOString(),
    });
  };

  const handleCopyText = async () => {
    const formatted = formatStudyAsText(study, mode === 'leader');
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedState('copied');
      setTimeout(() => setCopiedState('idle'), 2200);
    } catch {
      setCopiedState('idle');
    }
  };

  // Block helpers
  const updateBlock = (blockId: string, patch: Partial<StudyBlock>) => {
    updateStudy({
      bloques: study.bloques.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
    });
  };

  const addBlock = () => {
    const newBlock: StudyBlock = {
      id: makeId('blk'),
      titulo: 'Nuevo bloque de análisis',
      rangoVersiculos: study.pasajePrincipal,
      duracionMin: 15,
      explicacion: '',
      preguntas: [
        {
          id: makeId('q'),
          pregunta: '¿Qué enseña este fragmento sobre el carácter de Dios o nuestra respuesta?',
          notaLider: '',
        },
      ],
      referenciasCruzadas: [],
    };
    updateStudy({ bloques: [...study.bloques, newBlock] });
  };

  const removeBlock = (blockId: string) => {
    updateStudy({ bloques: study.bloques.filter((b) => b.id !== blockId) });
  };

  const addQuestion = (blockId: string, pregunta = '', notaLider = '') => {
    const block = study.bloques.find((b) => b.id === blockId);
    if (!block) return;
    const nextQ: StudyQuestion = {
      id: makeId('q'),
      pregunta: pregunta || 'Nueva pregunta de diálogo...',
      notaLider,
    };
    updateBlock(blockId, { preguntas: [...block.preguntas, nextQ] });
  };

  const updateQuestion = (
    blockId: string,
    questionId: string,
    patch: Partial<StudyQuestion>
  ) => {
    const block = study.bloques.find((b) => b.id === blockId);
    if (!block) return;
    updateBlock(blockId, {
      preguntas: block.preguntas.map((q) => (q.id === questionId ? { ...q, ...patch } : q)),
    });
  };

  const removeQuestion = (blockId: string, questionId: string) => {
    const block = study.bloques.find((b) => b.id === blockId);
    if (!block) return;
    updateBlock(blockId, {
      preguntas: block.preguntas.filter((q) => q.id !== questionId),
    });
  };

  const addReference = (blockId: string, cita = '', razon = '') => {
    const block = study.bloques.find((b) => b.id === blockId);
    if (!block) return;
    const nextRef: CrossReference = {
      id: makeId('ref'),
      cita: cita || 'Cita bíblica',
      razon: razon || 'Conexión con el pasaje',
    };
    updateBlock(blockId, {
      referenciasCruzadas: [...block.referenciasCruzadas, nextRef],
    });
  };

  const updateReference = (
    blockId: string,
    refId: string,
    patch: Partial<CrossReference>
  ) => {
    const block = study.bloques.find((b) => b.id === blockId);
    if (!block) return;
    updateBlock(blockId, {
      referenciasCruzadas: block.referenciasCruzadas.map((r) =>
        r.id === refId ? { ...r, ...patch } : r
      ),
    });
  };

  const removeReference = (blockId: string, refId: string) => {
    const block = study.bloques.find((b) => b.id === blockId);
    if (!block) return;
    updateBlock(blockId, {
      referenciasCruzadas: block.referenciasCruzadas.filter((r) => r.id !== refId),
    });
  };

  const addWordStudy = (word?: Omit<WordStudy, 'id'>) => {
    const nextWord: WordStudy = {
      id: makeId('kw'),
      termino: word?.termino ?? 'Término bíblico',
      idiomaOriginal: word?.idiomaOriginal ?? 'Griego',
      transliteracion: word?.transliteracion ?? '',
      significado: word?.significado ?? '',
      relevancia: word?.relevancia ?? '',
    };
    updateStudy({ palabrasClave: [...study.palabrasClave, nextWord] });
  };

  const updateWordStudy = (wordId: string, patch: Partial<WordStudy>) => {
    updateStudy({
      palabrasClave: study.palabrasClave.map((w) => (w.id === wordId ? { ...w, ...patch } : w)),
    });
  };

  const removeWordStudy = (wordId: string) => {
    updateStudy({
      palabrasClave: study.palabrasClave.filter((w) => w.id !== wordId),
    });
  };

  // Assistant call
  const runAssist = async (accion: AssistActionType, customText?: string) => {
    if (assistLoading) return;
    setAssistLoading(true);
    setAssistError(null);
    try {
      const response = await fetch(apiUrl('/api/studies/assist'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pasajePrincipal: study.pasajePrincipal,
          titulo: study.titulo,
          ideaCentral: study.ideaCentral,
          publico: study.publico,
          traduccion: study.traduccion,
          accion,
          instruccionUsuario: customText ?? assistPrompt,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'No se pudo consultar al asistente.');
      }
      setAssistResult(data as AssistStudyResult);
      if (accion === 'consulta_libre') {
        setAssistPrompt('');
      }
    } catch (err) {
      setAssistError(err instanceof Error ? err.message : 'Error de conexión.');
    } finally {
      setAssistLoading(false);
    }
  };

  const handleAssistFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!assistPrompt.trim()) return;
    void runAssist('consulta_libre', assistPrompt.trim());
  };

  const isParticipant = mode === 'participant';

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-8">
      {/* Workspace Toolbar */}
      <div className="no-print mb-8 flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => setMode('leader')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'leader'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-stone-600 hover:text-zinc-900'
              }`}
            >
              Guía del líder
            </button>
            <button
              type="button"
              onClick={() => setMode('participant')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'participant'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-stone-600 hover:text-zinc-900'
              }`}
            >
              Hoja de participante
            </button>
          </div>

          <span className="text-xs text-stone-500">
            Guardado automático local
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 hover:text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedState === 'copied' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>Copiado en texto</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copiar texto</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onDuplicate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 hover:text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Duplicar</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 hover:text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Imprimir / PDF</span>
          </button>

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-zinc-900 transition-colors hover:bg-stone-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Nuevo</span>
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className={`grid grid-cols-1 gap-8 ${isParticipant ? '' : 'lg:grid-cols-12'}`}>
        {/* Manuscript Column */}
        <main
          className={`print-clean-container rounded-2xl border border-stone-200 bg-white p-7 sm:p-11 ${
            isParticipant ? 'mx-auto w-full max-w-[860px]' : 'lg:col-span-8'
          }`}
        >
          {/* Study Header */}
          <header className="border-b border-stone-200 pb-7">
            {isParticipant ? (
              <>
                <p className="text-xs font-medium text-stone-500">
                  <span>{study.pasajePrincipal}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{study.traduccion}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{METHOD_LABELS[study.metodo].label}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{study.duracionTotalMin} min</span>
                </p>
                <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                  {study.titulo}
                </h1>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600">
                  <input
                    type="text"
                    aria-label="Pasaje principal"
                    value={study.pasajePrincipal}
                    onChange={(e) => updateStudy({ pasajePrincipal: e.target.value })}
                    className="w-44 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 font-medium text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                  />
                  <select
                    aria-label="Traducción"
                    value={study.traduccion}
                    onChange={(e) =>
                      updateStudy({ traduccion: e.target.value as BibleTranslation })
                    }
                    className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                  >
                    <option value="RVR1960">RVR1960</option>
                    <option value="NVI">NVI</option>
                    <option value="LBLA">LBLA</option>
                    <option value="NTV">NTV</option>
                  </select>
                  <select
                    aria-label="Método"
                    value={study.metodo}
                    onChange={(e) => updateStudy({ metodo: e.target.value as StudyMethod })}
                    className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                  >
                    {(Object.keys(METHOD_LABELS) as StudyMethod[]).map((k) => (
                      <option key={k} value={k}>
                        {METHOD_LABELS[k].label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Público"
                    value={study.publico}
                    onChange={(e) => updateStudy({ publico: e.target.value as StudyAudience })}
                    className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                  >
                    {(Object.keys(AUDIENCE_LABELS) as StudyAudience[]).map((k) => (
                      <option key={k} value={k}>
                        {AUDIENCE_LABELS[k]}
                      </option>
                    ))}
                  </select>
                  <div className="inline-flex items-center gap-1">
                    <input
                      type="number"
                      min={10}
                      max={180}
                      aria-label="Duración en minutos"
                      value={study.duracionTotalMin}
                      onChange={(e) =>
                        updateStudy({ duracionTotalMin: Math.max(5, Number(e.target.value) || 45) })
                      }
                      className="w-16 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-zinc-900 tabular-nums focus:border-blue-900 focus:bg-white focus:outline-none"
                    />
                    <span>min</span>
                  </div>
                </div>

                <input
                  type="text"
                  aria-label="Título del estudio"
                  value={study.titulo}
                  onChange={(e) => updateStudy({ titulo: e.target.value })}
                  className="mt-4 w-full border-0 bg-transparent p-0 font-serif text-3xl font-semibold tracking-tight text-zinc-900 focus:outline-none sm:text-4xl"
                />
              </>
            )}

            {/* Key Verse */}
            <div className="mt-6 rounded-xl border border-stone-200 bg-stone-50/80 p-5">
              <p className="text-xs font-semibold text-blue-900">Versículo clave</p>
              {isParticipant ? (
                <>
                  <p className="mt-2 font-serif text-lg italic leading-relaxed text-zinc-900">
                    “{study.versiculoClave.texto}”
                  </p>
                  <p className="mt-2 text-xs font-medium text-stone-600">
                    {study.versiculoClave.cita} · {study.traduccion}
                  </p>
                </>
              ) : (
                <div className="mt-2 space-y-2">
                  <textarea
                    rows={2}
                    aria-label="Texto del versículo clave"
                    value={study.versiculoClave.texto}
                    onChange={(e) =>
                      updateStudy({
                        versiculoClave: { ...study.versiculoClave, texto: e.target.value },
                      })
                    }
                    className="w-full resize-y rounded-lg border border-stone-200 bg-white px-3 py-2 font-serif text-base italic leading-relaxed text-zinc-900 focus:border-blue-900 focus:outline-none"
                  />
                  <input
                    type="text"
                    aria-label="Cita del versículo clave"
                    value={study.versiculoClave.cita}
                    onChange={(e) =>
                      updateStudy({
                        versiculoClave: { ...study.versiculoClave, cita: e.target.value },
                      })
                    }
                    className="w-48 rounded-lg border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-700 focus:border-blue-900 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </header>

          {/* Idea Central & Objectives */}
          <section className="mt-8 space-y-6 border-b border-stone-200 pb-8 print-break-inside-avoid">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">Idea central del pasaje</h2>
              {isParticipant ? (
                <p className="mt-2 text-base leading-relaxed text-stone-700">
                  {study.ideaCentral}
                </p>
              ) : (
                <textarea
                  rows={2}
                  aria-label="Idea central"
                  value={study.ideaCentral}
                  onChange={(e) => updateStudy({ ideaCentral: e.target.value })}
                  className="mt-2 w-full resize-y rounded-xl border border-stone-200 bg-stone-50/40 px-3.5 py-2.5 text-sm leading-relaxed text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                />
              )}
            </div>

            {(!isParticipant || study.objetivos.length > 0) && (
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-900">Objetivos</h2>
                  {!isParticipant && (
                    <button
                      type="button"
                      onClick={() =>
                        updateStudy({ objetivos: [...study.objetivos, 'Nuevo objetivo...'] })
                      }
                      className="no-print text-xs font-medium text-blue-900 hover:underline cursor-pointer"
                    >
                      + Añadir objetivo
                    </button>
                  )}
                </div>

                {isParticipant ? (
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-stone-700">
                    {study.objetivos.map((obj, idx) => (
                      <li key={idx}>{obj}</li>
                    ))}
                  </ul>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {study.objetivos.map((obj, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="font-mono text-xs text-stone-400 tabular-nums">
                          {idx + 1}.
                        </span>
                        <input
                          type="text"
                          value={obj}
                          onChange={(e) => {
                            const next = [...study.objetivos];
                            next[idx] = e.target.value;
                            updateStudy({ objetivos: next });
                          }}
                          className="flex-1 rounded-lg border border-stone-200 bg-stone-50/40 px-3 py-1.5 text-sm text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          aria-label="Eliminar objetivo"
                          onClick={() =>
                            updateStudy({
                              objetivos: study.objetivos.filter((_, i) => i !== idx),
                            })
                          }
                          className="no-print rounded p-1.5 text-stone-400 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Icebreaker */}
          {(study.rompehielos.pregunta.trim() || !isParticipant) && (
            <section className="mt-8 border-b border-stone-200 pb-8 print-break-inside-avoid">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-zinc-900">
                  Rompehielos inicial
                </h2>
                <span className="text-xs font-medium text-stone-500 tabular-nums">
                  {study.rompehielos.duracionMin} min
                </span>
              </div>

              {isParticipant ? (
                <p className="mt-3 text-base leading-relaxed text-stone-700">
                  {study.rompehielos.pregunta}
                </p>
              ) : (
                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start">
                  <textarea
                    rows={2}
                    aria-label="Pregunta rompehielos"
                    value={study.rompehielos.pregunta}
                    onChange={(e) =>
                      updateStudy({
                        rompehielos: { ...study.rompehielos, pregunta: e.target.value },
                      })
                    }
                    className="flex-1 resize-y rounded-xl border border-stone-200 bg-stone-50/40 px-3.5 py-2.5 text-sm leading-relaxed text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                  />
                  <div className="flex items-center gap-1.5 text-xs text-stone-600">
                    <input
                      type="number"
                      min={1}
                      max={30}
                      aria-label="Minutos rompehielos"
                      value={study.rompehielos.duracionMin}
                      onChange={(e) =>
                        updateStudy({
                          rompehielos: {
                            ...study.rompehielos,
                            duracionMin: Number(e.target.value) || 5,
                          },
                        })
                      }
                      className="w-14 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1.5 text-zinc-900 tabular-nums focus:border-blue-900 focus:outline-none"
                    />
                    <span>min</span>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Historical Context */}
          {(study.contextoHistorico.trim() || !isParticipant) && (
            <section className="mt-8 border-b border-stone-200 pb-8 print-break-inside-avoid">
              <h2 className="font-serif text-xl font-semibold text-zinc-900">
                Contexto histórico y literario
              </h2>
              {isParticipant ? (
                <p className="mt-3 text-sm leading-relaxed text-stone-700 whitespace-pre-line">
                  {study.contextoHistorico}
                </p>
              ) : (
                <textarea
                  rows={4}
                  aria-label="Contexto histórico y literario"
                  value={study.contextoHistorico}
                  onChange={(e) => updateStudy({ contextoHistorico: e.target.value })}
                  className="mt-3 w-full resize-y rounded-xl border border-stone-200 bg-stone-50/40 px-3.5 py-2.5 text-sm leading-relaxed text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                />
              )}
            </section>
          )}

          {/* Original Words */}
          {(study.palabrasClave.length > 0 || !isParticipant) && (
            <section className="mt-8 border-b border-stone-200 pb-8">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-zinc-900">
                  Palabras clave del texto original
                </h2>
                {!isParticipant && (
                  <button
                    type="button"
                    onClick={() => addWordStudy()}
                    className="no-print text-xs font-medium text-blue-900 hover:underline cursor-pointer"
                  >
                    + Añadir palabra
                  </button>
                )}
              </div>

              {study.palabrasClave.length === 0 ? (
                <p className="mt-3 text-sm text-stone-500">
                  No hay palabras clave añadidas. Puedes agregar una manualmente o usar el asistente lateral.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {study.palabrasClave.map((kw) => (
                    <div
                      key={kw.id}
                      className="rounded-xl border border-stone-200 bg-stone-50/60 p-4 print-break-inside-avoid"
                    >
                      {isParticipant ? (
                        <>
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-semibold text-zinc-900">{kw.termino}</h3>
                            <span className="font-mono text-xs text-stone-500">
                              {kw.idiomaOriginal} · {kw.transliteracion}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-stone-700">{kw.significado}</p>
                          <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                            {kw.relevancia}
                          </p>
                        </>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={kw.termino}
                              onChange={(e) => updateWordStudy(kw.id, { termino: e.target.value })}
                              placeholder="Término en español"
                              className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-sm font-semibold text-zinc-900 focus:border-blue-900 focus:outline-none"
                            />
                            <button
                              type="button"
                              aria-label="Eliminar palabra clave"
                              onClick={() => removeWordStudy(kw.id)}
                              className="no-print rounded p-1 text-stone-400 hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <div className="flex gap-2">
                            <select
                              value={kw.idiomaOriginal}
                              onChange={(e) =>
                                updateWordStudy(kw.id, {
                                  idiomaOriginal: e.target.value as WordStudy['idiomaOriginal'],
                                })
                              }
                              className="rounded-lg border border-stone-200 bg-white px-2 py-1 text-xs text-stone-700 focus:border-blue-900 focus:outline-none"
                            >
                              <option value="Hebreo">Hebreo</option>
                              <option value="Griego">Griego</option>
                              <option value="Arameo">Arameo</option>
                            </select>
                            <input
                              type="text"
                              value={kw.transliteracion}
                              onChange={(e) =>
                                updateWordStudy(kw.id, { transliteracion: e.target.value })
                              }
                              placeholder="Transliteración"
                              className="flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 font-mono text-xs text-stone-700 focus:border-blue-900 focus:outline-none"
                            />
                          </div>
                          <input
                            type="text"
                            value={kw.significado}
                            onChange={(e) => updateWordStudy(kw.id, { significado: e.target.value })}
                            placeholder="Significado léxico"
                            className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs text-zinc-900 focus:border-blue-900 focus:outline-none"
                          />
                          <textarea
                            rows={2}
                            value={kw.relevancia}
                            onChange={(e) => updateWordStudy(kw.id, { relevancia: e.target.value })}
                            placeholder="Relevancia en el pasaje"
                            className="w-full resize-y rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs leading-relaxed text-stone-700 focus:border-blue-900 focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Study Blocks */}
          <section className="mt-8 space-y-10 border-b border-stone-200 pb-9">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-zinc-900">
                Desarrollo del pasaje
              </h2>
              {!isParticipant && (
                <button
                  type="button"
                  onClick={addBlock}
                  className="no-print inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-stone-50 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Añadir bloque</span>
                </button>
              )}
            </div>

            {study.bloques.map((block, bIdx) => (
              <div
                key={block.id}
                className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 pb-4">
                  <div className="flex-1 min-w-[220px]">
                    <p className="font-mono text-xs font-medium text-blue-900 tabular-nums">
                      0{bIdx + 1}. BLOQUE DE ESTUDIO
                    </p>
                    {isParticipant ? (
                      <>
                        <h3 className="mt-1 font-serif text-xl font-semibold text-zinc-900">
                          {block.titulo}
                        </h3>
                        <p className="mt-1 text-xs text-stone-500 tabular-nums">
                          {block.rangoVersiculos} · {block.duracionMin} min
                        </p>
                      </>
                    ) : (
                      <div className="mt-2 space-y-2">
                        <input
                          type="text"
                          value={block.titulo}
                          onChange={(e) => updateBlock(block.id, { titulo: e.target.value })}
                          className="w-full rounded-lg border border-stone-200 bg-stone-50/50 px-3 py-1.5 font-serif text-lg font-semibold text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <input
                            type="text"
                            value={block.rangoVersiculos}
                            onChange={(e) =>
                              updateBlock(block.id, { rangoVersiculos: e.target.value })
                            }
                            placeholder="Versículos"
                            className="w-40 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-stone-700 focus:border-blue-900 focus:bg-white focus:outline-none"
                          />
                          <div className="flex items-center gap-1 text-stone-600">
                            <input
                              type="number"
                              min={5}
                              max={90}
                              value={block.duracionMin}
                              onChange={(e) =>
                                updateBlock(block.id, {
                                  duracionMin: Number(e.target.value) || 15,
                                })
                              }
                              className="w-14 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-zinc-900 tabular-nums focus:border-blue-900 focus:bg-white focus:outline-none"
                            />
                            <span>min</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {!isParticipant && study.bloques.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      aria-label="Eliminar bloque"
                      className="no-print rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Explanation */}
                <div className="mt-4">
                  {isParticipant ? (
                    block.explicacion.trim() && (
                      <p className="text-sm leading-relaxed text-stone-700 whitespace-pre-line">
                        {block.explicacion}
                      </p>
                    )
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-stone-600">
                        Síntesis expositiva
                      </label>
                      <textarea
                        rows={3}
                        value={block.explicacion}
                        onChange={(e) =>
                          updateBlock(block.id, { explicacion: e.target.value })
                        }
                        placeholder="Explica el sentido del texto en su contexto..."
                        className="mt-1.5 w-full resize-y rounded-xl border border-stone-200 bg-stone-50/40 px-3.5 py-2.5 text-sm leading-relaxed text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Questions */}
                <div className="mt-6">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Preguntas de diálogo
                    </h4>
                    {!isParticipant && (
                      <button
                        type="button"
                        onClick={() => addQuestion(block.id)}
                        className="no-print text-xs font-medium text-blue-900 hover:underline cursor-pointer"
                      >
                        + Añadir pregunta
                      </button>
                    )}
                  </div>

                  <div className="mt-3 space-y-5">
                    {block.preguntas.map((q, qIdx) => (
                      <div key={q.id} className="print-break-inside-avoid">
                        {isParticipant ? (
                          <div>
                            <p className="text-sm font-medium leading-relaxed text-zinc-900">
                              <span className="mr-2 font-mono text-xs text-blue-900 tabular-nums">
                                {qIdx + 1}.
                              </span>
                              {q.pregunta}
                            </p>
                            <div className="mt-2 space-y-3 pl-5">
                              <div className="h-6 border-b border-stone-200" />
                              <div className="h-6 border-b border-stone-200" />
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-stone-200 bg-stone-50/50 p-3.5">
                            <div className="flex items-start gap-2">
                              <span className="mt-2 font-mono text-xs font-medium text-blue-900 tabular-nums">
                                {qIdx + 1}.
                              </span>
                              <textarea
                                rows={2}
                                value={q.pregunta}
                                onChange={(e) =>
                                  updateQuestion(block.id, q.id, { pregunta: e.target.value })
                                }
                                className="flex-1 resize-y rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 focus:border-blue-900 focus:outline-none"
                              />
                              <button
                                type="button"
                                aria-label="Eliminar pregunta"
                                onClick={() => removeQuestion(block.id, q.id)}
                                className="no-print rounded p-1.5 text-stone-400 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                            <div className="mt-2.5 pl-5">
                              <label className="block text-[11px] font-semibold text-stone-500">
                                Nota guía para el líder
                              </label>
                              <textarea
                                rows={2}
                                value={q.notaLider}
                                onChange={(e) =>
                                  updateQuestion(block.id, q.id, { notaLider: e.target.value })
                                }
                                placeholder="Respuesta clave o pista pastoral para orientar la conversación..."
                                className="mt-1 w-full resize-y rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs leading-relaxed text-stone-700 focus:border-blue-900 focus:outline-none"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cross References */}
                {(block.referenciasCruzadas.length > 0 || !isParticipant) && (
                  <div className="mt-6 border-t border-stone-200 pt-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                        Referencias cruzadas
                      </h4>
                      {!isParticipant && (
                        <button
                          type="button"
                          onClick={() => addReference(block.id)}
                          className="no-print text-xs font-medium text-blue-900 hover:underline cursor-pointer"
                        >
                          + Añadir cita
                        </button>
                      )}
                    </div>

                    {block.referenciasCruzadas.length > 0 && (
                      <div className="mt-2.5 space-y-2">
                        {block.referenciasCruzadas.map((ref) =>
                          isParticipant ? (
                            <p key={ref.id} className="text-xs leading-relaxed text-stone-600">
                              <span className="font-semibold text-zinc-900">{ref.cita}:</span>{' '}
                              {ref.razon}
                            </p>
                          ) : (
                            <div key={ref.id} className="flex items-center gap-2">
                              <input
                                type="text"
                                value={ref.cita}
                                onChange={(e) =>
                                  updateReference(block.id, ref.id, { cita: e.target.value })
                                }
                                className="w-36 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                              />
                              <input
                                type="text"
                                value={ref.razon}
                                onChange={(e) =>
                                  updateReference(block.id, ref.id, { razon: e.target.value })
                                }
                                className="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs text-stone-700 focus:border-blue-900 focus:bg-white focus:outline-none"
                              />
                              <button
                                type="button"
                                aria-label="Eliminar referencia"
                                onClick={() => removeReference(block.id, ref.id)}
                                className="no-print rounded p-1 text-stone-400 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </section>

          {/* Practical Application & Prayer */}
          <section className="mt-8 space-y-6 print-break-inside-avoid">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold text-zinc-900">
                  Aplicación práctica para la semana
                </h2>
                {!isParticipant && (
                  <button
                    type="button"
                    onClick={() =>
                      updateStudy({
                        aplicacionPractica: [
                          ...study.aplicacionPractica,
                          'Nuevo paso práctico...',
                        ],
                      })
                    }
                    className="no-print text-xs font-medium text-blue-900 hover:underline cursor-pointer"
                  >
                    + Añadir paso
                  </button>
                )}
              </div>

              {isParticipant ? (
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-stone-700">
                  {study.aplicacionPractica.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              ) : (
                <div className="mt-3 space-y-2">
                  {study.aplicacionPractica.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="font-mono text-xs text-stone-400 tabular-nums">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const next = [...study.aplicacionPractica];
                          next[idx] = e.target.value;
                          updateStudy({ aplicacionPractica: next });
                        }}
                        className="flex-1 rounded-lg border border-stone-200 bg-stone-50/40 px-3 py-2 text-sm text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Eliminar aplicación"
                        onClick={() =>
                          updateStudy({
                            aplicacionPractica: study.aplicacionPractica.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="no-print rounded p-1.5 text-stone-400 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-zinc-900">
                Guía de oración final
              </h2>
              {isParticipant ? (
                <p className="mt-2.5 text-sm leading-relaxed text-stone-700">
                  {study.guiaOracion}
                </p>
              ) : (
                <textarea
                  rows={2}
                  aria-label="Guía de oración"
                  value={study.guiaOracion}
                  onChange={(e) => updateStudy({ guiaOracion: e.target.value })}
                  className="mt-2.5 w-full resize-y rounded-xl border border-stone-200 bg-stone-50/40 px-3.5 py-2.5 text-sm leading-relaxed text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                />
              )}
            </div>

            {!isParticipant && (
              <div className="no-print border-t border-stone-200 pt-6">
                <h2 className="text-sm font-semibold text-zinc-900">
                  Notas personales del maestro o líder
                </h2>
                <textarea
                  rows={3}
                  value={study.notasPersonales}
                  onChange={(e) => updateStudy({ notasPersonales: e.target.value })}
                  placeholder="Anota nombres de oración, ilustraciones propias o avisos del grupo..."
                  className="mt-2 w-full resize-y rounded-xl border border-stone-200 bg-stone-50/40 px-3.5 py-2.5 text-sm leading-relaxed text-zinc-900 focus:border-blue-900 focus:bg-white focus:outline-none"
                />
              </div>
            )}
          </section>
        </main>

        {/* Contextual Study Assistant Column */}
        {!isParticipant && (
          <aside className="no-print lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="font-serif text-xl font-semibold text-zinc-900">
                Asistente de profundización
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                Genera elementos adicionales sobre <strong className="text-zinc-900">{study.pasajePrincipal}</strong> e insértalos directamente en tu guía.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={assistLoading}
                  onClick={() => void runAssist('preguntas_extra')}
                  className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-left text-xs font-medium text-zinc-900 transition-colors hover:border-blue-900/40 hover:bg-blue-50/40 disabled:opacity-50 cursor-pointer"
                >
                  +2 preguntas de diálogo
                </button>
                <button
                  type="button"
                  disabled={assistLoading}
                  onClick={() => void runAssist('palabra_original')}
                  className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-left text-xs font-medium text-zinc-900 transition-colors hover:border-blue-900/40 hover:bg-blue-50/40 disabled:opacity-50 cursor-pointer"
                >
                  Léxico griego / hebreo
                </button>
                <button
                  type="button"
                  disabled={assistLoading}
                  onClick={() => void runAssist('referencias_cruzadas')}
                  className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-left text-xs font-medium text-zinc-900 transition-colors hover:border-blue-900/40 hover:bg-blue-50/40 disabled:opacity-50 cursor-pointer"
                >
                  Referencias cruzadas
                </button>
                <button
                  type="button"
                  disabled={assistLoading}
                  onClick={() => void runAssist('aplicacion_practica')}
                  className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-left text-xs font-medium text-zinc-900 transition-colors hover:border-blue-900/40 hover:bg-blue-50/40 disabled:opacity-50 cursor-pointer"
                >
                  Pasos de aplicación
                </button>
              </div>

              <form onSubmit={handleAssistFormSubmit} className="mt-4">
                <label htmlFor="assist-input" className="sr-only">
                  Consulta específica sobre el pasaje
                </label>
                <div className="flex gap-2">
                  <input
                    id="assist-input"
                    type="text"
                    value={assistPrompt}
                    onChange={(e) => setAssistPrompt(e.target.value)}
                    placeholder="Ej. Explica el v. 5 o adapta para jóvenes..."
                    className="flex-1 rounded-xl border border-stone-300 bg-stone-50/50 px-3 py-2 text-xs text-zinc-900 placeholder:text-stone-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={assistLoading || !assistPrompt.trim()}
                    aria-label="Consultar asistente"
                    className="inline-flex items-center justify-center rounded-xl bg-blue-900 px-3 py-2 text-white transition-colors hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
                  >
                    {assistLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </form>

              {assistError && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-700" aria-hidden="true" />
                  <span>{assistError}</span>
                </div>
              )}

              {assistLoading && (
                <div className="mt-5 flex items-center gap-2 text-xs text-stone-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-900" aria-hidden="true" />
                  <span>Consultando el pasaje...</span>
                </div>
              )}

              {assistResult && !assistLoading && (
                <div className="mt-5 space-y-4 border-t border-stone-200 pt-4">
                  {assistResult.resumen && (
                    <p className="text-xs leading-relaxed text-stone-700 whitespace-pre-line">
                      {assistResult.resumen}
                    </p>
                  )}

                  {(assistResult.preguntasNuevas.length > 0 ||
                    assistResult.referenciasNuevas.length > 0) &&
                    study.bloques.length > 0 && (
                      <div>
                        <label
                          htmlFor="target-block-select"
                          className="block text-[11px] font-semibold text-stone-500"
                        >
                          Insertar en bloque:
                        </label>
                        <select
                          id="target-block-select"
                          value={activeTargetBlockId}
                          onChange={(e) => setTargetBlockId(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs text-zinc-900 focus:border-blue-900 focus:outline-none"
                        >
                          {study.bloques.map((b, idx) => (
                            <option key={b.id} value={b.id}>
                              0{idx + 1}. {b.titulo}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                  {assistResult.preguntasNuevas.map((q, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-stone-200 bg-stone-50/70 p-3"
                    >
                      <p className="text-xs font-medium text-zinc-900">{q.pregunta}</p>
                      {q.notaLider && (
                        <p className="mt-1 text-[11px] text-stone-600">{q.notaLider}</p>
                      )}
                      {activeTargetBlockId && (
                        <button
                          type="button"
                          onClick={() => addQuestion(activeTargetBlockId, q.pregunta, q.notaLider)}
                          className="mt-2 text-xs font-semibold text-blue-900 hover:underline cursor-pointer"
                        >
                          + Insertar pregunta
                        </button>
                      )}
                    </div>
                  ))}

                  {assistResult.palabrasNuevas.map((w, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-stone-200 bg-stone-50/70 p-3"
                    >
                      <p className="text-xs font-semibold text-zinc-900">
                        {w.termino}{' '}
                        <span className="font-mono font-normal text-stone-500">
                          ({w.idiomaOriginal}: {w.transliteracion})
                        </span>
                      </p>
                      <p className="mt-1 text-[11px] text-stone-700">{w.significado}</p>
                      <button
                        type="button"
                        onClick={() => addWordStudy(w)}
                        className="mt-2 text-xs font-semibold text-blue-900 hover:underline cursor-pointer"
                      >
                        + Añadir al léxico
                      </button>
                    </div>
                  ))}

                  {assistResult.referenciasNuevas.map((r, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-stone-200 bg-stone-50/70 p-3"
                    >
                      <p className="text-xs font-semibold text-zinc-900">{r.cita}</p>
                      <p className="mt-1 text-[11px] text-stone-700">{r.razon}</p>
                      {activeTargetBlockId && (
                        <button
                          type="button"
                          onClick={() => addReference(activeTargetBlockId, r.cita, r.razon)}
                          className="mt-2 text-xs font-semibold text-blue-900 hover:underline cursor-pointer"
                        >
                          + Insertar referencia
                        </button>
                      )}
                    </div>
                  ))}

                  {assistResult.aplicacionesNuevas.map((ap, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-stone-200 bg-stone-50/70 p-3"
                    >
                      <p className="text-xs text-zinc-900">{ap}</p>
                      <button
                        type="button"
                        onClick={() =>
                          updateStudy({
                            aplicacionPractica: [...study.aplicacionPractica, ap],
                          })
                        }
                        className="mt-2 text-xs font-semibold text-blue-900 hover:underline cursor-pointer"
                      >
                        + Añadir a aplicación
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
