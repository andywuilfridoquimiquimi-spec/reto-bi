import { useCallback, useState } from 'react';
import { api } from './lib/api.js';
import { useCarga } from './lib/useCarga.js';
import { fFecha, fHora } from './lib/format.js';
import { lecturaRapida } from './lib/narrativa.js';
import { CargandoPantalla, ErrorPanel, SinResultados, Velo } from './components/Estados.jsx';
import Controles, { FILTROS_VACIOS } from './components/Controles.jsx';
import Riel from './components/Riel.jsx';
import Kpis from './components/Kpis.jsx';
import { GraficoComposicion, GraficoDispersion, GraficoHistograma, GraficoRanking, Leyenda } from './components/Graficos.jsx';
import Comparacion from './components/Comparacion.jsx';
import Tabla, { TAMANO_PAGINA } from './components/Tabla.jsx';
import Detalle from './components/Detalle.jsx';
import Hallazgos from './components/Hallazgos.jsx';

export default function App() {
  const [escenario, setEscenario] = useState('base');
  const [simulacion, setSimulacion] = useState({ estrellas: null, releases: null });
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [orden, setOrden] = useState({ orden: 'prioridad', direccion: 'asc' });
  const [pagina, setPagina] = useState(0);
  const [seleccion, setSeleccion] = useState(null);
  const [version, setVersion] = useState(0); // se incrementa al pulsar «Actualizar datos»
  const [actualizando, setActualizando] = useState(false);

  const args = { escenario, simulacion, filtros };
  const claveFiltros = [escenario, simulacion.estrellas, simulacion.releases, filtros.estado, filtros.banda, filtros.resultado, filtros.q, version];

  const meta = useCarga((s) => api.escenarios(s), [version], { espera: 0 });
  const panel = useCarga((s) => api.panel(args, s), claveFiltros);
  const tabla = useCarga(
    (s) => api.entidades(args, { orden: orden.orden, direccion: orden.direccion, limite: TAMANO_PAGINA, desplazamiento: pagina * TAMANO_PAGINA }, s),
    [...claveFiltros, orden.orden, orden.direccion, pagina],
  );
  const detalle = useCarga((s) => api.entidad(seleccion, args, s), [seleccion, escenario, simulacion.estrellas, simulacion.releases, version], { activo: !!seleccion, espera: 0 });

  const hayFiltros = !!(filtros.estado || filtros.banda || filtros.resultado || filtros.q?.trim());
  const cambiarFiltros = (f) => { setFiltros(f); setPagina(0); };
  const restablecer = useCallback(() => { setFiltros(FILTROS_VACIOS); setSeleccion(null); setPagina(0); }, []);
  const cambiarEscenario = (e) => { setEscenario(e); setPagina(0); };
  const cambiarOrden = (o) => { setOrden(o); setPagina(0); };
  const drill = ({ banda, resultado }) => { cambiarFiltros({ ...filtros, banda, resultado }); };
  const cerrarDetalle = useCallback(() => setSeleccion(null), []);

  const actualizar = async () => {
    setActualizando(true);
    try { await api.actualizar(); } catch { /* el error se mostrará al recargar */ }
    setVersion((v) => v + 1);
    setActualizando(false);
  };

  if (meta.error && !meta.datos) {
    return <main className="cargando-pantalla"><ErrorPanel error={meta.error} onReintentar={() => setVersion((v) => v + 1)} /></main>;
  }
  if (!meta.datos) return <CargandoPantalla />;

  const d = panel.datos;
  const escActivo = meta.datos.escenarios.find((e) => e.escenario === escenario);
  const sinDatos = d && d.kpis.universo === 0;

  return (
    <>
      <header className="cabecera">
        <div className="cabecera-fila">
          <h1>Qué librería de web scraping priorizar</h1>
          <div className="meta">
            {d && <span>Datos descargados el {fFecha(d.contexto.datos_al)}</span>}
            {d && <span>Consultado a las {fHora(d.contexto.consultado_en)}</span>}
            <button className="boton-claro" onClick={actualizar} disabled={actualizando}>{actualizando ? 'Actualizando…' : 'Actualizar datos'}</button>
          </div>
        </div>
        <p className="pregunta-decision">
          ¿Qué librerías Python del tema «web-scraping» de GitHub conviene priorizar para un proyecto académico si exigimos que sean populares (estrellas) y mantenidas (releases recientes)?
          Escenario activo: <strong>{escActivo?.nombre}</strong>{d?.contexto.umbrales.simulada ? ' · simulación de umbrales activa' : ''}.
        </p>
        {d && !sinDatos && <p className="lectura" aria-live="polite">{lecturaRapida(d)}</p>}
      </header>

      <div className="cuerpo">
        <Riel escenarios={meta.datos.escenarios} escenario={escenario} setEscenario={cambiarEscenario}
          simulacion={simulacion} setSimulacion={setSimulacion} resumen={d?.simulacion} contexto={d?.contexto} />

        <main className="principal">
          <Controles filtros={filtros} setFiltros={cambiarFiltros} bandas={meta.datos.bandas} seleccion={seleccion}
            onCerrarDetalle={cerrarDetalle} onRestablecer={restablecer} hayFiltros={hayFiltros} />

          {panel.error && (
            <div className="banner-error" role="alert">
              <span>{panel.error.message}{panel.error.causa ? ` (${panel.error.causa})` : ''}</span>
              <button className="boton" onClick={() => setVersion((v) => v + 1)}>Reintentar</button>
            </div>
          )}
          {!d && !panel.error && <CargandoPantalla />}

          {d && (
            <>
              <Kpis kpis={d.kpis} simulada={d.contexto.umbrales.simulada} enBase={escenario === 'base'} />

              {sinDatos ? (
                <section className="panel"><SinResultados onRestablecer={restablecer} /></section>
              ) : (
                <>
                  <div className="rejilla ranking">
                    <section className="panel" aria-labelledby="t-rank">
                      <header>
                        <h2 id="t-rank">¿Qué librerías lideran en popularidad?</h2>
                        <span className="porque">Barras ordenadas: comparan entidades con una medida común. Solo librerías con paquete verificable en PyPI.</span>
                      </header>
                      <Leyenda />
                      {d.puntos.length > 0
                        ? <GraficoRanking puntos={d.puntos} umbralEstrellas={d.contexto.umbrales.efectivos.estrellas} onSeleccion={setSeleccion} />
                        : <p className="porque">Ninguna librería evaluable con los filtros activos.</p>}
                      <Velo activo={panel.cargando} />
                    </section>
                    <section className="panel" aria-labelledby="t-disp">
                      <header>
                        <h2 id="t-disp">¿Popularidad y mantenimiento van juntos?</h2>
                        <span className="porque">Dispersión: relaciona dos variables. La zona verde es la regla (arriba a la derecha de las líneas).</span>
                      </header>
                      <GraficoDispersion puntos={d.puntos} umbralEstrellas={d.contexto.umbrales.efectivos.estrellas}
                        umbralReleases={d.contexto.umbrales.efectivos.releases} onSeleccion={setSeleccion} />
                      <Velo activo={panel.cargando} />
                    </section>
                  </div>

                  <div className="rejilla dos">
                    <section className="panel" aria-labelledby="t-comp-b">
                      <header>
                        <h2 id="t-comp-b">¿Dónde se concentran los repositorios y cuántos se pueden evaluar?</h2>
                        <span className="porque">Barras apiladas: composición por banda de estrellas. Clic en un segmento para profundizar (drill-down).</span>
                      </header>
                      <GraficoComposicion datos={d.composicion} onDrill={drill} />
                      <Velo activo={panel.cargando} />
                    </section>
                    <section className="panel" aria-labelledby="t-hist">
                      <header>
                        <h2 id="t-hist">¿Con qué cadencia publican las librerías evaluables?</h2>
                        <span className="porque">Histograma: distribución de releases en 12 meses; el color indica quién cumple la regla.</span>
                      </header>
                      <GraficoHistograma datos={d.histograma} />
                      <Velo activo={panel.cargando} />
                    </section>
                  </div>
                </>
              )}

              <Comparacion escenarios={meta.datos.escenarios} simulacion={simulacion} version={version} onSeleccion={setSeleccion} />

              <Tabla datos={tabla.datos} cargando={tabla.cargando} error={tabla.error} orden={orden} setOrden={cambiarOrden}
                pagina={pagina} setPagina={setPagina} seleccion={seleccion} onSeleccion={setSeleccion} onRestablecer={restablecer} />

              {!sinDatos && <Hallazgos panel={d} onSeleccion={setSeleccion} />}
            </>
          )}
        </main>
      </div>

      <footer className="pie">
        Fuentes: GitHub Topics (web scraping, HTML) y API pública de PyPI (JSON), integradas en el reto ETL previo. Los escenarios son variantes independientes de los datos.
      </footer>

      {seleccion && <Detalle clave={seleccion} datos={detalle.datos} cargando={detalle.cargando} error={detalle.error} onCerrar={cerrarDetalle} />}
    </>
  );
}
