import { useMemo, useState } from 'react';
import { Copy, Plus, Search, Trash2, ArrowRight } from 'lucide-react';
import { AUDIENCE_LABELS, METHOD_LABELS } from '../data/sampleStudies';
import type { BibleStudy, StudyMethod } from '../types/study';

interface StudyLibraryProps {
  studies: BibleStudy[];
  activeStudyId: string | null;
  onOpenStudy: (studyId: string) => void;
  onDuplicateStudy: (studyId: string) => void;
  onDeleteStudy: (studyId: string) => void;
  onCreateNew: () => void;
}

export function StudyLibrary({
  studies,
  activeStudyId,
  onOpenStudy,
  onDuplicateStudy,
  onDeleteStudy,
  onCreateNew,
}: StudyLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState<'all' | StudyMethod>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredStudies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return studies.filter((study) => {
      const matchesMethod = methodFilter === 'all' || study.metodo === methodFilter;
      if (!matchesMethod) return false;
      if (!q) return true;
      return (
        study.titulo.toLowerCase().includes(q) ||
        study.pasajePrincipal.toLowerCase().includes(q) ||
        study.ideaCentral.toLowerCase().includes(q)
      );
    });
  }, [studies, searchQuery, methodFilter]);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] px-6 py-10 lg:py-14">
      <div className="flex flex-col gap-5 border-b border-stone-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-900">Archivo personal</p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-zinc-900">
            Mis estudios bíblicos
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            <span className="tabular-nums">{studies.length}</span>{' '}
            {studies.length === 1 ? 'estudio guardado' : 'estudios guardados'} en este dispositivo.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Nuevo estudio</span>
        </button>
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por título, cita bíblica o idea central..."
            className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-stone-400 focus:border-blue-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setMethodFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              methodFilter === 'all'
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-stone-600 hover:text-zinc-900'
            }`}
          >
            Todos
          </button>
          {(Object.keys(METHOD_LABELS) as StudyMethod[]).map((methodKey) => (
            <button
              key={methodKey}
              type="button"
              onClick={() => setMethodFilter(methodKey)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                methodFilter === methodKey
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-stone-600 hover:text-zinc-900'
              }`}
            >
              {METHOD_LABELS[methodKey].label}
            </button>
          ))}
        </div>
      </div>

      {filteredStudies.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-stone-200 bg-white p-12 text-center">
          <p className="font-serif text-xl font-medium text-zinc-900">
            No encontramos estudios con ese criterio
          </p>
          <p className="mt-2 text-sm text-stone-600">
            Prueba limpiar el filtro o crea un nuevo estudio bíblico desde el taller.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setMethodFilter('all');
            }}
            className="mt-5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-stone-50 cursor-pointer"
          >
            Mostrar todos los estudios
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredStudies.map((study) => {
            const isCurrent = study.id === activeStudyId;
            const isConfirmingDelete = confirmDeleteId === study.id;

            return (
              <article
                key={study.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-6 transition-colors ${
                  isCurrent ? 'border-blue-900/50' : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                    <span className="truncate">
                      {study.pasajePrincipal} · {study.traduccion}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {study.duracionTotalMin} min
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-zinc-900">
                    {study.titulo}
                  </h2>

                  <p className="mt-1.5 text-xs text-stone-500">
                    <span>{METHOD_LABELS[study.metodo].label}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{AUDIENCE_LABELS[study.publico]}</span>
                    {isCurrent && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="font-medium text-blue-900">Abierto ahora</span>
                      </>
                    )}
                  </p>

                  <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-stone-600">
                    {study.ideaCentral}
                  </p>
                </div>

                <div className="mt-6 border-t border-stone-200 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-stone-400">
                      {formatDate(study.actualizadoEn)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onDuplicateStudy(study.id)}
                        title="Duplicar estudio"
                        aria-label={`Duplicar ${study.titulo}`}
                        className="rounded-lg p-2 text-stone-500 transition-colors hover:bg-stone-100 hover:text-zinc-900 cursor-pointer"
                      >
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      </button>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteStudy(study.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-lg bg-red-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-800 cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg px-2 py-1 text-xs font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(study.id)}
                          title="Eliminar estudio"
                          aria-label={`Eliminar ${study.titulo}`}
                          className="rounded-lg p-2 text-stone-500 transition-colors hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenStudy(study.id)}
                        className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-stone-100 px-3 py-1.5 text-xs font-semibold text-zinc-900 transition-colors hover:bg-blue-900 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Abrir</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
