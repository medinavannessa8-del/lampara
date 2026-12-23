import { useEffect, useState } from 'react';
import { Header, type AppView } from './components/Header';
import { MethodGuide } from './components/MethodGuide';
import { OfflineBanner } from './components/OfflineBanner';
import { PWAInstallButton } from './components/PWAInstallButton';
import { StudyEditor } from './components/StudyEditor';
import { StudyGenerator } from './components/StudyGenerator';
import { StudyLibrary } from './components/StudyLibrary';
import { SAMPLE_STUDIES } from './data/sampleStudies';
import type { BibleStudy, GenerateStudyPayload } from './types/study';
import { apiUrl } from './utils/api';

const STORAGE_KEY = 'lampara_bible_studies_v1';

function makeClientId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadInitialStudies(): BibleStudy[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_STUDIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as BibleStudy[];
    }
    return SAMPLE_STUDIES;
  } catch {
    return SAMPLE_STUDIES;
  }
}

export default function App() {
  const [studies, setStudies] = useState<BibleStudy[]>(loadInitialStudies);
  const [activeStudyId, setActiveStudyId] = useState<string | null>(
    () => loadInitialStudies()[0]?.id ?? null
  );
  const [activeView, setActiveView] = useState<AppView>('generator');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(studies));
    } catch {
      // Ignore storage quota errors
    }
  }, [studies]);

  const activeStudy = studies.find((s) => s.id === activeStudyId) ?? studies[0] ?? null;

  const handleGenerateStudy = async (payload: GenerateStudyPayload) => {
    setIsGenerating(true);
    setGenerationError(null);
    try {
      const response = await fetch(apiUrl('/api/studies/generate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'No fue posible generar el estudio en este momento.');
      }

      const now = new Date().toISOString();
      const createdStudy: BibleStudy = {
        id: makeClientId('study'),
        titulo: data.titulo || `Estudio sobre ${payload.pasajeOTema}`,
        pasajePrincipal: data.pasajePrincipal || payload.pasajeOTema,
        traduccion: payload.traduccion,
        metodo: payload.metodo,
        publico: payload.publico,
        duracionTotalMin: payload.duracionMin,
        versiculoClave: data.versiculoClave ?? { cita: '', texto: '' },
        ideaCentral: data.ideaCentral || '',
        objetivos: Array.isArray(data.objetivos) ? data.objetivos : [],
        rompehielos: data.rompehielos ?? { pregunta: '', duracionMin: 5 },
        contextoHistorico: data.contextoHistorico || '',
        palabrasClave: Array.isArray(data.palabrasClave)
          ? data.palabrasClave.map((kw: Record<string, string>) => ({
              id: makeClientId('kw'),
              termino: kw.termino || '',
              idiomaOriginal:
                kw.idiomaOriginal === 'Hebreo' ||
                kw.idiomaOriginal === 'Griego' ||
                kw.idiomaOriginal === 'Arameo'
                  ? kw.idiomaOriginal
                  : 'Griego',
              transliteracion: kw.transliteracion || '',
              significado: kw.significado || '',
              relevancia: kw.relevancia || '',
            }))
          : [],
        bloques: Array.isArray(data.bloques)
          ? data.bloques.map((blk: Record<string, unknown>) => ({
              id: makeClientId('blk'),
              titulo: String(blk.titulo || 'Bloque'),
              rangoVersiculos: String(blk.rangoVersiculos || ''),
              duracionMin: Number(blk.duracionMin) || 15,
              explicacion: String(blk.explicacion || ''),
              preguntas: Array.isArray(blk.preguntas)
                ? blk.preguntas.map((q: Record<string, string>) => ({
                    id: makeClientId('q'),
                    pregunta: q.pregunta || '',
                    notaLider: q.notaLider || '',
                  }))
                : [],
              referenciasCruzadas: Array.isArray(blk.referenciasCruzadas)
                ? blk.referenciasCruzadas.map((r: Record<string, string>) => ({
                    id: makeClientId('ref'),
                    cita: r.cita || '',
                    razon: r.razon || '',
                  }))
                : [],
            }))
          : [],
        aplicacionPractica: Array.isArray(data.aplicacionPractica)
          ? data.aplicacionPractica
          : [],
        guiaOracion: data.guiaOracion || '',
        notasPersonales: '',
        creadoEn: now,
        actualizadoEn: now,
      };

      setStudies((prev) => [createdStudy, ...prev]);
      setActiveStudyId(createdStudy.id);
      setActiveView('editor');
    } catch (err) {
      setGenerationError(
        err instanceof Error ? err.message : 'Ocurrió un error al generar el estudio.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreateBlankStudy = () => {
    const now = new Date().toISOString();
    const blank: BibleStudy = {
      id: makeClientId('study'),
      titulo: 'Nuevo estudio bíblico',
      pasajePrincipal: 'Juan 1:1-14',
      traduccion: 'RVR1960',
      metodo: 'inductivo',
      publico: 'general',
      duracionTotalMin: 45,
      versiculoClave: {
        cita: 'Juan 1:14',
        texto: 'Y aquel Verbo fue hecho carne, y habitó entre nosotros...',
      },
      ideaCentral: 'Resume en una oración el mensaje principal del pasaje.',
      objetivos: [
        'Observar la estructura y palabras repetidas del pasaje.',
        'Aplicar una verdad práctica en la vida diaria.',
      ],
      rompehielos: {
        pregunta: 'Pregunta inicial para romper el hielo y conectar con el tema...',
        duracionMin: 5,
      },
      contextoHistorico: 'Anota quién escribió el libro, a quién y en qué situación.',
      palabrasClave: [],
      bloques: [
        {
          id: makeClientId('blk'),
          titulo: 'Observación e interpretación del texto',
          rangoVersiculos: 'vv. 1-14',
          duracionMin: 25,
          explicacion: '',
          preguntas: [
            {
              id: makeClientId('q'),
              pregunta: '¿Qué detalles clave observas en los primeros versículos?',
              notaLider: '',
            },
          ],
          referenciasCruzadas: [],
        },
      ],
      aplicacionPractica: ['Define una acción concreta para esta semana.'],
      guiaOracion: 'Motivos de oración relacionados con el pasaje.',
      notasPersonales: '',
      creadoEn: now,
      actualizadoEn: now,
    };

    setStudies((prev) => [blank, ...prev]);
    setActiveStudyId(blank.id);
    setActiveView('editor');
  };

  const handleUpdateStudy = (updated: BibleStudy) => {
    setStudies((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleDuplicateStudy = (studyId: string) => {
    const source = studies.find((s) => s.id === studyId);
    if (!source) return;
    const now = new Date().toISOString();
    const copy: BibleStudy = {
      ...JSON.parse(JSON.stringify(source)),
      id: makeClientId('study'),
      titulo: `${source.titulo} (copia)`,
      creadoEn: now,
      actualizadoEn: now,
    };
    setStudies((prev) => [copy, ...prev]);
    setActiveStudyId(copy.id);
    setActiveView('editor');
  };

  const handleDeleteStudy = (studyId: string) => {
    setStudies((prev) => {
      const remaining = prev.filter((s) => s.id !== studyId);
      if (activeStudyId === studyId) {
        setActiveStudyId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
  };

  const handleOpenSample = (sample: BibleStudy) => {
    const exists = studies.some((s) => s.id === sample.id);
    if (!exists) {
      setStudies((prev) => [sample, ...prev]);
    }
    setActiveStudyId(sample.id);
    setActiveView('editor');
  };

  const handleNavigate = (view: AppView) => {
    if (view === 'editor' && !activeStudy) {
      setActiveView('generator');
      return;
    }
    setActiveView(view);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-zinc-900">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        hasActiveStudy={Boolean(activeStudy)}
        onPrint={handlePrint}
      />

      <div className="flex-1">
        {activeView === 'generator' && (
          <StudyGenerator
            onGenerate={handleGenerateStudy}
            onCreateBlank={handleCreateBlankStudy}
            onOpenSample={handleOpenSample}
            sampleStudies={SAMPLE_STUDIES}
            isGenerating={isGenerating}
            errorMessage={generationError}
          />
        )}

        {activeView === 'editor' && activeStudy && (
          <StudyEditor
            study={activeStudy}
            onChange={handleUpdateStudy}
            onDuplicate={() => handleDuplicateStudy(activeStudy.id)}
            onPrint={handlePrint}
            onCreateNew={() => setActiveView('generator')}
          />
        )}

        {activeView === 'library' && (
          <StudyLibrary
            studies={studies}
            activeStudyId={activeStudy?.id ?? null}
            onOpenStudy={(id) => {
              setActiveStudyId(id);
              setActiveView('editor');
            }}
            onDuplicateStudy={handleDuplicateStudy}
            onDeleteStudy={handleDeleteStudy}
            onCreateNew={() => setActiveView('generator')}
          />
        )}

        {activeView === 'method' && (
          <MethodGuide onStartWithMethod={() => setActiveView('generator')} />
        )}
      </div>

      <footer className="no-print border-t border-stone-200 bg-stone-50 py-6">
        <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-4 px-6 text-xs text-stone-500 sm:flex-row sm:items-center">
          <p>Lámpara · Taller de preparación de estudios bíblicos</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('method')}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Guía inductiva OIA
            </button>
            <button
              type="button"
              onClick={() => setActiveView('library')}
              className="hover:text-zinc-900 cursor-pointer"
            >
              Mis estudios
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </footer>

      <OfflineBanner />
    </div>
  );
}
