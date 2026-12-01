import { ETIQUETA_ESTADO, ETIQUETA_RESULTADO } from '../lib/format.js';

const FILTROS_VACIOS = { estado: null, banda: null, resultado: null, q: '' };
export { FILTROS_VACIOS };

/**
 * Filtros (slice/dice) y migas de pan (drill-down / roll-up).
 * Jerarquía: Vista general › Estado de unión › Banda de estrellas › Resultado › Repositorio.
 */
export default function Controles({ filtros, setFiltros, bandas, seleccion, onCerrarDetalle, onRestablecer, hayFiltros }) {
  const cambiar = (campo) => (e) => setFiltros({ ...filtros, [campo]: e.target.value || null });
  const migas = [];
  if (filtros.estado) migas.push({ id: 'estado', texto: ETIQUETA_ESTADO[filtros.estado], limpiar: { estado: null, banda: null, resultado: null } });
  if (filtros.banda) migas.push({ id: 'banda', texto: `${filtros.banda} estrellas`, limpiar: { banda: null, resultado: null } });
  if (filtros.resultado) migas.push({ id: 'resultado', texto: ETIQUETA_RESULTADO[filtros.resultado], limpiar: { resultado: null } });
  if (filtros.q?.trim()) migas.push({ id: 'q', texto: `Texto: “${filtros.q.trim()}”`, limpiar: { q: '' } });

  return (
    <section className="controles" aria-label="Filtros">
      <div className="controles-fila">
        <label className="campo">Estado de unión con PyPI
          <select value={filtros.estado ?? ''} onChange={cambiar('estado')}>
            <option value="">Todos</option>
            {Object.entries(ETIQUETA_ESTADO).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <label className="campo">Banda de estrellas
          <select value={filtros.banda ?? ''} onChange={cambiar('banda')}>
            <option value="">Todas</option>
            {bandas.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
        <label className="campo">Resultado de la regla
          <select value={filtros.resultado ?? ''} onChange={cambiar('resultado')}>
            <option value="">Todos</option>
            {Object.entries(ETIQUETA_RESULTADO).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <label className="campo ancho">Buscar repositorio o paquete
          <input type="search" placeholder="p. ej. scrapy" value={filtros.q} onChange={(e) => setFiltros({ ...filtros, q: e.target.value })} />
        </label>
        <button className="boton" onClick={onRestablecer} disabled={!hayFiltros && !seleccion}>Restablecer filtros</button>
      </div>
      <nav className="migas" aria-label="Nivel de detalle">
        {hayFiltros || seleccion ? <button onClick={onRestablecer}>Vista general</button> : <span className="actual">Vista general</span>}
        {migas.map((m, i) => (
          <span key={m.id} style={{ display: 'contents' }}>
            <span className="sep">›</span>
            {i === migas.length - 1 && !seleccion
              ? <span className="actual">{m.texto}</span>
              : <button onClick={() => { setFiltros({ ...filtros, ...m.limpiar }); onCerrarDetalle(); }} title="Subir a este nivel (roll-up)">{m.texto}</button>}
          </span>
        ))}
        {seleccion && (<><span className="sep">›</span><span className="actual">{seleccion}</span></>)}
      </nav>
    </section>
  );
}
