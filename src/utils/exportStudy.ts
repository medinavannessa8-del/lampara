import { AUDIENCE_LABELS, METHOD_LABELS } from '../data/sampleStudies';
import type { BibleStudy } from '../types/study';

export function formatStudyAsText(study: BibleStudy, includeLeaderNotes: boolean): string {
  const lines: string[] = [];

  lines.push(`# ${study.titulo}`);
  lines.push(
    `${study.pasajePrincipal} · ${study.traduccion} · ${METHOD_LABELS[study.metodo].label} · ${AUDIENCE_LABELS[study.publico]} · ${study.duracionTotalMin} min`
  );
  lines.push('');

  if (study.versiculoClave.texto.trim()) {
    lines.push(`> "${study.versiculoClave.texto.trim()}" — ${study.versiculoClave.cita}`);
    lines.push('');
  }

  lines.push('## Idea central');
  lines.push(study.ideaCentral);
  lines.push('');

  if (study.objetivos.length > 0) {
    lines.push('## Objetivos del estudio');
    study.objetivos.forEach((obj) => lines.push(`- ${obj}`));
    lines.push('');
  }

  if (study.rompehielos.pregunta.trim()) {
    lines.push(`## Rompehielos (${study.rompehielos.duracionMin} min)`);
    lines.push(study.rompehielos.pregunta);
    lines.push('');
  }

  if (study.contextoHistorico.trim()) {
    lines.push('## Contexto histórico y literario');
    lines.push(study.contextoHistorico);
    lines.push('');
  }

  if (study.palabrasClave.length > 0) {
    lines.push('## Palabras clave en el texto original');
    study.palabrasClave.forEach((kw) => {
      lines.push(`- **${kw.termino}** (${kw.idiomaOriginal}: *${kw.transliteracion}*): ${kw.significado} ${kw.relevancia}`);
    });
    lines.push('');
  }

  study.bloques.forEach((block, idx) => {
    lines.push(`## ${idx + 1}. ${block.titulo} (${block.rangoVersiculos} · ${block.duracionMin} min)`);
    if (block.explicacion.trim()) {
      lines.push(block.explicacion);
      lines.push('');
    }
    if (block.preguntas.length > 0) {
      lines.push('**Preguntas de diálogo:**');
      block.preguntas.forEach((q, qIdx) => {
        lines.push(`${qIdx + 1}. ${q.pregunta}`);
        if (includeLeaderNotes && q.notaLider.trim()) {
          lines.push(`   *Nota del líder:* ${q.notaLider}`);
        }
      });
      lines.push('');
    }
    if (block.referenciasCruzadas.length > 0) {
      lines.push('**Referencias cruzadas:**');
      block.referenciasCruzadas.forEach((ref) => {
        lines.push(`- ${ref.cita}: ${ref.razon}`);
      });
      lines.push('');
    }
  });

  if (study.aplicacionPractica.length > 0) {
    lines.push('## Aplicación práctica');
    study.aplicacionPractica.forEach((act, idx) => lines.push(`${idx + 1}. ${act}`));
    lines.push('');
  }

  if (study.guiaOracion.trim()) {
    lines.push('## Guía de oración');
    lines.push(study.guiaOracion);
    lines.push('');
  }

  if (includeLeaderNotes && study.notasPersonales.trim()) {
    lines.push('## Notas personales');
    lines.push(study.notasPersonales);
    lines.push('');
  }

  return lines.join('\n');
}
