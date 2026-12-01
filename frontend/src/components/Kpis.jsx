import { fDec1, fEntero, fPct, fSigno } from '../lib/format.js';

export default function Kpis({ kpis, simulada, enBase }) {
  const delta = kpis.variacion_vs_base;
  const claseDelta = delta > 0 ? 'sube' : delta < 0 ? 'baja' : '';
  const items = [
    {
      id: 'universo', etiqueta: 'Repositorios en el universo', valor: fEntero(kpis.universo),
      nota: 'del escenario y filtros activos',
      ayuda: 'Fórmula: COUNT(repositorios). Unidad: repositorios.',
    },
    {
      id: 'evaluables', etiqueta: 'Evaluables con PyPI', valor: fEntero(kpis.evaluables),
      nota: kpis.universo ? `${fPct((100 * kpis.evaluables) / kpis.universo)} del universo` : '—',
      ayuda: "Fórmula: COUNT(estado_union = 'verificado'). Solo estos tienen datos de mantenimiento.",
    },
    {
      id: 'seleccionados', etiqueta: 'Seleccionados', valor: fEntero(kpis.seleccionados), destacado: true,
      nota: simulada ? `regla original: ${fEntero(kpis.seleccionados_originales)}` : 'cumplen ambas condiciones',
      ayuda: 'Fórmula: COUNT(estrellas ≥ umbral y releases_12m ≥ umbral) sobre evaluables.',
    },
    {
      id: 'cumplimiento', etiqueta: 'Cumplimiento', valor: kpis.cumplimiento_pct === null ? '—' : fDec1(kpis.cumplimiento_pct),
      unidad: kpis.cumplimiento_pct === null ? '' : '%', nota: 'seleccionados / evaluables',
      ayuda: 'Fórmula: seleccionados ÷ evaluables × 100. Mayor = más oferta que cumple.',
    },
    {
      id: 'mediana', etiqueta: 'Releases en 12 m (mediana)', valor: kpis.mediana_releases_sel === null ? '—' : fDec1(kpis.mediana_releases_sel),
      nota: 'entre los seleccionados',
      ayuda: 'Fórmula: mediana de releases_12m de los seleccionados. Mide cadencia de mantenimiento.',
    },
    {
      id: 'variacion', etiqueta: 'Variación vs. base', valor: fSigno(delta),
      unidad: kpis.variacion_vs_base_pct === null ? '' : `(${fSigno(Math.round(kpis.variacion_vs_base_pct))} %)`,
      nota: enBase ? 'el escenario activo es la referencia' : `base: ${fEntero(kpis.seleccionados_base)} seleccionados`,
      clase: claseDelta,
      ayuda: 'Fórmula: seleccionados(escenario activo) − seleccionados(base), con los mismos umbrales y filtros.',
    },
  ];
  return (
    <section className="kpis" aria-label="Indicadores clave">
      {items.map((k) => (
        <div key={k.id} className={`kpi${k.destacado ? ' destacado' : ''}`} title={k.ayuda}>
          <span className="etiqueta">{k.etiqueta}</span>
          <span className="valor">{k.valor}{k.unidad && <small>{k.unidad}</small>}</span>
          <span className={`nota ${k.clase ?? ''}`}>{k.nota}</span>
        </div>
      ))}
    </section>
  );
}
