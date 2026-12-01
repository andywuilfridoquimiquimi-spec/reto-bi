import { fEntero } from '../lib/format.js';
import { hallazgos } from '../lib/narrativa.js';

/** Hallazgos y acciones: se generan con los datos que muestra el panel (mismos filtros y escenario). */
export default function Hallazgos({ panel, onSeleccion }) {
  const items = hallazgos(panel);
  const { frontera, contexto } = panel;
  const { efectivos } = contexto.umbrales;
  return (
    <section className="panel" aria-labelledby="t-hall">
      <header>
        <h2 id="t-hall">Hallazgos y acciones recomendadas</h2>
        <span className="porque">Descriptivo: indica qué se observa, no por qué ocurre. Se recalcula con el escenario, filtros y umbrales activos.</span>
      </header>
      <div className="hallazgos">
        {items.map((h) => (<article key={h.titulo} className="hallazgo"><h3>{h.titulo}</h3><p>{h.texto}</p></article>))}
      </div>
      <div className="frontera">
        <div>
          <h3>Descartados más cercanos a entrar (fallan una sola condición)</h3>
          {frontera.casi_cumplen.length === 0 ? <p className="porque">Ninguno con los filtros activos.</p> : (
            <table><thead><tr><th>Repositorio</th><th>Falla en</th><th className="num">Le falta</th></tr></thead>
              <tbody>{frontera.casi_cumplen.map((c) => (
                <tr key={c.clave_github} tabIndex={0} onClick={() => onSeleccion(c.clave_github)} onKeyDown={(e) => e.key === 'Enter' && onSeleccion(c.clave_github)}>
                  <td>{c.clave_github}</td><td>{c.falla_en}</td>
                  <td className="num">{c.falla_en === 'releases' ? `${fEntero(c.faltan_releases)} releases` : `${fEntero(c.faltan_estrellas)} estrellas`}</td>
                </tr>))}</tbody></table>
          )}
        </div>
        <div>
          <h3>Seleccionados con poco margen sobre la regla</h3>
          {frontera.cumplen_por_poco.length === 0 ? <p className="porque">Ninguno con los filtros activos.</p> : (
            <table><thead><tr><th>Repositorio</th><th className="num">Estrellas</th><th className="num">Releases</th></tr></thead>
              <tbody>{frontera.cumplen_por_poco.map((c) => (
                <tr key={c.clave_github} tabIndex={0} onClick={() => onSeleccion(c.clave_github)} onKeyDown={(e) => e.key === 'Enter' && onSeleccion(c.clave_github)}>
                  <td>{c.clave_github}</td><td className="num">{fEntero(c.estrellas)}</td><td className="num">{fEntero(c.releases_12m)}</td>
                </tr>))}</tbody></table>
          )}
        </div>
      </div>
      <p className="limitaciones">
        <strong>Acción recomendada:</strong> el equipo del proyecto debería adoptar primero las librerías seleccionadas de mayor prioridad y revisar a mano los repositorios populares sin paquete verificable
        (la regla actual exige ≥ {fEntero(efectivos.estrellas)} estrellas y ≥ {fEntero(efectivos.releases)} releases/12 m).{' '}
        <strong>Limitaciones:</strong> las estrellas miden popularidad, no calidad; los releases miden cadencia, no estabilidad; los datos corresponden a una sola fecha de descarga.
      </p>
    </section>
  );
}
