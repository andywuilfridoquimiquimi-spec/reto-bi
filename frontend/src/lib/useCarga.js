import { useEffect, useState } from 'react';

/**
 * Carga datos de forma asíncrona. Mantiene los datos anteriores mientras llegan los nuevos
 * (evita parpadeos al mover los controles) y cancela las peticiones obsoletas.
 */
export function useCarga(cargador, deps, { espera = 150, activo = true } = {}) {
  const [estado, setEstado] = useState({ datos: null, cargando: activo, error: null });
  useEffect(() => {
    if (!activo) return undefined;
    const ctrl = new AbortController();
    setEstado((e) => ({ ...e, cargando: true, error: null }));
    const t = setTimeout(() => {
      cargador(ctrl.signal)
        .then((datos) => setEstado({ datos, cargando: false, error: null }))
        .catch((error) => {
          if (error.name === 'AbortError') return;
          setEstado((e) => ({ ...e, cargando: false, error }));
        });
    }, espera);
    return () => { clearTimeout(t); ctrl.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, activo]);
  return estado;
}
