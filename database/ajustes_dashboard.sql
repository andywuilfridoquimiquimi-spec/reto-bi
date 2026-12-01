-- ============================================================================
-- Ajustes para la explotación analítica del dashboard (se ejecuta DESPUÉS de datos.sql)
-- No modifica los datos del reto ETL: solo agrega metadatos de escenarios y una vista
-- de referencia con la regla de decisión ORIGINAL.
-- ============================================================================

-- 1) Metadatos de los tres escenarios (definidos en el reto ETL)
CREATE TABLE IF NOT EXISTS escenario_info (
    escenario         text PRIMARY KEY REFERENCES parametros_escenario (escenario),
    orden             smallint NOT NULL,
    nombre            text NOT NULL,
    tipo              text NOT NULL CHECK (tipo IN ('base', 'altera', 'conserva')),
    descripcion       text NOT NULL,
    registro_afectado text,
    cambio_aplicado   text
);

INSERT INTO escenario_info (escenario, orden, nombre, tipo, descripcion, registro_afectado, cambio_aplicado) VALUES
 ('base', 1, 'Base', 'base',
  'Resultados de las fuentes originales (GitHub Topics + PyPI) con la regla de decisión inicial.',
  NULL, NULL),
 ('cambia_decision', 2, 'Cambio que altera la decisión', 'altera',
  'Copia modificada del HTML: se cambia un dato de entrada y se ejecuta el mismo ETL.',
  'vladkens/twscrape', 'Estrellas de la ficha: 2.976 → 9.000'),
 ('conserva_decision', 3, 'Cambio que conserva la decisión', 'conserva',
  'Copia modificada del HTML: se duplica una ficha real y el ETL debe limpiarla.',
  'scrapy/scrapy', 'Ficha duplicada en el HTML (61 fichas crudas → 60 repositorios únicos)')
ON CONFLICT (escenario) DO NOTHING;

-- 2) Vista de referencia: clasificación con la regla ORIGINAL de cada escenario
--    Regla: estado_union = 'verificado' AND estrellas >= min_estrellas AND releases_12m >= min_releases
--    Prioridad: más estrellas primero; desempate por más releases_12m y luego por clave_github.
CREATE OR REPLACE VIEW v_resultado_original AS
WITH clasificado AS (
    SELECT r.*,
           p.min_estrellas,
           p.min_releases,
           (r.estado_union = 'verificado'
            AND r.estrellas >= p.min_estrellas
            AND r.releases_12m >= p.min_releases) AS seleccionado
    FROM resultado_integrado r
    JOIN parametros_escenario p USING (escenario)
)
SELECT c.*,
       CASE WHEN c.seleccionado THEN
            ROW_NUMBER() OVER (PARTITION BY c.escenario, c.seleccionado
                               ORDER BY c.estrellas DESC, c.releases_12m DESC, c.clave_github ASC)
       END AS orden_prioridad
FROM clasificado c;

COMMENT ON VIEW v_resultado_original IS
  'Una fila por repositorio y escenario, con la clasificación según los umbrales originales del reto ETL.';

-- 3) Índice de apoyo para las consultas del dashboard
CREATE INDEX IF NOT EXISTS idx_resultado_estado ON resultado_integrado (escenario, estado_union);
