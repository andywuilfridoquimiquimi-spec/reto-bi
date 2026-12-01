import { useMemo } from 'react';
import Chart from './Chart.jsx';
import { COLOR, COLOR_RESULTADO } from '../lib/colores.js';
import { ETIQUETA_RESULTADO, fEntero, fMil } from '../lib/format.js';

const base = {
  textStyle: { fontFamily: "'Instrument Sans Variable', 'Segoe UI', sans-serif", color: COLOR.tinta },
  animationDuration: 250,
};
const tooltipBase = { backgroundColor: '#fff', borderColor: COLOR.linea, textStyle: { color: COLOR.tinta, fontSize: 12 }, extraCssText: 'box-shadow:0 4px 14px rgba(23,32,51,.15)' };

export function Leyenda({ incluirNoEvaluado = false }) {
  return (
    <div className="leyenda" aria-hidden="true">
      <span><i className="i-sel" />Seleccionado</span>
      <span><i className="i-no" />No cumple la regla</span>
      {incluirNoEvaluado && <span><i className="i-ne" />Sin evaluar (sin paquete verificable)</span>}
    </div>
  );
}

/** 1 · Comparar entidades: barras horizontales ordenadas por estrellas, con la línea del umbral. */
export function GraficoRanking({ puntos, umbralEstrellas, onSeleccion }) {
  const option = useMemo(() => ({
    ...base,
    grid: { left: 4, right: 64, top: 26, bottom: 26, containLabel: true },
    tooltip: {
      ...tooltipBase, trigger: 'axis', axisPointer: { type: 'shadow' },
      formatter: (ps) => {
        const p = puntos[ps[0].dataIndex];
        return `<b>${p.clave_github}</b><br/>${fEntero(p.estrellas)} estrellas · ${fEntero(p.releases_12m)} releases en 12 m<br/>${ETIQUETA_RESULTADO[p.resultado]}${p.orden_prioridad ? ` · prioridad ${p.orden_prioridad}` : ''}`;
      },
    },
    xAxis: { type: 'value', axisLabel: { formatter: fMil, color: COLOR.tintaSuave }, splitLine: { lineStyle: { color: '#EEF0F5' } }, name: 'Estrellas en GitHub', nameLocation: 'middle', nameGap: 24, nameTextStyle: { color: COLOR.tintaSuave } },
    yAxis: { type: 'category', inverse: true, data: puntos.map((p) => p.clave_github), axisLabel: { color: COLOR.tinta, fontSize: 11, width: 190, overflow: 'truncate', ellipsis: '…' }, axisTick: { show: false } },
    series: [{
      type: 'bar', barWidth: 13, cursor: 'pointer',
      data: puntos.map((p) => ({ value: p.estrellas, itemStyle: { color: COLOR_RESULTADO[p.resultado], borderRadius: [0, 3, 3, 0] } })),
      label: { show: true, position: 'right', formatter: (x) => fEntero(x.value), fontSize: 11, color: COLOR.tintaSuave },
      markLine: umbralEstrellas > 0 ? {
        symbol: 'none', silent: true,
        lineStyle: { color: COLOR.acento, type: 'dashed', width: 1.5 },
        label: { formatter: `mínimo ${fEntero(umbralEstrellas)}`, color: COLOR.acento, position: 'start', rotate: 0, distance: 6, fontSize: 11 },
        data: [{ xAxis: umbralEstrellas }],
      } : undefined,
    }],
  }), [puntos, umbralEstrellas]);

  return (
    <Chart option={option} alto={Math.max(180, puntos.length * 22 + 56)}
      etiqueta={`Barras ordenadas con las estrellas de ${puntos.length} repositorios evaluables`}
      onClick={(p) => p.componentType === 'series' && onSeleccion(puntos[p.dataIndex].clave_github)} />
  );
}

/** 2 · Relacionar variables: estrellas (x) vs releases en 12 meses (y); la zona verde es la regla. */
const X_MIN = 300, X_MAX = 200000, Y_MIN = 0.5, Y_MAX = 300;
const acota = (v, a, b) => Math.min(Math.max(v, a), b);

