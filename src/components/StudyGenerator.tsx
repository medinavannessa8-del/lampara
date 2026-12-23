import { useState, type FormEvent } from 'react';
import { ArrowRight, BookOpen, FilePlus2, Loader2, AlertCircle } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import {
  AUDIENCE_LABELS,
  METHOD_LABELS,
  QUICK_PASSAGES,
} from '../data/sampleStudies';
import type {
  BibleStudy,
  BibleTranslation,
  GenerateStudyPayload,
  StudyAudience,
  StudyMethod,
} from '../types/study';

interface StudyGeneratorProps {
  onGenerate: (payload: GenerateStudyPayload) => Promise<void>;
  onCreateBlank: () => void;
  onOpenSample: (study: BibleStudy) => void;
  sampleStudies: BibleStudy[];
  isGenerating: boolean;
  errorMessage: string | null;
}

const STUDY_IMAGE_PATH = '/src/assets/images/scripture_study_desk_1795980465790.jpg';

export function StudyGenerator({
  onGenerate,
  onCreateBlank,
  onOpenSample,
  sampleStudies,
  isGenerating,
  errorMessage,
}: StudyGeneratorProps) {
  const [pasajeOTema, setPasajeOTema] = useState('');
  const [metodo, setMetodo] = useState<StudyMethod>('inductivo');
  const [publico, setPublico] = useState<StudyAudience>('general');
  const [duracionMin, setDuracionMin] = useState<number>(45);
  const [traduccion, setTraduccion] = useState<BibleTranslation>('RVR1960');
  const [incluirPalabrasOriginales, setIncluirPalabrasOriginales] = useState(true);
  const [incluirNotasLider, setIncluirNotasLider] = useState(true);
  const [imageError, setImageError] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pasajeOTema.trim() || isGenerating) return;
    await onGenerate({
      pasajeOTema: pasajeOTema.trim(),
      metodo,
      publico,
      duracionMin,
      traduccion,
      incluirPalabrasOriginales,
      incluirNotasLider,
    });
  };

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-10 lg:py-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
        <section className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-7 sm:p-10">
          <div>
            <p className="text-sm font-medium text-blue-900">
              Taller editorial de estudio bíblico
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl leading-[1.15]">
              Prepara estudios bíblicos fieles al texto y listos para enseñar
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-stone-600">
              Indica un pasaje o tema bíblico para generar una guía completa con contexto histórico,
              léxico original, preguntas de diálogo, referencias cruzadas e impresión para participantes.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div>
                <label
                  htmlFor="passage-input"
                  className="block text-sm font-semibold text-zinc-900"
                >
                  Pasaje bíblico o tema central
                </label>
                <input
                  id="passage-input"
                  type="text"
                  value={pasajeOTema}
                  onChange={(e) => setPasajeOTema(e.target.value)}
                  placeholder="Ej. Romanos 8:1-17, Salmo 23, o El perdón según Mateo 18"
                  className="mt-2 w-full rounded-xl border border-stone-300 bg-stone-50/50 px-4 py-3 text-base text-zinc-900 placeholder:text-stone-400 transition-colors focus:border-blue-900 focus:bg-white focus:outline-none"
                  required
                />

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-stone-500 mr-1">
                    Sugerencias:
                  </span>
                  {QUICK_PASSAGES.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setPasajeOTema(`${item.label} — ${item.topic}`)}
                      className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:border-blue-900/40 hover:bg-blue-50/40 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-zinc-900">
                  Enfoque del estudio
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {(Object.keys(METHOD_LABELS) as StudyMethod[]).map((methodKey) => {
                    const selected = metodo === methodKey;
                    return (
                      <button
                        key={methodKey}
                        type="button"
                        onClick={() => setMetodo(methodKey)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                          selected
                            ? 'border-blue-900 bg-blue-900 text-white'
                            : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
                        }`}
                      >
                        {METHOD_LABELS[methodKey].label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-stone-500">
                  {METHOD_LABELS[metodo].description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="audience-select"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Público
                  </label>
                  <select
                    id="audience-select"
                    value={publico}
                    onChange={(e) => setPublico(e.target.value as StudyAudience)}
                    className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-zinc-900 focus:border-blue-900 focus:outline-none"
                  >
                    {(Object.keys(AUDIENCE_LABELS) as StudyAudience[]).map((audKey) => (
                      <option key={audKey} value={audKey}>
                        {AUDIENCE_LABELS[audKey]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="duration-select"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Duración estimada
                  </label>
                  <select
                    id="duration-select"
                    value={duracionMin}
                    onChange={(e) => setDuracionMin(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-zinc-900 tabular-nums focus:border-blue-900 focus:outline-none"
                  >
                    <option value={20}>20 minutos</option>
                    <option value={45}>45 minutos</option>
                    <option value={60}>60 minutos</option>
                    <option value={90}>90 minutos</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="translation-select"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Traducción de referencia
                  </label>
                  <select
                    id="translation-select"
                    value={traduccion}
                    onChange={(e) => setTraduccion(e.target.value as BibleTranslation)}
                    className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-zinc-900 focus:border-blue-900 focus:outline-none"
                  >
                    <option value="RVR1960">Reina-Valera 1960</option>
                    <option value="NVI">Nueva Versión Internacional</option>
                    <option value="LBLA">La Biblia de las Américas</option>
                    <option value="NTV">Nueva Traducción Viviente</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-6">
                <label className="inline-flex items-center gap-2.5 text-sm text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={incluirPalabrasOriginales}
                    onChange={(e) => setIncluirPalabrasOriginales(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 accent-blue-900"
                  />
                  <span>Incluir léxico griego/hebreo</span>
                </label>

                <label className="inline-flex items-center gap-2.5 text-sm text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={incluirNotasLider}
                    onChange={(e) => setIncluirNotasLider(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 accent-blue-900"
                  />
                  <span>Incluir notas guía del líder</span>
                </label>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="submit"
                  disabled={isGenerating || !pasajeOTema.trim()}
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-blue-900 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Preparando estudio...</span>
                    </>
                  ) : (
                    <>
                      <span>Generar estudio bíblico</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onCreateBlank}
                  className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 hover:text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                  <span>Crear plantilla en blanco</span>
                </button>
              </div>
            </form>
          </div>
        </section>

        <aside className="lg:col-span-5 flex flex-col justify-between gap-6 rounded-2xl border border-stone-200 bg-white p-6 sm:p-7">
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
            {!imageError ? (
              <img
                src={STUDY_IMAGE_PATH}
                alt="Biblia abierta junto a una libreta de estudio y pluma fuente sobre una mesa de madera con luz natural"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-56 w-full object-cover sm:h-64 lg:h-60"
              />
            ) : (
              <div className="flex h-56 w-full flex-col items-center justify-center bg-stone-100 p-6 text-center sm:h-64 lg:h-60">
                <BookOpen className="h-8 w-8 text-blue-900" aria-hidden="true" />
                <p className="mt-3 font-serif text-lg font-medium text-zinc-900">
                  Lámpara · Estudio Bíblico
                </p>
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col justify-between">
            <div>
              <h2 className="font-serif text-xl font-semibold text-zinc-900">
                Estudios listos para abrir y editar
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                Explora un estudio de ejemplo en el editor, modifica preguntas o imprime la hoja
                para tu grupo pequeño.
              </p>

              <div className="mt-5 divide-y divide-stone-200 border-y border-stone-200">
                {sampleStudies.slice(0, 2).map((study) => (
                  <button
                    key={study.id}
                    type="button"
                    onClick={() => onOpenSample(study)}
                    className="group flex w-full items-start justify-between gap-4 py-4 text-left transition-colors hover:bg-stone-50/70 px-2 -mx-2 rounded-lg cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-stone-500">
                        <span>{study.pasajePrincipal}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{METHOD_LABELS[study.metodo].label}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{study.duracionTotalMin} min</span>
                      </p>
                      <p className="mt-1 font-serif text-base font-medium text-zinc-900 group-hover:text-blue-900 transition-colors">
                        {study.titulo}
                      </p>
                    </div>
                    <ArrowRight
                      className="mt-2 h-4 w-4 shrink-0 text-stone-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-blue-900"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-stone-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-stone-500">
                Guardado local automático para editar o imprimir incluso sin conexión.
              </p>
              <PWAInstallButton />
            </div>
          </div>
        </aside>
      </div>

      <section
        aria-label="Estructura de cada estudio"
        className="mt-10 grid grid-cols-1 gap-6 border-t border-stone-200 pt-8 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">01. Contexto e Idea Central</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            Marco histórico, destinatarios y una tesis clara para no perder el hilo del pasaje.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">02. Léxico Original</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            Términos clave en hebreo o griego explicados sin tecnicismos innecesarios.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">03. Diálogo y Notas del Líder</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            Preguntas abiertas editables con pistas breves para orientar conversaciones sanas.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">04. Hoja de Participante</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            Cambia a modo participante con un clic para imprimir líneas de respuesta limpias.
          </p>
        </div>
      </section>
    </div>
  );
}
