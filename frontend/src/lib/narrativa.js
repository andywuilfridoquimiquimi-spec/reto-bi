import { fEntero, fPct } from './format.js';

/** Frase de lectura rápida (prueba de los cinco segundos): situación, atención y siguiente paso. */
export function lecturaRapida({ contexto, kpis, puntos }) {
  const { efectivos, simulada } = contexto.umbrales;
  const regla = `≥ ${fEntero(efectivos.estrellas)} estrellas y ≥ ${fEntero(efectivos.releases)} releases en 12 meses`;
  const sinEvaluar = kpis.universo - kpis.evaluables;
  const lider = puntos.find((p) => p.resultado === 'seleccionado' && p.orden_prioridad === 1);
  const partes = [];
  if (kpis.evaluables === 0) {
    return 'No hay repositorios que cumplan los filtros activos. Restablezca los filtros para volver a la vista general.';
  }
  partes.push(
    `${simulada ? 'Con la regla simulada' : 'Con la regla original'} (${regla}), ${fEntero(kpis.seleccionados)} de ${fEntero(kpis.evaluables)} librerías evaluables quedan seleccionadas (${fPct(kpis.cumplimiento_pct)}).`,
  );
  if (lider) partes.push(`Prioridad 1: ${lider.clave_github}.`);
  if (sinEvaluar > 0) partes.push(`Atención: ${fEntero(sinEvaluar)} de ${fEntero(kpis.universo)} repositorios no pudieron evaluarse por falta de un paquete verificable en PyPI.`);
  return partes.join(' ');
}

/** Hallazgos dinámicos a partir de lo que muestra el panel (nunca atribuyen causalidad). */
export function hallazgos({ contexto, kpis, frontera, simulacion }) {
  const { efectivos } = contexto.umbrales;
  const lista = [];
  const sinEvaluar = kpis.universo - kpis.evaluables;
  if (kpis.universo > 0 && sinEvaluar > 0) {
    lista.push({
      titulo: 'La mayor parte del universo no se puede evaluar',
      texto: `${fEntero(sinEvaluar)} de ${fEntero(kpis.universo)} repositorios (${fPct((100 * sinEvaluar) / kpis.universo)}) no tienen un paquete verificable en PyPI: su mantenimiento es desconocido, no necesariamente malo.`,
    });
  }
  if (frontera.casi_cumplen.length > 0) {
    const c = frontera.casi_cumplen[0];
    const falta = c.falla_en === 'releases'
      ? `le faltan ${fEntero(c.faltan_releases)} releases (tiene ${fEntero(c.releases_12m)} de ${fEntero(efectivos.releases)})`
      : `le faltan ${fEntero(c.faltan_estrellas)} estrellas (tiene ${fEntero(c.estrellas)} de ${fEntero(efectivos.estrellas)})`;
    lista.push({
      titulo: 'Casos en la frontera de la regla',
      texto: `${c.clave_github} falla solo en ${c.falla_en}: ${falta}. Es el candidato descartado más cercano a entrar.`,
    });
  }
  if (frontera.cumplen_por_poco.length > 0) {
    const nombres = frontera.cumplen_por_poco.map((c) => c.clave_github).slice(0, 3).join(', ');
    lista.push({
      titulo: 'Selecciones frágiles',
      texto: `${nombres} cumplen la regla por un margen pequeño (≤ 1 release sobre el mínimo o ≤ 10 % sobre las estrellas): un cambio menor de umbral podría sacarlos.`,
    });
  }
  if (simulacion.modificada) {
    lista.push({
      titulo: 'Efecto de la simulación',
      texto: `Con los umbrales simulados la selección pasa de ${fEntero(simulacion.originales)} a ${fEntero(simulacion.simulados)}: ingresan ${fEntero(simulacion.ingresan.length)} y salen ${fEntero(simulacion.salen.length)}.`,
    });
  }
  return lista;
}