export function GraficoDispersion({ puntos, umbralEstrellas, umbralReleases, onSeleccion }) {
  const option = useMemo(() => {
    const e = acota(umbralEstrellas, X_MIN, X_MAX);
    const r = acota(Math.max(umbralReleases, Y_MIN), Y_MIN, Y_MAX);
    const serie = (resultado) => ({
      name: ETIQUETA_RESULTADO[resultado], type: 'scatter', symbolSize: 11, cursor: 'pointer',
      itemStyle: { color: COLOR_RESULTADO[resultado], borderColor: '#fff', borderWidth: 1.5 },
      data: puntos.filter((p) => p.resultado === resultado)
        .map((p) => ({ value: [p.estrellas, Math.max(p.releases_12m, Y_MIN)], clave: p.clave_github, p })),
    });
    const sel = serie('seleccionado');
    sel.markArea = {
      silent: true, itemStyle: { color: COLOR.fondoZona },
      data: [[{ xAxis: e, yAxis: r }, { xAxis: X_MAX, yAxis: Y_MAX }]],
    };
    sel.markLine = {
      symbol: 'none', silent: true, lineStyle: { color: COLOR.acento, type: 'dashed', width: 1.5 }, label: { show: false },
      data: [{ xAxis: e }, { yAxis: r }],
    };
    return {
      ...base,
      grid: { left: 40, right: 16, top: 34, bottom: 34, containLabel: true },
      legend: { top: 0, left: 'center', itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 12, color: COLOR.tintaSuave } },
      tooltip: {
        ...tooltipBase, trigger: 'item',
        formatter: (x) => `<b>${x.data.clave}</b><br/>${fEntero(x.data.p.estrellas)} estrellas · ${fEntero(x.data.p.releases_12m)} releases en 12 m`,
      },
      xAxis: { type: 'log', min: X_MIN, max: X_MAX, name: 'Estrellas en GitHub (escala log)', nameLocation: 'middle', nameGap: 26, nameTextStyle: { color: COLOR.tintaSuave }, axisLabel: { formatter: fMil, color: COLOR.tintaSuave }, splitLine: { lineStyle: { color: '#EEF0F5' } } },
      yAxis: { type: 'log', min: Y_MIN, max: Y_MAX, name: 'Releases en 12 meses (log; 0 en la base)', nameLocation: 'middle', nameGap: 30, nameTextStyle: { color: COLOR.tintaSuave }, axisLabel: { color: COLOR.tintaSuave }, splitLine: { lineStyle: { color: '#EEF0F5' } } },
      series: [sel, serie('no_cumple')],
    };
  }, [puntos, umbralEstrellas, umbralReleases]);

  return (
    <Chart option={option} alto={400}
      etiqueta="Dispersión de estrellas contra releases en 12 meses con la zona de selección sombreada"
      onClick={(p) => p.componentType === 'series' && p.data?.clave && onSeleccion(p.data.clave)} />
  );
}

/** 3 · Composición: barras apiladas por banda de estrellas y resultado (habilita el drill-down). */
export function GraficoComposicion({ datos, onDrill }) {
  const option = useMemo(() => {
    const valor = (banda, res) => datos.filas.find((f) => f.banda === banda && f.resultado === res)?.n ?? 0;
    const serie = (res) => ({
      name: ETIQUETA_RESULTADO[res], type: 'bar', stack: 'total', cursor: 'pointer', barWidth: 34,
      itemStyle: { color: COLOR_RESULTADO[res] },
      emphasis: { focus: 'series' },
      label: { show: true, formatter: (x) => (x.value > 0 ? x.value : ''), color: '#fff', fontSize: 11, fontWeight: 600 },
      data: datos.bandas.map((b) => valor(b, res)),
    });
    return {
      ...base,
      grid: { left: 6, right: 10, top: 34, bottom: 8, containLabel: true },
      legend: { top: 0, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 12, color: COLOR.tintaSuave } },
      tooltip: { ...tooltipBase, trigger: 'item', formatter: (x) => `${x.seriesName} · ${x.name}<br/><b>${x.value}</b> repositorios` },
      xAxis: { type: 'category', data: datos.bandas, axisLabel: { color: COLOR.tinta, fontSize: 11, interval: 0 }, axisTick: { show: false } },
      yAxis: { type: 'value', minInterval: 1, name: 'Repositorios', nameTextStyle: { color: COLOR.tintaSuave, align: 'left' }, axisLabel: { color: COLOR.tintaSuave }, splitLine: { lineStyle: { color: '#EEF0F5' } } },
      series: [serie('seleccionado'), serie('no_cumple'), serie('no_evaluado')],
    };
  }, [datos]);
  const clave = { 'Seleccionado': 'seleccionado', 'No cumple': 'no_cumple', 'Sin evaluar': 'no_evaluado' };
  return (
    <Chart option={option} alto={310}
      etiqueta="Barras apiladas: repositorios por banda de estrellas y resultado de la regla"
      onClick={(p) => p.componentType === 'series' && onDrill({ banda: p.name, resultado: clave[p.seriesName] })} />
  );
}

