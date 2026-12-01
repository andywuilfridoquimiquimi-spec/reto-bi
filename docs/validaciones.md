# Validación de resultados

Verificación automática ejecutada el 30/11/2026 21:44: **84 de 84 comprobaciones correctas**.

## Método
- El **resultado esperado** sale de consultas SQL independientes sobre PostgreSQL (`database/validaciones.sql` y `scripts/validar_dashboard.py`), escritas con otra formulación que las del backend (conteos con `FILTER`, operaciones de conjuntos `EXCEPT`, prioridad calculada fuera del SQL).
- El **resultado observado** es lo que devuelve la API que alimenta el dashboard con los mismos escenarios, filtros y umbrales.
- Para repetir la verificación: `python scripts/validar_dashboard.py` (API encendida, variables `DB_*` definidas). El script regenera este archivo.

## Evidencia automática
| Código | Condición evaluada | Resultado esperado (SQL) | Resultado observado (dashboard/API) | Estado |
|---|---|---|---|---|
| K1-base | Repositorios en el universo | 60 | 60 | ✔ |
| K2-base | Evaluables con PyPI | 24 | 24 | ✔ |
| K3-base | Seleccionados con la regla original | 10 | 10 | ✔ |
| K4-base | Cumplimiento (%) | 41.7 | 41.7 | ✔ |
| K5-base | Mediana de releases (12 m) de seleccionados | 27.0 | 27.0 | ✔ |
| K6-base | Variación vs. base | 0 | 0 | ✔ |
| K1-cambia_decision | Repositorios en el universo | 60 | 60 | ✔ |
| K2-cambia_decision | Evaluables con PyPI | 24 | 24 | ✔ |
| K3-cambia_decision | Seleccionados con la regla original | 11 | 11 | ✔ |
| K4-cambia_decision | Cumplimiento (%) | 45.8 | 45.8 | ✔ |
| K5-cambia_decision | Mediana de releases (12 m) de seleccionados | 26.0 | 26.0 | ✔ |
| K6-cambia_decision | Variación vs. base | 1 | 1 | ✔ |
| K1-conserva_decision | Repositorios en el universo | 60 | 60 | ✔ |
| K2-conserva_decision | Evaluables con PyPI | 24 | 24 | ✔ |
| K3-conserva_decision | Seleccionados con la regla original | 10 | 10 | ✔ |
| K4-conserva_decision | Cumplimiento (%) | 41.7 | 41.7 | ✔ |
| K5-conserva_decision | Mediana de releases (12 m) de seleccionados | 27.0 | 27.0 | ✔ |
| K6-conserva_decision | Variación vs. base | 0 | 0 | ✔ |
| E1-base | Seleccionados esperados por el ETL | 10 | 10 | ✔ |
| E1-cambia_decision | Seleccionados esperados por el ETL | 11 | 11 | ✔ |
| E1-conserva_decision | Seleccionados esperados por el ETL | 10 | 10 | ✔ |
| E2-cambia_decision | Entidades que entran (SQL: conjunto variante − base) | 1 | 1 | ✔ |
| E3-cambia_decision | Entidades que salen (SQL: conjunto base − variante) | 0 | 0 | ✔ |
| E4-cambia_decision | Entidades que cambian de posición | 2 | 2 | ✔ |
| E5-cambia_decision | Repositorios con valores distintos al base | 1 | 1 | ✔ |
| E2-conserva_decision | Entidades que entran (SQL: conjunto variante − base) | 0 | 0 | ✔ |
| E3-conserva_decision | Entidades que salen (SQL: conjunto base − variante) | 0 | 0 | ✔ |
| E4-conserva_decision | Entidades que cambian de posición | 0 | 0 | ✔ |
| E5-conserva_decision | Repositorios con valores distintos al base | 0 | 0 | ✔ |
| E6 | Escenario 2: entra vladkens/twscrape con 9.000 estrellas | vladkens/twscrape | vladkens/twscrape | ✔ |
| E7 | Escenario 3: la decisión se conserva (misma lista, orden y valores) | True | True | ✔ |
| E8 | Escenario 3: 61 fichas crudas → 60 únicas (1 duplicado) | 61→60/1 | 61→60/1 | ✔ |
| S-base-3000/12-n | Selección simulada con ≥3000 estrellas y ≥12 releases | 8 | 8 | ✔ |
| S-base-3000/12-in | Ingresan respecto de la regla original |  |  | ✔ |
| S-base-3000/12-out | Dejan de cumplir respecto de la regla original | mherrmann/helium,scrapy/scrapy | mherrmann/helium,scrapy/scrapy | ✔ |
| S-base-30000/12-n | Selección simulada con ≥30000 estrellas y ≥12 releases | 4 | 4 | ✔ |
| S-base-30000/12-in | Ingresan respecto de la regla original |  |  | ✔ |
| S-base-30000/12-out | Dejan de cumplir respecto de la regla original | apify/crawlee-python,lexiforest/curl_cffi,mherrmann/helium,scrapy/scrapy,seleniumbase/seleniumbase,yusufkaraaslan/skill_seekers | apify/crawlee-python,lexiforest/curl_cffi,mherrmann/helium,scrapy/scrapy,seleniumbase/seleniumbase,yusufkaraaslan/skill_seekers | ✔ |
| S-base-0/0-n | Selección simulada con ≥0 estrellas y ≥0 releases | 24 | 24 | ✔ |
| S-base-0/0-in | Ingresan respecto de la regla original | 0x676e67/wreq-python,adbar/trafilatura,alecxe/scrapy-fake-useragent,alirezamika/autoscraper,altimis/scweet,flairnlp/fundus,jpjacobpadilla/stealth-requests,kaliiiiiiiiii-vinyzu/patchright-python,lit26/finvizfinance,lorien/grab,rushter/selectolax,sangaline/wayback-machine-scraper,serpapi/google-search-results-python,vladkens/twscrape | 0x676e67/wreq-python,adbar/trafilatura,alecxe/scrapy-fake-useragent,alirezamika/autoscraper,altimis/scweet,flairnlp/fundus,jpjacobpadilla/stealth-requests,kaliiiiiiiiii-vinyzu/patchright-python,lit26/finvizfinance,lorien/grab,rushter/selectolax,sangaline/wayback-machine-scraper,serpapi/google-search-results-python,vladkens/twscrape | ✔ |
| S-base-0/0-out | Dejan de cumplir respecto de la regla original |  |  | ✔ |
| S-base-200000/1-n | Selección simulada con ≥200000 estrellas y ≥1 releases | 0 | 0 | ✔ |
| S-base-200000/1-in | Ingresan respecto de la regla original |  |  | ✔ |
| S-base-200000/1-out | Dejan de cumplir respecto de la regla original | apify/crawlee-python,browser-use/browser-use,cloakhq/cloakbrowser,d4vinci/scrapling,lexiforest/curl_cffi,mherrmann/helium,scrapy/scrapy,seleniumbase/seleniumbase,unclecode/crawl4ai,yusufkaraaslan/skill_seekers | apify/crawlee-python,browser-use/browser-use,cloakhq/cloakbrowser,d4vinci/scrapling,lexiforest/curl_cffi,mherrmann/helium,scrapy/scrapy,seleniumbase/seleniumbase,unclecode/crawl4ai,yusufkaraaslan/skill_seekers | ✔ |
| S-base-5000/6-n | Selección simulada con ≥5000 estrellas y ≥6 releases | 10 | 10 | ✔ |
| S-base-5000/6-in | Ingresan respecto de la regla original |  |  | ✔ |
| S-base-5000/6-out | Dejan de cumplir respecto de la regla original |  |  | ✔ |
| S-cambia_decision-3000/12-n | Selección simulada con ≥3000 estrellas y ≥12 releases | 8 | 8 | ✔ |
| S-cambia_decision-3000/12-in | Ingresan respecto de la regla original |  |  | ✔ |
| S-cambia_decision-3000/12-out | Dejan de cumplir respecto de la regla original | mherrmann/helium,scrapy/scrapy,vladkens/twscrape | mherrmann/helium,scrapy/scrapy,vladkens/twscrape | ✔ |
| S-cambia_decision-30000/12-n | Selección simulada con ≥30000 estrellas y ≥12 releases | 4 | 4 | ✔ |
| S-cambia_decision-30000/12-in | Ingresan respecto de la regla original |  |  | ✔ |
| S-cambia_decision-30000/12-out | Dejan de cumplir respecto de la regla original | apify/crawlee-python,lexiforest/curl_cffi,mherrmann/helium,scrapy/scrapy,seleniumbase/seleniumbase,vladkens/twscrape,yusufkaraaslan/skill_seekers | apify/crawlee-python,lexiforest/curl_cffi,mherrmann/helium,scrapy/scrapy,seleniumbase/seleniumbase,vladkens/twscrape,yusufkaraaslan/skill_seekers | ✔ |
| S-cambia_decision-0/0-n | Selección simulada con ≥0 estrellas y ≥0 releases | 24 | 24 | ✔ |
| S-cambia_decision-0/0-in | Ingresan respecto de la regla original | 0x676e67/wreq-python,adbar/trafilatura,alecxe/scrapy-fake-useragent,alirezamika/autoscraper,altimis/scweet,flairnlp/fundus,jpjacobpadilla/stealth-requests,kaliiiiiiiiii-vinyzu/patchright-python,lit26/finvizfinance,lorien/grab,rushter/selectolax,sangaline/wayback-machine-scraper,serpapi/google-search-results-python | 0x676e67/wreq-python,adbar/trafilatura,alecxe/scrapy-fake-useragent,alirezamika/autoscraper,altimis/scweet,flairnlp/fundus,jpjacobpadilla/stealth-requests,kaliiiiiiiiii-vinyzu/patchright-python,lit26/finvizfinance,lorien/grab,rushter/selectolax,sangaline/wayback-machine-scraper,serpapi/google-search-results-python | ✔ |
| S-cambia_decision-0/0-out | Dejan de cumplir respecto de la regla original |  |  | ✔ |
| S-cambia_decision-200000/1-n | Selección simulada con ≥200000 estrellas y ≥1 releases | 0 | 0 | ✔ |
| S-cambia_decision-200000/1-in | Ingresan respecto de la regla original |  |  | ✔ |
| S-cambia_decision-200000/1-out | Dejan de cumplir respecto de la regla original | apify/crawlee-python,browser-use/browser-use,cloakhq/cloakbrowser,d4vinci/scrapling,lexiforest/curl_cffi,mherrmann/helium,scrapy/scrapy,seleniumbase/seleniumbase,unclecode/crawl4ai,vladkens/twscrape,yusufkaraaslan/skill_seekers | apify/crawlee-python,browser-use/browser-use,cloakhq/cloakbrowser,d4vinci/scrapling,lexiforest/curl_cffi,mherrmann/helium,scrapy/scrapy,seleniumbase/seleniumbase,unclecode/crawl4ai,vladkens/twscrape,yusufkaraaslan/skill_seekers | ✔ |
| S-cambia_decision-5000/6-n | Selección simulada con ≥5000 estrellas y ≥6 releases | 11 | 11 | ✔ |
| S-cambia_decision-5000/6-in | Ingresan respecto de la regla original |  |  | ✔ |
| S-cambia_decision-5000/6-out | Dejan de cumplir respecto de la regla original |  |  | ✔ |
| F1-kpi | Filtro estado = verificado: universo en KPI | 24 | 24 | ✔ |
| F1-tabla | Filtro estado = verificado: total en la tabla de detalle | 24 | 24 | ✔ |
| F2-kpi | Filtro estado = sin_paquete_pypi: universo en KPI | 20 | 20 | ✔ |
| F2-tabla | Filtro estado = sin_paquete_pypi: total en la tabla de detalle | 20 | 20 | ✔ |
| F3-kpi | Filtro banda < 2 mil: universo en KPI | 31 | 31 | ✔ |
| F3-tabla | Filtro banda < 2 mil: total en la tabla de detalle | 31 | 31 | ✔ |
| F4-kpi | Filtro banda 10 mil – 50 mil: universo en KPI | 7 | 7 | ✔ |
| F4-tabla | Filtro banda 10 mil – 50 mil: total en la tabla de detalle | 7 | 7 | ✔ |
| F5-kpi | Filtro resultado = seleccionado: universo en KPI | 10 | 10 | ✔ |
| F5-tabla | Filtro resultado = seleccionado: total en la tabla de detalle | 10 | 10 | ✔ |
| F6-kpi | Filtro texto 'scrapy': universo en KPI | 2 | 2 | ✔ |
| F6-tabla | Filtro texto 'scrapy': total en la tabla de detalle | 2 | 2 | ✔ |
| F7-kpi | Filtro verificado + banda 5 mil – 10 mil: universo en KPI | 5 | 5 | ✔ |
| F7-tabla | Filtro verificado + banda 5 mil – 10 mil: total en la tabla de detalle | 5 | 5 | ✔ |
| F8 | Barras apiladas: suma de segmentos = universo | 60 | 60 | ✔ |
| F9 | Histograma: suma de barras = evaluables | 24 | 24 | ✔ |
| F10 | Dispersión y barras ordenadas: puntos = evaluables | 24 | 24 | ✔ |
| V1 | Selección sin resultados: total 0 y respuesta correcta | 200/0 | 200/0 | ✔ |
| V2 | Selección sin resultados: KPI de universo en 0 sin error | 200/0 | 200/0 | ✔ |
| V3 | Escenario inexistente → error 404 | 404 | 404 | ✔ |
| V4 | Filtro inválido → error 422 | 422 | 422 | ✔ |
| V5 | Las simulaciones no modificaron los datos de PostgreSQL (checksum antes = después) | 2767159d84aed8ff4ac4d163f3496244 | 2767159d84aed8ff4ac4d163f3496244 | ✔ |

