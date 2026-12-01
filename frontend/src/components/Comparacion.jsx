import { useState } from 'react';
import { api } from '../lib/api.js';
import { useCarga } from '../lib/useCarga.js';
import { fEntero, fSigno } from '../lib/format.js';
import { GraficoPendiente } from './Graficos.jsx';
import { ErrorPanel, Velo } from './Estados.jsx';

const MOTIVO = { entra: ['entra', 'Entra a la lista'], sale: ['sale', 'Sale de la lista'], cambia_posicion: ['mueve', 'Cambia de posición'], dato_modificado_sin_efecto: ['mueve', 'Dato modificado sin efecto'] };

/** Comparación de escenarios: base vs. variante (entran / salen / cambian / valores que lo explican). */
export default function Comparacion({ escenarios, simulacion, version, onSeleccion }) {
  const variantes = escenarios.filter((e) => e.tipo !== 'base');
  const [variante, setVariante] = useState('cambia_decision');
  const { datos: c, cargando, error } = useCarga(
    (signal) => api.comparacion(variante, simulacion, signal),
    [variante, simulacion.estrellas, simulacion.releases, version],
  );
  const info = escenarios.find((e) => e.escenario === variante);
  const simulada = simulacion.estrellas !== null || simulacion.releases !== null;

  return (
    <section className="panel" aria-labelledby="t-comp">
      <header>
        <h2 id="t-comp">¿Qué cambia entre el escenario base y cada variante?</h2>
        <div className="pestanas" role="group" aria-label="Variante a comparar">
          {variantes.map((v) => (
            <button key={v.escenario} aria-pressed={variante === v.escenario} onClick={() => setVariante(v.escenario)}>
              {v.orden}. {v.tipo === 'altera' ? 'Cambio que altera' : 'Cambio que conserva'}
            </button>
          ))}
        </div>
      </header>
      <p className="porque">Gráfico de pendiente: compara posiciones de prioridad (1 = mejor) sin sumar escenarios. Cada variante parte de una copia limpia de las fuentes originales.</p>
      {info && <p className="aviso" style={{ marginTop: 8 }}><strong>Registro modificado:</strong> {info.registro_afectado} — {info.cambio_aplicado}{simulada ? ' · Se aplican los umbrales simulados a ambos escenarios.' : ''}</p>}
      {error && !c && <ErrorPanel error={error} />}
      {c && (
        <>
          <div className={`veredicto ${c.decision_conservada ? 'conserva' : 'altera'}`}>
            {c.decision_conservada
              ? 'La decisión se conserva: misma lista, mismo orden y mismos valores que el escenario base.'
              : 'La decisión cambia: la lista o el orden de prioridad no coinciden con el escenario base.'}
          </div>
          <div className="cifras-comp">
            <div className="cifra"><div className="n">{fEntero(c.seleccionados_base)} → {fEntero(c.seleccionados_variante)}</div><div className="t">seleccionados (base → variante)</div></div>
            <div className="cifra entra"><div className="n">{fEntero(c.entran)}</div><div className="t">entran</div></div>
            <div className="cifra sale"><div className="n">{fEntero(c.salen)}</div><div className="t">salen</div></div>
            <div className="cifra mueve"><div className="n">{fEntero(c.cambian_posicion)}</div><div className="t">cambian de posición</div></div>
            <div className="cifra"><div className="n">{fEntero(c.datos_modificados)}</div><div className="t">repositorios con valores distintos</div></div>
          </div>
          <div className="comp-cuerpo" style={{ position: 'relative' }}>
            <div>
              <GraficoPendiente comparacion={c} />
            </div>
            <div>
              {c.afectadas.length > 0 ? (
                <div className="tabla-scroll">
                  <table>
                    <caption className="solo-lectores">Entidades afectadas y valores que explican la diferencia</caption>
                    <thead><tr><th>Entidad</th><th>Efecto</th><th className="num">Estrellas (base → variante)</th><th className="num">Releases 12 m</th><th className="num">Posición</th></tr></thead>
                    <tbody>
                      {c.afectadas.map((a) => (
                        <tr key={a.entidad + a.motivo} tabIndex={0} onClick={() => onSeleccion(a.entidad)} onKeyDown={(e) => e.key === 'Enter' && onSeleccion(a.entidad)}>
                          <td>{a.entidad}</td>
                          <td><span className={`marca ${MOTIVO[a.motivo][0]}`}>{MOTIVO[a.motivo][1]}</span></td>
                          <td className="num">{fEntero(a.estrellas_base)} → {fEntero(a.estrellas_variante)}</td>
                          <td className="num">{fEntero(a.releases_base)} → {fEntero(a.releases_variante)}</td>
                          <td className="num">{a.posicion_base ?? '—'} → {a.posicion_variante ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <ul className="pruebas" aria-label="Verificación numérica de que la decisión se conserva">
                  <li><span className="ok">✓</span><span>Fichas crudas → repositorios únicos tras la limpieza</span><b>{fEntero(c.metricas.variante.fichas_crudas)} → {fEntero(c.metricas.variante.repos_unicos)}</b></li>
                  <li><span className="ok">✓</span><span>Duplicados detectados por el ETL</span><b>{fEntero(c.metricas.variante.duplicados_detectados)}</b></li>
                  <li><span className="ok">✓</span><span>Repositorios con valores distintos al base</span><b>{fEntero(c.datos_modificados)}</b></li>
                  <li><span className="ok">✓</span><span>Seleccionados base → variante</span><b>{fEntero(c.seleccionados_base)} → {fEntero(c.seleccionados_variante)} ({fSigno(c.seleccionados_variante - c.seleccionados_base)})</b></li>
                  <li><span className="ok">✓</span><span>Entidades que entran, salen o cambian de posición</span><b>{c.entran} · {c.salen} · {c.cambian_posicion}</b></li>
                </ul>
              )}
            </div>
            <Velo activo={cargando} />
          </div>
        </>
      )}
    </section>
  );
}
