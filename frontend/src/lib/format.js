// Formatos numéricos y de fecha en español de Ecuador (miles con punto, decimales con coma).
const entero = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 0, useGrouping: 'always' });
const decimal1 = new Intl.NumberFormat('es-EC', { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: 'always' });
const decimal2 = new Intl.NumberFormat('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fEntero = (n) => (n === null || n === undefined ? '—' : entero.format(n));
export const fDec1 = (n) => (n === null || n === undefined ? '—' : decimal1.format(n));
export const fDec2 = (n) => (n === null || n === undefined ? '—' : decimal2.format(n));
export const fPct = (n) => (n === null || n === undefined ? '—' : `${decimal1.format(n)} %`);
export const fSigno = (n) => (n > 0 ? `+${entero.format(n)}` : n < 0 ? `−${entero.format(Math.abs(n))}` : '0');

/** Estrellas abreviadas para ejes: 9.680 -> 9,7 mil */
export function fMil(n) {
  if (n >= 1000) return `${(n / 1000).toLocaleString('es-EC', { maximumFractionDigits: 1 })} mil`;
  return entero.format(n);
}

export function fFecha(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function fHora(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export const ETIQUETA_RESULTADO = {
  seleccionado: 'Seleccionado',
  no_cumple: 'No cumple',
  no_evaluado: 'Sin evaluar',
};

export const ETIQUETA_ESTADO = {
  verificado: 'Verificado en PyPI',
  sin_paquete_pypi: 'Sin paquete en PyPI',
  paquete_no_verificable: 'Paquete no verificable',
};

/** Separa 'dueño/repo' */
export const partesClave = (clave) => {
  const [dueno, repo] = clave.split('/');
  return { dueno, repo };
};
