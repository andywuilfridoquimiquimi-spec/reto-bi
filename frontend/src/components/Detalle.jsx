import { useEffect } from 'react';
import { ETIQUETA_ESTADO, ETIQUETA_RESULTADO, fDec2, fEntero } from '../lib/format.js';
import { ErrorPanel } from './Estados.jsx';

/** Cajón de detalle de un repositorio: evalúa la regla paso a paso y compara los tres escenarios. */
export default function Detalle({ clave, datos, cargando, error, onCerrar }) {
  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [onCerrar]);

  const d = datos;
  const paquete = d?.paquete_pypi;
  return (
    <>
      <div className="detalle-fondo" onClick={onCerrar} aria-hidden="true" />
      <aside className="detalle" role="dialog" aria-modal="true" aria-label={`Detalle de ${clave}`}>
        <button className="boton cierre" onClick={onCerrar} autoFocus>Cerrar (Esc)</button>
        <h2>{clave}</h2>
        {cargando && !d && <p>Consultando…</p>}
        {error && <ErrorPanel error={error} />}
        {d && (
          <>
            <span className={`insignia ${d.resultado}`} style={{ alignSelf: 'flex-start' }}>
              {ETIQUETA_RESULTADO[d.resultado]}{d.orden_prioridad ? ` · prioridad ${d.orden_prioridad}` : ''}
            </span>
            <div className="regla" aria-label="Evaluación de la regla">
              <div>
                <span className={d.cumple_estrellas ? 'ok' : 'mal'}>{d.cumple_estrellas ? '✓' : '✕'}</span>
                <span>Estrellas ≥ {fEntero(d.umbral_estrellas)}</span><b>{fEntero(d.estrellas)}</b>
              </div>
              <div>
                <span className={d.cumple_releases ? 'ok' : d.cumple_releases === null ? '' : 'mal'}>{d.cumple_releases ? '✓' : d.cumple_releases === null ? '–' : '✕'}</span>
                <span>Releases en 12 meses ≥ {fEntero(d.umbral_releases)}</span>
                <b>{d.releases_12m === null ? 'sin datos' : fEntero(d.releases_12m)}</b>
              </div>
            </div>
            {d.resultado === 'no_evaluado' && <p className="aviso">No se evalúa: {ETIQUETA_ESTADO[d.estado_union].toLowerCase()}. Sin historial de releases no se puede afirmar nada de su mantenimiento.</p>}
            <dl className="datos-rep">
              <dt>Estado de unión</dt><dd>{ETIQUETA_ESTADO[d.estado_union]}</dd>
              <dt>Paquete en PyPI</dt><dd>{paquete ? <a href={`https://pypi.org/project/${paquete}/`} target="_blank" rel="noreferrer">{paquete}</a> : '—'}</dd>
              <dt>Repositorio</dt><dd><a href={d.url_repo} target="_blank" rel="noreferrer">{d.url_repo}</a></dd>
              <dt>Releases totales</dt><dd>{fEntero(d.releases_total)}</dd>
              <dt>Días desde el último</dt><dd>{fEntero(d.dias_desde_ultimo)}</dd>
              <dt>Releases por mes</dt><dd>{fDec2(d.releases_por_mes)}</dd>
              <dt>Banda de estrellas</dt><dd>{d.banda_estrellas}</dd>
            </dl>
            <div>
              <h3 style={{ fontSize: '.95rem', marginBottom: 6 }}>En los tres escenarios (mismos umbrales)</h3>
              <div className="tabla-scroll">
                <table>
                  <thead><tr><th>Escenario</th><th className="num">Estrellas</th><th className="num">Releases</th><th>Resultado</th></tr></thead>
                  <tbody>
                    {d.por_escenario.map((e) => (
                      <tr key={e.escenario} style={{ cursor: 'default' }}>
                        <td className="rango">{e.nombre}</td><td className="num">{fEntero(e.estrellas)}</td><td className="num">{fEntero(e.releases_12m)}</td>
                        <td><span className={`insignia ${e.resultado}`}>{ETIQUETA_RESULTADO[e.resultado]}{e.orden_prioridad ? ` · ${e.orden_prioridad}` : ''}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