/** 4 · Distribución: histograma de releases en 12 meses de las librerías evaluables. */
export function GraficoHistograma({ datos }) {
  const option = useMemo(() => {
    const valor = (rango, res) => datos.filas.find((f) => f.rango === rango && f.resultado === res)?.n ?? 0;
    const serie = (res) => ({
      name: ETIQUETA_RESULTADO[res], type: 'bar', stack: 'h', barCategoryGap: '8%',
      itemStyle: { color: COLOR_RESULTADO[res] },
      label: { show: true, formatter: (x) => (x.value > 0 ? x.value : ''), color: '#fff', fontSize: 11, fontWeight: 600 },
      data: datos.rangos.map((r) => valor(r, res)),
    });
    return {
      ...base,
      grid: { left: 6, right: 10, top: 34, bottom: 30, containLabel: true },
      legend: { top: 0, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 12, color: COLOR.tintaSuave } },
      tooltip: { ...tooltipBase, trigger: 'item', formatter: (x) => `${x.seriesName} · ${x.name} releases<br/><b>${x.value}</b> repositorios` },
      xAxis: { type: 'category', data: datos.rangos, name: 'Releases en 12 meses', nameLocation: 'middle', nameGap: 26, nameTextStyle: { color: COLOR.tintaSuave }, axisLabel: { color: COLOR.tinta, fontSize: 11 }, axisTick: { show: false } },
      yAxis: { type: 'value', minInterval: 1, name: 'Repositorios', nameTextStyle: { color: COLOR.tintaSuave, align: 'left' }, axisLabel: { color: COLOR.tintaSuave }, splitLine: { lineStyle: { color: '#EEF0F5' } } },
      series: [serie('seleccionado'), serie('no_cumple')],
    };
  }, [datos]);
  return <Chart option={option} alto={310} etiqueta="Histograma de releases en 12 meses de los repositorios evaluables, separado por resultado" />;
}

/** 5 · Comparación de escenarios: pendiente de posiciones de prioridad entre base y variante. */
export function GraficoPendiente({ comparacion }) {
  const option = useMemo(() => {
    const filas = comparacion.ranking;
    const maxPos = Math.max(12, ...filas.flatMap((f) => [f.posicion_base ?? 0, f.posicion_variante ?? 0]));
    const punto = (valor, lado, f) => ({
      value: valor,
      label: {
        show: valor !== null, position: lado, fontSize: 11,
        color: f.cambia ? COLOR.acento : COLOR.tintaSuave, fontWeight: f.cambia ? 700 : 400,
        formatter: lado === 'left' ? `${f.entidad}  ${valor}` : `${valor}  ${f.entidad}`,
      },
    });
    return {
      ...base,
      grid: { left: 170, right: 170, top: 30, bottom: 10 },
      tooltip: { ...tooltipBase, trigger: 'item', formatter: (x) => `<b>${x.seriesName}</b><br/>${x.name}: posición ${x.value}` },
      xAxis: {
        type: 'category', position: 'top', boundaryGap: false, axisLine: { show: false }, axisTick: { show: false },
        data: ['Base', comparacion.variante === 'cambia_decision' ? 'Cambio que altera' : 'Cambio que conserva'],
        axisLabel: { fontWeight: 600, color: COLOR.tinta, fontSize: 12 },
      },
      yAxis: { type: 'value', inverse: true, min: 0.5, max: maxPos + 0.5, show: false },
      series: filas.map((f) => ({
        name: f.entidad, type: 'line', symbol: 'circle', symbolSize: f.cambia ? 10 : 7,
        lineStyle: { width: f.cambia ? 3 : 1.5, color: f.cambia ? COLOR.acento : '#B8C0CF' },
        itemStyle: { color: f.cambia ? COLOR.acento : '#9AA3B5' },
        emphasis: { focus: 'series' },
        data: [punto(f.posicion_base, 'left', f), punto(f.posicion_variante, 'right', f)],
      })),
    };
  }, [comparacion]);
  return (
    <Chart option={option} alto={Math.max(280, Math.max(12, comparacion.ranking.length) * 24 + 50)}
      etiqueta="Gráfico de pendiente con la posición de prioridad de cada repositorio en el escenario base y en la variante" />
  );
}