Códigos: K = indicadores clave por escenario · E = escenarios y comparación · S = simulador · F = filtros y gráficos · V = vacíos, errores e integridad.

## Comprobaciones de interfaz (manuales, con evidencia en capturas)
| Condición evaluada | Resultado esperado | Resultado observado | Evidencia |
|---|---|---|---|
| Cambiar al escenario 2 | KPI Seleccionados = 11 y variación +1 | 11 y +1 (+10 %) | `screenshots/06_comparacion_altera.png` |
| Simulador con 30.000 estrellas y 12 releases (escenario 2) | Selección simulada 4, original 11, salen 7 | 4 y 11; salen 7 | `screenshots/02_simulador_escenario2.png` |
| Clic en segmento «No cumple» de la banda < 2 mil | Filtros banda y resultado activos; universo 10 | Migas «< 2 mil › No cumple»; universo 10 | `screenshots/03_drill_down.png` |
| Clic en una fila de la tabla | Se abre el detalle con la regla evaluada | Detalle con ✓ en estrellas y releases | `screenshots/04_detalle_repositorio.png` |
| Escenario 3 en la comparación | Mensaje «La decisión se conserva» y 0 diferencias | Mensaje mostrado; 0 entran, 0 salen, 0 cambian | `screenshots/05_comparacion_conserva.png` |
| Buscar «zzzz» | Estado «Ningún repositorio coincide» sin errores | Estado vacío con botón Restablecer | `screenshots/07_sin_resultados.png` |
| Pantalla de 390 px | Sin desplazamiento horizontal de la página | Sin desborde | `screenshots/08_movil.png` |
