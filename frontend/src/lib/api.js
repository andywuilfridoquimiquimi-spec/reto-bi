// Cliente de la API. El frontend NUNCA conoce credenciales de la base de datos: solo habla con /api.

/** Construye los parámetros de consulta omitiendo valores vacíos (null, undefined o cadena vacía). */
export function armarParametros(obj) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(obj)) {
    if (v !== null && v !== undefined && v !== '') p.set(k, String(v));
  }
  return p.toString();
}

/** Parámetros comunes a todas las consultas: escenario, umbrales simulados y filtros. */
export function parametrosFiltros({ escenario, simulacion, filtros }) {
  return {
    escenario,
    min_estrellas: simulacion.estrellas,
    min_releases: simulacion.releases,
    estado: filtros.estado,
    banda: filtros.banda,
    resultado: filtros.resultado,
    q: filtros.q?.trim(),
  };
}

export class ErrorApi extends Error {
  constructor(mensaje, estado, causa) {
    super(mensaje);
    this.estado = estado;
    this.causa = causa;
  }
}

export async function pedir(ruta, params = {}, { signal, metodo = 'GET' } = {}) {
  const qs = armarParametros(params);
  let r;
  try {
    r = await fetch(`/api${ruta}${qs ? `?${qs}` : ''}`, { signal, method: metodo });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ErrorApi('No hay conexión con el servidor de la aplicación.', 0, String(e));
  }
  if (!r.ok) {
    let detalle = `Error ${r.status}`;
    let causa;
    try {
      const cuerpo = await r.json();
      detalle = typeof cuerpo.detail === 'string' ? cuerpo.detail : detalle;
      causa = cuerpo.causa;
    } catch { /* cuerpo no JSON */ }
    throw new ErrorApi(detalle, r.status, causa);
  }
  return r.json();
}

export const api = {
  escenarios: (signal) => pedir('/escenarios', {}, { signal }),
  panel: (args, signal) => pedir('/panel', parametrosFiltros(args), { signal }),
  entidades: (args, tabla, signal) =>
    pedir('/entidades', { ...parametrosFiltros(args), ...tabla }, { signal }),
  entidad: (clave, args, signal) =>
    pedir(`/entidad/${clave}`, parametrosFiltros({ ...args, filtros: {} }), { signal }),
  comparacion: (variante, simulacion, signal) =>
    pedir('/comparacion', {
      variante, min_estrellas: simulacion.estrellas, min_releases: simulacion.releases,
    }, { signal }),
  actualizar: () => pedir('/actualizar', {}, { metodo: 'POST' }),
};
