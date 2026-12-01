export function CargandoPantalla({ texto = 'Consultando PostgreSQL…' }) {
  return (
    <div className="cargando-pantalla" role="status" aria-live="polite">
      <div style={{ textAlign: 'center' }}><div className="girando" style={{ margin: '0 auto 10px' }} />{texto}</div>
    </div>
  );
}

export function ErrorPanel({ error, onReintentar }) {
  return (
    <div className="estado error" role="alert">
      <strong>No se pudieron cargar los datos</strong>
      <span>{error?.message ?? 'Error desconocido.'}</span>
      {error?.causa && <small>{error.causa}</small>}
      {onReintentar && <button className="boton primario" onClick={onReintentar}>Reintentar</button>}
    </div>
  );
}

export function SinResultados({ onRestablecer }) {
  return (
    <div className="estado" role="status">
      <strong>Ningún repositorio coincide con esta selección</strong>
      <span>Amplíe los filtros o vuelva a la vista general para seguir explorando.</span>
      <button className="boton primario" onClick={onRestablecer}>Restablecer filtros</button>
    </div>
  );
}

export function Velo({ activo }) {
  return activo ? <div className="velo" aria-hidden="true">Actualizando…</div> : null;
}
