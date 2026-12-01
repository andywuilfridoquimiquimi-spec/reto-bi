# Hallazgos, recomendación y limitaciones

Todos los valores salen del dashboard con los datos cargados en PostgreSQL (descarga del 19 nov 2026) y se pueden reproducir con los filtros indicados. Son hallazgos **descriptivos**: no se atribuye causalidad.

## Hallazgo 1 · El 60 % del universo no se puede evaluar, y entre esos repositorios hay cinco muy populares
- **Situación:** 36 de 60 repositorios no tienen un paquete verificable en PyPI, así que no se conoce su mantenimiento.
- **Sustento:** KPI *Evaluables con PyPI* y barras apiladas por banda de estrellas (segmentos grises); tabla de detalle.
- **Valores:** 24 evaluables (40,0 %) y 36 sin evaluar (20 «sin paquete en PyPI» y 16 «paquete no verificable»). De los 36, cinco superan las 5.000 estrellas: `dgtlmoon/changedetection.io` (35.895), `scrapegraphai/scrapegraph-ai` (32.850), `evil0ctal/douyin_tiktok_download_api` (21.484), `modsetter/surfsense` (16.891) y `browser-act/skills` (6.374).
- **Escenario y filtros:** Base; filtro *Resultado = Sin evaluar*, tabla ordenada por estrellas.
- **Limitaciones:** «no verificable» significa que el ETL no pudo vincular el repositorio con un paquete de PyPI; pueden estar bien mantenidos. La ausencia de datos no es evidencia de mal mantenimiento.

## Hallazgo 2 · La regla separa popularidad de mantenimiento: de los 12 evaluables con ≥ 5.000 estrellas, 10 cumplen y 2 fallan por mantenimiento
- **Situación:** la popularidad por sí sola no basta para seleccionar una librería.
- **Sustento:** dispersión estrellas vs. releases (cuadrante inferior derecho) y panel *Descartados más cercanos a entrar*.
- **Valores:** `alirezamika/autoscraper` tiene 8.098 estrellas pero 0 releases en 12 meses (último release hace 1.585 días); `adbar/trafilatura` tiene 7.148 estrellas y 4 releases (le faltan 2). Los 10 seleccionados publicaron su último release hace 17 días en promedio (máximo 49), frente a 590 días en promedio (máximo 2.286) de los demás evaluables.
- **Escenario y filtros:** Base; banda de estrellas ≥ 5.000, resultado *No cumple*.
- **Limitaciones:** la relación entre estrellas y releases es débil (correlación 0,38 entre el logaritmo de las estrellas y los releases, con solo 24 datos). Los releases cuentan versiones publicadas, no su calidad, y pueden incluir versiones previas: algunos valores son extremos (161 en `apify/crawlee-python`).

## Hallazgo 3 · La selección es más sensible a las estrellas que a los releases, y un solo dato puede cambiarla
- **Situación:** subir el mínimo de estrellas reduce mucho la lista; subir el de releases la reduce menos.
- **Sustento:** simulador (la selección simulada se compara con la original) y comparación de escenarios.
- **Valores (seleccionados, Base):**

| Mínimo de estrellas \ releases | ≥ 3 | ≥ 6 | ≥ 12 | ≥ 24 |
|---|---|---|---|---|
| ≥ 2.000 | 12 | 11 | 8 | 6 |
| ≥ 5.000 (original) | 11 | **10** | 8 | 6 |
| ≥ 10.000 | 7 | 7 | 6 | 4 |
| ≥ 30.000 | 5 | 5 | 4 | 2 |

  Con 5.000 estrellas, exigir 12 releases (el doble) solo baja de 10 a 8; con 6 releases, exigir 30.000 estrellas baja a 5. En el escenario 2, cambiar **una** ficha (`vladkens/twscrape`: 2.976 → 9.000 estrellas) lleva la selección de 10 a 11 (+10 %), con `mherrmann/helium` y `lexiforest/curl_cffi` bajando un puesto. En el escenario 3, duplicar la ficha de `scrapy/scrapy` no cambia nada tras la limpieza: misma lista, orden y valores.
- **Limitaciones:** los escenarios son variantes independientes de los datos, no períodos; la sensibilidad descrita corresponde a este universo de 24 evaluables.

## Acción recomendada
- **Qué:** adoptar como lista priorizada las 10 librerías seleccionadas, empezando por las cuatro primeras (`browser-use/browser-use`, `d4vinci/scrapling`, `unclecode/crawl4ai` y `scrapy/scrapy`), y **verificar manualmente en PyPI y GitHub** las cinco librerías populares sin evaluar antes de descartarlas.
- **Quién:** el responsable técnico del proyecto, con el equipo de desarrollo.
- **Evidencia:** KPI *Seleccionados* = 10 de 24 evaluables (41,7 %); hallazgo 1 (cinco populares sin datos de mantenimiento) y hallazgo 2 (la regla excluye a dos populares por falta de releases).
- **Si se necesitan más opciones:** bajar el mínimo a 2.000 estrellas agrega 1 librería (11 en total), según el hallazgo 3.

## Limitaciones generales
- Los datos son de una sola descarga (19 nov 2026): no permiten analizar tendencias.
- Estrellas = popularidad y releases = cadencia; ninguna mide calidad, seguridad ni adecuación a un caso de uso.
- Solo 24 de 60 repositorios son evaluables; las conclusiones aplican a ellos.
- Los resultados dependen de los umbrales elegidos (5.000 estrellas, 6 releases), que son una decisión de diseño del reto ETL.
