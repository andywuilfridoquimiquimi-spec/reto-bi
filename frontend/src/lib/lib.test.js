import { describe, expect, it } from 'vitest';
import { armarParametros, parametrosFiltros } from './api.js';
import { fEntero, fSigno, fPct } from './format.js';
import { lecturaRapida } from './narrativa.js';

describe('api', () => {
  it('omite parámetros vacíos o nulos', () => {
    expect(armarParametros({ a: 1, b: null, c: '', d: undefined, e: 'x' })).toBe('a=1&e=x');
  });
  it('usa umbrales originales (sin parámetro) cuando no hay simulación', () => {
    const qs = armarParametros(parametrosFiltros({
      escenario: 'base', simulacion: { estrellas: null, releases: null },
      filtros: { estado: null, banda: null, resultado: null, q: '  ' },
    }));
    expect(qs).toBe('escenario=base');
  });
  it('envía los umbrales simulados y filtros activos', () => {
    const qs = armarParametros(parametrosFiltros({
      escenario: 'cambia_decision', simulacion: { estrellas: 3000, releases: 12 },
      filtros: { estado: 'verificado', banda: null, resultado: 'seleccionado', q: 'scrapy' },
    }));
    expect(qs).toContain('min_estrellas=3000');
    expect(qs).toContain('min_releases=12');
    expect(qs).toContain('resultado=seleccionado');
    expect(qs).toContain('q=scrapy');
  });
});

describe('formato', () => {
  it('formatea miles, porcentajes y signos', () => {
    expect(fEntero(121446)).toBe('121.446');
    expect(fEntero(null)).toBe('—');
    expect(fSigno(1)).toBe('+1');
    expect(fSigno(0)).toBe('0');
    expect(fPct(41.7)).toBe('41,7 %');
  });
});

describe('narrativa', () => {
  const panel = (kpis, puntos = []) => ({
    contexto: { umbrales: { efectivos: { estrellas: 5000, releases: 6 }, simulada: false } },
    kpis: { universo: 60, evaluables: 24, seleccionados: 10, cumplimiento_pct: 41.7, ...kpis }, puntos,
  });
  it('resume la situación y avisa de lo no evaluable', () => {
    const t = lecturaRapida(panel({}, [{ resultado: 'seleccionado', orden_prioridad: 1, clave_github: 'a/b' }]));
    expect(t).toContain('10 de 24');
    expect(t).toContain('Prioridad 1: a/b');
    expect(t).toContain('36 de 60');
  });
  it('indica cuando no hay resultados', () => {
    expect(lecturaRapida(panel({ evaluables: 0 }))).toContain('No hay repositorios');
  });
});
