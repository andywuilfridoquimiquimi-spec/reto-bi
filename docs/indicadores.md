# Diccionario de indicadores (KPI)

## Fuentes de datos
| Objeto | Tipo | Uso |
|---|---|---|
| `resultado_integrado` | Tabla (ETL) | **Granularidad: 1 fila = 1 repositorio por escenario** (60 × 3 escenarios; clave `escenario` + `clave_github`). Base de todos los indicadores. |
| `parametros_escenario` | Tabla (ETL) | Umbrales **originales** de la regla y fecha de referencia por escenario. |
| `metricas_etl` | Tabla (ETL) | Fichas crudas, duplicados, repositorios únicos y uniones por escenario (prueba del escenario 3). |
| `escenario_info` | Tabla (ajuste del dashboard) | Nombre, tipo y cambio aplicado de cada escenario. |
| `v_resultado_original` | Vista (ajuste del dashboard) | Clasificación con la regla original; referencia para validar. |

Consultas: todas están en `backend/app/queries.py` (CTE común que clasifica con los umbrales **efectivos**: originales o simulados). Los umbrales simulados son parámetros de consulta; no se escribe en la base.
Definiciones: **evaluable** = `estado_union = 'verificado'`; **seleccionado** = evaluable ∧ `estrellas ≥ umbral` ∧ `releases_12m ≥ umbral`; **prioridad** = orden por estrellas desc., releases desc. y nombre.

## Indicadores
Todos respetan el escenario y los filtros activos (estado, banda, resultado, texto).

### 1 · Repositorios en el universo
- **Significado:** tamaño de la población analizada. **Fórmula:** `COUNT(*)`. **Unidad:** repositorios.
- **Granularidad / filtros:** repositorio por escenario; todos los filtros.
- **Referencia:** 60 repositorios por escenario. **Dirección esperada:** neutral (informativo).
- **Interpretación:** si un filtro deja muy pocos repositorios, las conclusiones son frágiles. **Responsable:** analista del proyecto. **Acción:** ampliar filtros antes de concluir.

### 2 · Evaluables con PyPI
- **Significado:** repositorios con paquete verificado en PyPI, los únicos con datos de mantenimiento. **Fórmula:** `COUNT(estado_union = 'verificado')`; se muestra también como % del universo. **Unidad:** repositorios y %.
- **Referencia:** 24 de 60 (40,0 %). **Dirección esperada:** ↑ mayor cobertura de evidencia.
- **Interpretación:** mide cuánto de la decisión descansa en datos. **Responsable:** responsable técnico. **Acción:** si es bajo, revisar manualmente los populares sin paquete verificable.

### 3 · Seleccionados
- **Significado:** repositorios que cumplen ambas condiciones de la regla. **Fórmula:** `COUNT(evaluable ∧ estrellas ≥ umbral_e ∧ releases_12m ≥ umbral_r)`. **Unidad:** repositorios.
- **Referencia:** regla original del escenario (se muestra «regla original: N» cuando hay simulación). **Dirección esperada:** no hay «mejor»: más seleccionados = más opciones.
- **Interpretación:** lista de candidatos a adoptar, ordenada por prioridad. **Responsable:** equipo de desarrollo. **Acción:** adoptar de mayor a menor prioridad.

### 4 · Cumplimiento
- **Significado:** proporción de evaluables que cumple la regla. **Fórmula:** `seleccionados ÷ evaluables × 100`. **Unidad:** %.
- **Referencia:** 41,7 % en el escenario base. **Dirección esperada:** ↑ más oferta cumple.
- **Interpretación:** si cae mucho al simular, los umbrales son muy exigentes para esta población. **Responsable:** responsable técnico. **Acción:** revisar umbrales con el simulador.

### 5 · Releases en 12 meses (mediana de seleccionados)
- **Significado:** cadencia típica de publicación entre las librerías seleccionadas. **Fórmula:** `PERCENTILE_CONT(0,5)` de `releases_12m` de los seleccionados. **Unidad:** releases por 12 meses.
- **Por qué mediana:** hay valores extremos (hasta 161 releases) que distorsionan el promedio.
- **Referencia:** 27,0 en base; umbral mínimo de la regla = 6. **Dirección esperada:** ↑ mayor cadencia, sin implicar mayor calidad.
- **Interpretación:** describe actividad, no estabilidad. **Responsable:** responsable técnico. **Acción:** revisar con más detalle las de cadencia muy cercana al mínimo.

### 6 · Variación vs. base
- **Significado:** efecto del escenario sobre la selección. **Fórmula:** `seleccionados(escenario activo) − seleccionados(base)` con los **mismos umbrales y filtros**; también en %. **Unidad:** repositorios y %.
- **Referencia:** 0 en el escenario base. **Dirección esperada:** 0 en el escenario que conserva la decisión; distinta de 0 en el que la altera.
- **Interpretación:** mide la sensibilidad de la decisión a un cambio en los datos (no es una variación temporal). **Responsable:** analista del proyecto. **Acción:** si es distinta de 0, revisar qué entidades entran o salen en la comparación de escenarios.
