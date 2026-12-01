import { ETIQUETA_ESTADO, ETIQUETA_RESULTADO, fDec2, fEntero } from '../lib/format.js';
import { ErrorPanel, SinResultados, Velo } from './Estados.jsx';

const COLUMNAS = [
  { id: 'prioridad', texto: 'Prioridad', num: true },
  { id: 'nombre', texto: 'Repositorio' },
  { id: 'resultado', texto: 'Resultado' },
  { id: 'estrellas', texto: 'Estrellas', num: true },
  { id: 'releases', texto: 'Releases 12 m', num: true },
  { id: 'dias', texto: 'Días desde último release', num: true },
];

export const TAMANO_PAGINA = 12;

/** Tabla de detalle con orden, paginación y selección de fila (drill-down al repositorio). */
export default function Tabla({ datos, cargando, error, orden, setOrden, pagina, setPagina, seleccion, onSeleccion, onRestablecer }) {
  const total = datos?.total ?? 0;
  const paginas = Math.max(1, Math.ceil(total / TAMANO_PAGINA));
  const alOrdenar = (id) => setOrden({ orden: id, direccion: orden.orden === id && orden.direccion === 'asc' ? 'desc' : 'asc' });
  const flecha = (id) => (orden.orden === id ? (orden.direccion === 'asc' ? '▲' : '▼') : '');

  return (
    <section className="panel" aria-labelledby="t-tabla">
      <header>
        <h2 id="t-tabla">Tabla de detalle y prioridades</h2>
        <span className="porque">Clic en una fila para ver por qué cumple o no la regla. Prioridad: más estrellas primero; desempate por más releases.</span>
      </header>
      {error && !datos && <ErrorPanel error={error} />}
      {datos && total === 0 && <SinResultados onRestablecer={onRestablecer} />}
      {datos && total > 0 && (
        <>
          <div className="tabla-scroll">
            <table>
              <caption className="solo-lectores">Repositorios evaluados con sus indicadores y clasificación</caption>
              <thead>
                <tr>
                  {COLUMNAS.map((c) => (
                    <th key={c.id} className={c.num ? 'num' : ''} aria-sort={orden.orden === c.id ? (orden.direccion === 'asc' ? 'ascending' : 'descending') : 'none'}>
                      <button onClick={() => alOrdenar(c.id)}>{c.texto} <span aria-hidden="true">{flecha(c.id)}</span></button>
                    </th>
                  ))}
                  <th>Estado de unión</th>
                  <th className="num">Releases por mes</th>
                </tr>
              </thead>
              <tbody>
                {datos.filas.map((f) => (
                  <tr key={f.clave_github} tabIndex={0} className={seleccion === f.clave_github ? 'fila-activa' : ''}
                    onClick={() => onSeleccion(f.clave_github)} onKeyDown={(e) => e.key === 'Enter' && onSeleccion(f.clave_github)}>
                    <td className="num">{f.orden_prioridad ?? '—'}</td>
                    <td>{f.clave_github}</td>
                    <td><span className={`insignia ${f.resultado}`}>{ETIQUETA_RESULTADO[f.resultado]}</span></td>
                    <td className="num">{fEntero(f.estrellas)}</td>
                    <td className="num">{fEntero(f.releases_12m)}</td>
                    <td className="num">{fEntero(f.dias_desde_ultimo)}</td>
                    <td>{ETIQUETA_ESTADO[f.estado_union]}</td>
                    <td className="num">{fDec2(f.releases_por_mes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="paginacion">
            <span>{fEntero(total)} repositorios · página {pagina + 1} de {paginas}</span>
            <span className="botones">
              <button className="boton" onClick={() => setPagina(pagina - 1)} disabled={pagina === 0}>Anterior</button>
              <button className="boton" onClick={() => setPagina(pagina + 1)} disabled={pagina + 1 >= paginas}>Siguiente</button>
            </span>
          </div>
        </>
      )}
      <Velo activo={cargando && !!datos} />
    </section>
  );
}
