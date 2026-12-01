-- ============================================================================
-- Validaciones SQL INDEPENDIENTES del dashboard (ejecutar en pgAdmin sobre reto_etl)
-- Condiciones equivalentes a las del dashboard, escritas SIN reutilizar el SQL del backend.
-- Umbrales originales del ETL: 5000 estrellas y 6 releases en 12 meses.
-- ============================================================================

-- V1-V3 · Universo, evaluables y seleccionados por escenario
SELECT escenario,
       COUNT(*)                                                    AS universo,
       COUNT(*) FILTER (WHERE estado_union = 'verificado')         AS evaluables,
       COUNT(*) FILTER (WHERE estado_union = 'verificado'
                          AND estrellas >= 5000 AND releases_12m >= 6) AS seleccionados
FROM resultado_integrado GROUP BY escenario ORDER BY escenario;
-- Esperado: base 60/24/10 · cambia_decision 60/24/11 · conserva_decision 60/24/10

-- V4 · Cumplimiento (%) = seleccionados / evaluables
SELECT escenario,
       ROUND(100.0 * COUNT(*) FILTER (WHERE estrellas >= 5000 AND releases_12m >= 6)
             / COUNT(*), 1) AS cumplimiento_pct
FROM resultado_integrado WHERE estado_union = 'verificado' GROUP BY escenario ORDER BY escenario;

-- V5 · Mediana de releases en 12 meses de los seleccionados
SELECT escenario, PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY releases_12m) AS mediana_releases
FROM resultado_integrado
WHERE estado_union = 'verificado' AND estrellas >= 5000 AND releases_12m >= 6
GROUP BY escenario ORDER BY escenario;

-- V6 · Variación vs. base (seleccionados del escenario − seleccionados de base)
SELECT e.escenario, e.n - b.n AS variacion_vs_base
FROM (SELECT escenario, COUNT(*) n FROM resultado_integrado
      WHERE estado_union = 'verificado' AND estrellas >= 5000 AND releases_12m >= 6 GROUP BY escenario) e,
     (SELECT COUNT(*) n FROM resultado_integrado WHERE escenario = 'base'
      AND estado_union = 'verificado' AND estrellas >= 5000 AND releases_12m >= 6) b
ORDER BY e.escenario;

-- V7 · Escenario 2: ¿quién entra / sale respecto del base? (operaciones de conjuntos)
SELECT 'entra' AS efecto, clave_github FROM (
  SELECT clave_github FROM resultado_integrado WHERE escenario = 'cambia_decision'
    AND estado_union = 'verificado' AND estrellas >= 5000 AND releases_12m >= 6
  EXCEPT
  SELECT clave_github FROM resultado_integrado WHERE escenario = 'base'
    AND estado_union = 'verificado' AND estrellas >= 5000 AND releases_12m >= 6) x
UNION ALL
SELECT 'sale', clave_github FROM (
  SELECT clave_github FROM resultado_integrado WHERE escenario = 'base'
    AND estado_union = 'verificado' AND estrellas >= 5000 AND releases_12m >= 6
  EXCEPT
  SELECT clave_github FROM resultado_integrado WHERE escenario = 'cambia_decision'
    AND estado_union = 'verificado' AND estrellas >= 5000 AND releases_12m >= 6) y;
-- Esperado: entra → vladkens/twscrape (9.000 estrellas); no sale nadie.

-- V8 · Escenario 3: la lista debe ser idéntica al base (0 filas) y sin valores distintos (0 filas)
SELECT clave_github FROM (
  (SELECT clave_github FROM resultado_integrado WHERE escenario='conserva_decision' AND estado_union='verificado' AND estrellas>=5000 AND releases_12m>=6
   EXCEPT SELECT clave_github FROM resultado_integrado WHERE escenario='base' AND estado_union='verificado' AND estrellas>=5000 AND releases_12m>=6)
  UNION ALL
  (SELECT clave_github FROM resultado_integrado WHERE escenario='base' AND estado_union='verificado' AND estrellas>=5000 AND releases_12m>=6
   EXCEPT SELECT clave_github FROM resultado_integrado WHERE escenario='conserva_decision' AND estado_union='verificado' AND estrellas>=5000 AND releases_12m>=6)) z;
SELECT b.clave_github FROM resultado_integrado b JOIN resultado_integrado c USING (clave_github)
WHERE b.escenario='base' AND c.escenario='conserva_decision'
  AND (b.estrellas IS DISTINCT FROM c.estrellas OR b.releases_12m IS DISTINCT FROM c.releases_12m);

-- V9 · Simulador: mismo cálculo con umbrales distintos (ejemplo 3000 estrellas / 12 releases)
SELECT escenario, COUNT(*) AS seleccion_simulada
FROM resultado_integrado
WHERE estado_union = 'verificado' AND estrellas >= 3000 AND releases_12m >= 12
GROUP BY escenario ORDER BY escenario;
-- Esperado: base 8 · cambia_decision 8 · conserva_decision 8

-- V10 · Filtros: estado de unión, banda de estrellas y búsqueda de texto (escenario base)
SELECT estado_union, COUNT(*) FROM resultado_integrado WHERE escenario='base' GROUP BY 1 ORDER BY 1;
SELECT COUNT(*) AS menos_de_2mil FROM resultado_integrado WHERE escenario='base' AND estrellas < 2000;
SELECT COUNT(*) AS busca_scrapy FROM resultado_integrado
WHERE escenario='base' AND (clave_github ILIKE '%scrapy%' OR COALESCE(paquete_pypi,'') ILIKE '%scrapy%');

-- V11 · Selección sin resultados (debe devolver 0)
SELECT COUNT(*) AS sin_resultados FROM resultado_integrado WHERE escenario='base' AND clave_github ILIKE '%zzzz%';
