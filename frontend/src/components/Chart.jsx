import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, ScatterChart, LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent, MarkLineComponent, MarkAreaComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([BarChart, ScatterChart, LineChart, GridComponent, TooltipComponent, LegendComponent,
  MarkLineComponent, MarkAreaComponent, CanvasRenderer]);

/** Envoltorio mínimo de Apache ECharts: se adapta al tamaño del contenedor y reenvía los clics. */
export default function Chart({ option, alto = 320, onClick, etiqueta }) {
  const ref = useRef(null);
  const instancia = useRef(null);
  const alClic = useRef(onClick);
  alClic.current = onClick;

  useEffect(() => {
    const chart = echarts.init(ref.current, null, { renderer: 'canvas' });
    instancia.current = chart;
    chart.on('click', (p) => alClic.current && alClic.current(p));
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(ref.current);
    return () => { ro.disconnect(); chart.dispose(); instancia.current = null; };
  }, []);

  useEffect(() => {
    instancia.current?.setOption(option, { notMerge: true });
  }, [option]);

  return <div ref={ref} style={{ width: '100%', height: alto }} role="img" aria-label={etiqueta} />;
}
