import { fEntero, fSigno } from '../lib/format.js';

const MAX_ESTRELLAS = 125000;
const MAX_RELEASES = 60;

/** Riel izquierdo: selector de escenario + simulador de decisiones (los umbrales son parámetros, nunca se guardan). */
export default function Riel({ escenarios, escenario, setEscenario, simulacion, setSimulacion, resumen, contexto }) {
  const orig = contexto?.umbrales.originales;
  const efec = contexto?.umbrales.efectivos;
  const sim = resumen;

  const cambiar = (clave, valor, original) => {
    const n = Number.isFinite(valor) ? Math.max(0, valor) : 0;
    setSimulacion({ ...simulacion, [clave]: n === original ? null : n });
  };

  return (
    <aside className="riel" aria-label="Escenario y simulador">
      <section>
        <h2>Escenario analizado</h2>
        <p className="ayuda">Variantes independientes de los datos: no son períodos y no se suman.</p>
        <div className="escenarios" role="radiogroup" aria-label="Escenario">
          {escenarios.map((e) => (
            <label key={e.escenario} className={e.escenario === escenario ? 'activo' : ''}>
              <input type="radio" name="escenario" checked={e.escenario === escenario} onChange={() => setEscenario(e.escenario)} />
              <span>{e.orden}. {e.nombre}
                <small>{e.cambio_aplicado ?? 'Fuentes originales'}</small>
              </span>
            </label>
          ))}
        </div>
      </section>

      <section>
        <h2>Simulador de decisiones</h2>
        <p className="ayuda">Cambie los umbrales de la regla y vea qué ocurre. No modifica la base de datos.</p>
        {orig && (
          <>
            <div className="umbral">
              <div className="umbral-fila"><label htmlFor="sim-e">Mínimo de estrellas</label><output htmlFor="sim-e">{fEntero(efec.estrellas)}</output></div>
              <input id="sim-e" type="range" min="0" max={MAX_ESTRELLAS} step="500" value={Math.min(efec.estrellas, MAX_ESTRELLAS)}
                onChange={(e) => cambiar('estrellas', Number(e.target.value), orig.estrellas)} />
              <input className="num" type="number" min="0" max="1000000" step="100" aria-label="Mínimo de estrellas (valor exacto)" value={efec.estrellas}
                onChange={(e) => cambiar('estrellas', e.target.valueAsNumber, orig.estrellas)} />
              <span className="original">Original: {fEntero(orig.estrellas)}</span>
            </div>
            <div className="umbral">
              <div className="umbral-fila"><label htmlFor="sim-r">Mínimo de releases en 12 meses</label><output htmlFor="sim-r">{fEntero(efec.releases)}</output></div>
              <input id="sim-r" type="range" min="0" max={MAX_RELEASES} step="1" value={Math.min(efec.releases, MAX_RELEASES)}
                onChange={(e) => cambiar('releases', Number(e.target.value), orig.releases)} />
              <input className="num" type="number" min="0" max="1000" step="1" aria-label="Mínimo de releases (valor exacto)" value={efec.releases}
                onChange={(e) => cambiar('releases', e.target.valueAsNumber, orig.releases)} />
              <span className="original">Original: {fEntero(orig.releases)}</span>
            </div>
          </>
        )}
        <button className="boton" style={{ marginTop: 10, width: '100%' }} onClick={() => setSimulacion({ estrellas: null, releases: null })}
          disabled={simulacion.estrellas === null && simulacion.releases === null}>
          Restablecer valores originales
        </button>
      </section>

      {sim && (
        <section className="resultado-sim" aria-live="polite">
          <span className={`sim-estado${sim.modificada ? ' activa' : ''}`}>
            {sim.modificada ? 'Simulación activa en todo el escenario' : 'Mostrando la regla original'}
          </span>
          <div className="sim-cifras">
            <div><div className="n">{fEntero(sim.originales)}</div><div className="t">selección original</div></div>
            <div className="flecha" aria-hidden="true">→</div>
            <div><div className="n">{fEntero(sim.simulados)}</div><div className="t">selección simulada</div></div>
          </div>
          {sim.modificada && (
            <ul className="lista-cambios">
              <li><strong>Diferencia:</strong> {fSigno(sim.simulados - sim.originales)} repositorios</li>
              {sim.ingresan.length > 0 && (<li style={{ display: 'block' }}><h3>Pasan a cumplir ({sim.ingresan.length})</h3>
                <ul className="lista-cambios">{sim.ingresan.map((c) => <li key={c.clave_github}><span className="marca entra">+</span>{c.clave_github}<small> · puesto {c.orden_prioridad}</small></li>)}</ul></li>)}
              {sim.salen.length > 0 && (<li style={{ display: 'block' }}><h3>Dejan de cumplir ({sim.salen.length})</h3>
                <ul className="lista-cambios">{sim.salen.map((c) => <li key={c.clave_github}><span className="marca sale">−</span>{c.clave_github}<small> · era el {c.orden_original}</small></li>)}</ul></li>)}
              {sim.cambian_posicion.length > 0 && (<li style={{ display: 'block' }}><h3>Cambian de posición ({sim.cambian_posicion.length})</h3>
                <ul className="lista-cambios">{sim.cambian_posicion.map((c) => <li key={c.clave_github}><span className="marca mueve">↕</span>{c.clave_github}<small> · {c.orden_original} → {c.orden_prioridad}</small></li>)}</ul></li>)}
              {sim.ingresan.length + sim.salen.length + sim.cambian_posicion.length === 0 && <li>Ninguna entidad cambia con estos umbrales.</li>}
            </ul>
          )}
        </section>
      )}
    </aside>
  );
}
