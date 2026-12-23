import { ArrowRight } from 'lucide-react';

interface MethodGuideProps {
  onStartWithMethod: () => void;
}

export function MethodGuide({ onStartWithMethod }: MethodGuideProps) {
  return (
    <div className="mx-auto max-w-[1040px] px-6 py-10 lg:py-14">
      <div className="border-b border-stone-200 pb-8">
        <p className="text-sm font-medium text-blue-900">Guía práctica para líderes</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
          Cómo preparar y guiar un estudio bíblico provechoso
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-stone-600">
          El método inductivo (OIA) evita saltar directamente a opiniones personales sin escuchar primero
          lo que el texto bíblico realmente dice en su contexto.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
        <article className="rounded-2xl border border-stone-200 bg-white p-7">
          <p className="font-mono text-xs font-medium text-blue-900 tabular-nums">01. OBSERVACIÓN</p>
          <h2 className="mt-2 font-serif text-xl font-semibold text-zinc-900">
            ¿Qué dice el texto?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            Lee el pasaje en voz alta dos veces. Invita al grupo a notar palabras repetidas, conectores
            lógicos (por tanto, pero, para que), contrastes y acciones de Dios versus acciones humanas.
          </p>
          <div className="mt-5 border-t border-stone-200 pt-4">
            <p className="text-xs font-semibold text-zinc-900">Preguntas útiles:</p>
            <ul className="mt-2 space-y-1.5 text-sm text-stone-600">
              <li>¿Qué palabras o ideas se repiten en estos versículos?</li>
              <li>¿Qué contraste establece el autor aquí?</li>
            </ul>
          </div>
        </article>

        <article className="rounded-2xl border border-stone-200 bg-white p-7">
          <p className="font-mono text-xs font-medium text-blue-900 tabular-nums">02. INTERPRETACIÓN</p>
          <h2 className="mt-2 font-serif text-xl font-semibold text-zinc-900">
            ¿Qué significó originalmente?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            Antes de preguntar qué significa para nosotros, pregunta qué comunicó a los oyentes
            originales. Usa referencias cruzadas y el contexto del libro completo para evitar lecturas aisladas.
          </p>
          <div className="mt-5 border-t border-stone-200 pt-4">
            <p className="text-xs font-semibold text-zinc-900">Preguntas útiles:</p>
            <ul className="mt-2 space-y-1.5 text-sm text-stone-600">
              <li>¿Por qué necesitaba escuchar esto la audiencia original?</li>
              <li>¿Cómo ilumina este pasaje la obra de Cristo?</li>
            </ul>
          </div>
        </article>

        <article className="rounded-2xl border border-stone-200 bg-white p-7">
          <p className="font-mono text-xs font-medium text-blue-900 tabular-nums">03. APLICACIÓN</p>
          <h2 className="mt-2 font-serif text-xl font-semibold text-zinc-900">
            ¿Cómo respondemos hoy?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            Transforma la verdad central en pasos concretos, medibles y llenos de gracia: una actitud
            que confesar, una promesa que creer o un acto de servicio esta semana.
          </p>
          <div className="mt-5 border-t border-stone-200 pt-4">
            <p className="text-xs font-semibold text-zinc-900">Preguntas útiles:</p>
            <ul className="mt-2 space-y-1.5 text-sm text-stone-600">
              <li>¿Qué paso concreto darás esta semana a la luz de este texto?</li>
              <li>¿Cómo cambia esto nuestra manera de orar hoy?</li>
            </ul>
          </div>
        </article>
      </div>

      <div className="mt-10 rounded-2xl border border-stone-200 bg-white p-7 sm:p-9">
        <h2 className="font-serif text-2xl font-semibold text-zinc-900">
          Cuatro hábitos para facilitar un buen grupo pequeño
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">1. Regresa siempre al versículo</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Cuando una opinión se aleje del pasaje, pregunta con amabilidad: "¿En qué parte del texto ves esa idea?"
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">2. Tolera unos segundos de silencio</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Después de hacer una pregunta profunda, cuenta mentalmente hasta cinco antes de reformularla. Las mejores respuestas toman tiempo.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">3. Cuida los tiempos del encuentro</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Usa los minutos sugeridos por bloque para no apresurar la aplicación y la oración final, que son el corazón pastoral de la reunión.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">4. Comparte el modo participante</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              Imprime o envía el estudio sin las notas del líder para que cada persona descubra la verdad directamente en la Escritura.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-stone-200 pt-6">
          <button
            type="button"
            onClick={onStartWithMethod}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Crear un estudio ahora</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
