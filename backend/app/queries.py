"""Capa de procesamiento analítico: consultas SQL parametrizadas sobre PostgreSQL.

Tablas usadas (ver docs/indicadores.md):
  - resultado_integrado   granularidad: 1 fila = 1 repositorio por escenario (60 x 3)
  - parametros_escenario  umbrales ORIGINALES de la regla de decisión por escenario
  - metricas_etl          conteos del proceso ETL por escenario
  - escenario_info        metadatos de los escenarios (database/ajustes_dashboard.sql)

Regla de decisión (reto ETL): seleccionado = estado_union 'verificado'
  AND estrellas >= umbral_estrellas AND releases_12m >= umbral_releases.
Los umbrales del simulador llegan como PARÁMETROS de consulta: nunca se escribe en la base.
"""
from . import db

ESTADOS = ("verificado", "sin_paquete_pypi", "paquete_no_verificable")
RESULTADOS = ("seleccionado", "no_cumple", "no_evaluado")
BANDAS = ("< 2 mil", "2 mil – 5 mil", "5 mil – 10 mil", "10 mil – 50 mil", "≥ 50 mil")

# CTE común: clasifica cada repositorio del escenario con los umbrales EFECTIVOS (simulados u originales),
# calcula la prioridad y marca si habría sido seleccionado con los umbrales ORIGINALES.
CTE_BASE = """
WITH par AS (
    SELECT p.escenario, p.min_estrellas AS o_e, p.min_releases AS o_r,
           COALESCE(%(min_e)s::int, p.min_estrellas) AS s_e,
           COALESCE(%(min_r)s::int, p.min_releases) AS s_r
    FROM parametros_escenario p
    WHERE p.escenario = %(esc)s
), c AS (
    SELECT r.clave_github, r.url_repo, r.estrellas, r.estado_union, r.paquete_pypi,
           r.releases_total, r.releases_12m, r.dias_desde_ultimo, r.releases_por_mes,
           par.s_e, par.s_r, par.o_e, par.o_r,
           (r.estado_union = 'verificado') AS evaluable,
           CASE WHEN r.estrellas < 2000 THEN '< 2 mil'
                WHEN r.estrellas < 5000 THEN '2 mil – 5 mil'
                WHEN r.estrellas < 10000 THEN '5 mil – 10 mil'
                WHEN r.estrellas < 50000 THEN '10 mil – 50 mil'
                ELSE '≥ 50 mil' END AS banda_estrellas,
           (r.estrellas >= par.s_e) AS cumple_estrellas,
           CASE WHEN r.estado_union = 'verificado' THEN r.releases_12m >= par.s_r END AS cumple_releases,
           (r.estado_union = 'verificado' AND r.estrellas >= par.o_e AND r.releases_12m >= par.o_r) AS sel_original
    FROM resultado_integrado r
    JOIN par ON par.escenario = r.escenario
), k AS (
    SELECT c.*,
           CASE WHEN NOT c.evaluable THEN 'no_evaluado'
                WHEN c.cumple_estrellas AND c.cumple_releases THEN 'seleccionado'
                ELSE 'no_cumple' END AS resultado
    FROM c
), z AS (
    SELECT k.*,
           CASE WHEN k.resultado = 'seleccionado' THEN
                ROW_NUMBER() OVER (PARTITION BY k.resultado
                                   ORDER BY k.estrellas DESC, k.releases_12m DESC, k.clave_github ASC)
           END AS orden_prioridad,
           CASE WHEN k.sel_original THEN
                ROW_NUMBER() OVER (PARTITION BY k.sel_original
                                   ORDER BY k.estrellas DESC, k.releases_12m DESC, k.clave_github ASC)
           END AS orden_original
    FROM k
)
"""

# Filtro dice (se aplica sobre z; la prioridad ya se calculó sobre TODO el escenario)
FILTRO = """
WHERE (%(estado)s::text IS NULL OR estado_union = %(estado)s::text)
  AND (%(banda)s::text IS NULL OR banda_estrellas = %(banda)s::text)
  AND (%(resultado)s::text IS NULL OR resultado = %(resultado)s::text)
  AND (%(q)s::text IS NULL OR clave_github ILIKE %(q)s::text ESCAPE '\\'
       OR COALESCE(paquete_pypi, '') ILIKE %(q)s::text ESCAPE '\\')
"""

COLUMNAS = """clave_github, url_repo, estrellas, estado_union, paquete_pypi, releases_total, releases_12m,
       dias_desde_ultimo, releases_por_mes, banda_estrellas, resultado, cumple_estrellas, cumple_releases,
       orden_prioridad, sel_original, orden_original"""


def _escape_like(texto: str) -> str:
    return texto.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def parametros(f) -> dict:
    """Convierte el objeto de filtros en parámetros SQL."""
    q = f.q.strip() if f.q and f.q.strip() else None
    return {
        "esc": f.escenario, "min_e": f.min_estrellas, "min_r": f.min_releases,
        "estado": f.estado, "banda": f.banda, "resultado": f.resultado,
        "q": f"%{_escape_like(q)}%" if q else None,
    }


# ----------------------------------------------------------------------------------------------
def escenarios() -> list[dict]:
    return db.consultar("""
        SELECT i.escenario, i.orden, i.nombre, i.tipo, i.descripcion, i.registro_afectado, i.cambio_aplicado,
               p.min_estrellas, p.min_releases, p.ventana_dias, p.fecha_referencia,
               m.fichas_crudas, m.duplicados_detectados, m.repos_unicos, m.union_verificada,
               m.sin_paquete_pypi, m.paquete_no_verificable, m.filas_resultado
        FROM escenario_info i
        JOIN parametros_escenario p USING (escenario)
        JOIN metricas_etl m USING (escenario)
        ORDER BY i.orden""")


def umbrales_efectivos(f) -> tuple[int, int]:
    fila = db.consultar_uno("""
        SELECT COALESCE(%(min_e)s::int, min_estrellas) AS e, COALESCE(%(min_r)s::int, min_releases) AS r
        FROM parametros_escenario WHERE escenario = %(esc)s""",
                            {"esc": f.escenario, "min_e": f.min_estrellas, "min_r": f.min_releases})
    return fila["e"], fila["r"]


def kpis(f, p: dict, s_e: int, s_r: int) -> dict:
    fila = db.consultar_uno(CTE_BASE + f"""
        SELECT COUNT(*) AS universo,
               COUNT(*) FILTER (WHERE evaluable) AS evaluables,
               COUNT(*) FILTER (WHERE resultado = 'seleccionado') AS seleccionados,
               COUNT(*) FILTER (WHERE sel_original) AS seleccionados_originales,
               ROUND(100.0 * COUNT(*) FILTER (WHERE resultado = 'seleccionado')
                     / NULLIF(COUNT(*) FILTER (WHERE evaluable), 0), 1) AS cumplimiento_pct,
               PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY releases_12m)
                     FILTER (WHERE resultado = 'seleccionado') AS mediana_releases_sel,
               PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY estrellas)
                     FILTER (WHERE resultado = 'seleccionado') AS mediana_estrellas_sel
        FROM z {FILTRO}""", p)
    # Referencia de comparación: escenario base con los MISMOS umbrales y filtros
    if f.escenario == "base":
        base_sel = fila["seleccionados"]
    else:
        pb = dict(p, esc="base", min_e=s_e, min_r=s_r)
        base_sel = db.consultar_uno(CTE_BASE + f"""
            SELECT COUNT(*) FILTER (WHERE resultado = 'seleccionado') AS n FROM z {FILTRO}""", pb)["n"]
    fila["seleccionados_base"] = base_sel
    fila["variacion_vs_base"] = fila["seleccionados"] - base_sel
    fila["variacion_vs_base_pct"] = (round(100.0 * (fila["seleccionados"] - base_sel) / base_sel, 1)
                                     if base_sel else None)
    return fila


def puntos(p: dict) -> list[dict]:
    """Repositorios evaluables (con releases) para ranking y dispersión."""
    return db.consultar(CTE_BASE + f"SELECT {COLUMNAS} FROM z {FILTRO} AND evaluable "
                                   "ORDER BY estrellas DESC, clave_github", p)


def composicion(p: dict) -> list[dict]:
    return db.consultar(CTE_BASE + f"""
        SELECT banda_estrellas AS banda, resultado, COUNT(*) AS n
        FROM z {FILTRO} GROUP BY banda_estrellas, resultado""", p)


def histograma(p: dict) -> list[dict]:
    return db.consultar(CTE_BASE + f"""
        SELECT CASE WHEN releases_12m = 0 THEN '0'
                    WHEN releases_12m <= 2 THEN '1 – 2'
                    WHEN releases_12m <= 5 THEN '3 – 5'
                    WHEN releases_12m <= 8 THEN '6 – 8'
                    WHEN releases_12m <= 12 THEN '9 – 12'
                    WHEN releases_12m <= 24 THEN '13 – 24'
                    ELSE '25 o más' END AS rango,
               resultado, COUNT(*) AS n
        FROM z {FILTRO} AND evaluable GROUP BY 1, resultado""", p)


def frontera(p: dict) -> dict:
    """Casos cercanos al umbral: fallan por una sola condición, o la cumplen por muy poco."""
    casi = db.consultar(CTE_BASE + f"""
        SELECT clave_github, estrellas, releases_12m, s_e, s_r,
               CASE WHEN NOT cumple_estrellas THEN 'estrellas' ELSE 'releases' END AS falla_en,
               GREATEST(s_e - estrellas, 0) AS faltan_estrellas,
               GREATEST(s_r - releases_12m, 0) AS faltan_releases
        FROM z {FILTRO} AND resultado = 'no_cumple' AND (cumple_estrellas <> cumple_releases)
        ORDER BY CASE WHEN NOT cumple_estrellas THEN (s_e - estrellas)::numeric / NULLIF(s_e, 0)
                      ELSE (s_r - releases_12m)::numeric / NULLIF(s_r, 0) END ASC
        LIMIT 5""", p)
    justos = db.consultar(CTE_BASE + f"""
        SELECT clave_github, estrellas, releases_12m, s_e, s_r, orden_prioridad
        FROM z {FILTRO} AND resultado = 'seleccionado'
          AND (releases_12m <= s_r + 1 OR estrellas <= s_e * 1.1)
        ORDER BY releases_12m - s_r, estrellas - s_e LIMIT 5""", p)
    return {"casi_cumplen": casi, "cumplen_por_poco": justos}


def simulacion(f, p: dict) -> dict:
    """Compara la selección con umbrales efectivos vs. originales (sobre TODO el escenario, sin filtros)."""
    pp = dict(p, estado=None, banda=None, resultado=None, q=None)
    cambios = db.consultar(CTE_BASE + """
        SELECT clave_github, estrellas, releases_12m, orden_original, orden_prioridad,
               CASE WHEN resultado = 'seleccionado' AND NOT sel_original THEN 'ingresa'
                    WHEN resultado <> 'seleccionado' AND sel_original THEN 'sale'
                    ELSE 'cambia_posicion' END AS cambio
        FROM z
        WHERE (resultado = 'seleccionado') <> sel_original
           OR (resultado = 'seleccionado' AND orden_prioridad <> orden_original)
        ORDER BY COALESCE(orden_prioridad, 999), orden_original""", pp)
    tot = db.consultar_uno(CTE_BASE + """
        SELECT COUNT(*) FILTER (WHERE sel_original) AS originales,
               COUNT(*) FILTER (WHERE resultado = 'seleccionado') AS simulados,
               MAX(o_e) AS o_e, MAX(o_r) AS o_r, MAX(s_e) AS s_e, MAX(s_r) AS s_r
        FROM z""", pp)
    tot["modificada"] = (tot["o_e"], tot["o_r"]) != (tot["s_e"], tot["s_r"])
    tot["ingresan"] = [c for c in cambios if c["cambio"] == "ingresa"]
    tot["salen"] = [c for c in cambios if c["cambio"] == "sale"]
    tot["cambian_posicion"] = [c for c in cambios if c["cambio"] == "cambia_posicion"]
    return tot


def entidades(p: dict, orden: str, direccion: str, limite: int, desplazamiento: int) -> dict:
    columnas_orden = {
        "prioridad": "orden_prioridad", "estrellas": "estrellas", "releases": "releases_12m",
        "dias": "dias_desde_ultimo", "nombre": "clave_github", "resultado": "resultado",
    }
    col = columnas_orden[orden]
    sentido = "DESC" if direccion == "desc" else "ASC"
    filas = db.consultar(CTE_BASE + f"""
        SELECT {COLUMNAS}, COUNT(*) OVER () AS total
        FROM z {FILTRO}
        ORDER BY {col} {sentido} NULLS LAST, estrellas DESC, clave_github ASC
        LIMIT %(limite)s OFFSET %(desplazamiento)s""",
                       dict(p, limite=limite, desplazamiento=desplazamiento))
    if not filas and desplazamiento > 0:
        total = db.consultar_uno(CTE_BASE + f"SELECT COUNT(*) AS n FROM z {FILTRO}", p)["n"]
    else:
        total = filas[0]["total"] if filas else 0
    for fila in filas:
        fila.pop("total", None)
    return {"total": total, "filas": filas}


def entidad(clave: str, f, p: dict) -> dict | None:
    """Detalle de un repositorio: su evaluación en el escenario activo y su posición en los tres escenarios."""
    pp = dict(p, estado=None, banda=None, resultado=None, q=None)
    fila = db.consultar_uno(CTE_BASE + f"SELECT {COLUMNAS} FROM z WHERE clave_github = %(clave)s",
                            dict(pp, clave=clave))
    if not fila:
        return None
    s_e, s_r = umbrales_efectivos(f)
    fila["umbral_estrellas"], fila["umbral_releases"] = s_e, s_r
    por_escenario = []
    for esc in escenarios():
        pe = dict(pp, esc=esc["escenario"], min_e=s_e, min_r=s_r, clave=clave)
        e = db.consultar_uno(CTE_BASE + "SELECT estrellas, releases_12m, resultado, orden_prioridad "
                                        "FROM z WHERE clave_github = %(clave)s", pe)
        por_escenario.append({"escenario": esc["escenario"], "nombre": esc["nombre"], **(e or {})})
    fila["por_escenario"] = por_escenario
    return fila


def comparacion(base: str, variante: str, min_e: int | None, min_r: int | None) -> dict:
    """Compara el escenario base contra una variante (escenarios independientes: nunca se suman)."""
    def lista(esc):
        pe = {"esc": esc, "min_e": min_e, "min_r": min_r, "estado": None, "banda": None,
              "resultado": None, "q": None}
        return {r["clave_github"]: r for r in db.consultar(
            CTE_BASE + "SELECT clave_github, estrellas, releases_12m, estado_union, resultado, orden_prioridad "
                       "FROM z", pe)}
    b, v = lista(base), lista(variante)
    claves = sorted(set(b) | set(v))
    sel_b = {k for k, r in b.items() if r["resultado"] == "seleccionado"}
    sel_v = {k for k, r in v.items() if r["resultado"] == "seleccionado"}
    entran = [k for k in sel_v - sel_b]
    salen = [k for k in sel_b - sel_v]
    cambian = [k for k in sel_b & sel_v if b[k]["orden_prioridad"] != v[k]["orden_prioridad"]]
    datos_distintos = [k for k in claves if k in b and k in v and (
        b[k]["estrellas"] != v[k]["estrellas"] or b[k]["releases_12m"] != v[k]["releases_12m"]
        or b[k]["estado_union"] != v[k]["estado_union"])]

    def detalle(k, motivo):
        rb, rv = b.get(k, {}), v.get(k, {})
        return {"entidad": k, "motivo": motivo,
                "estrellas_base": rb.get("estrellas"), "estrellas_variante": rv.get("estrellas"),
                "releases_base": rb.get("releases_12m"), "releases_variante": rv.get("releases_12m"),
                "posicion_base": rb.get("orden_prioridad"), "posicion_variante": rv.get("orden_prioridad")}

    afectadas = ([detalle(k, "entra") for k in sorted(entran, key=lambda x: v[x]["orden_prioridad"])]
                 + [detalle(k, "sale") for k in sorted(salen, key=lambda x: b[x]["orden_prioridad"])]
                 + [detalle(k, "cambia_posicion") for k in sorted(cambian, key=lambda x: v[x]["orden_prioridad"])])
    pendientes = [k for k in datos_distintos if k not in {a["entidad"] for a in afectadas}]
    afectadas += [detalle(k, "dato_modificado_sin_efecto") for k in pendientes]
    # pendiente de ranking (slope chart): entidades seleccionadas en alguno de los dos escenarios
    ranking = [{"entidad": k, "posicion_base": b.get(k, {}).get("orden_prioridad"),
                "posicion_variante": v.get(k, {}).get("orden_prioridad"),
                "cambia": k in entran or k in salen or k in cambian}
               for k in sorted(sel_b | sel_v, key=lambda x: (v.get(x, {}).get("orden_prioridad") or 999))]
    m = {r["escenario"]: r for r in db.consultar("SELECT * FROM metricas_etl WHERE escenario IN (%(a)s, %(b)s)",
                                                 {"a": base, "b": variante})}
    return {
        "base": base, "variante": variante,
        "seleccionados_base": len(sel_b), "seleccionados_variante": len(sel_v),
        "entran": len(entran), "salen": len(salen), "cambian_posicion": len(cambian),
        "datos_modificados": len(datos_distintos),
        "decision_conservada": not (entran or salen or cambian),
        "valores_identicos": not datos_distintos,
        "afectadas": afectadas, "ranking": ranking,
        "metricas": {"base": m.get(base), "variante": m.get(variante)},
    }

HIST_RANGOS = ("0", "1 – 2", "3 – 5", "6 – 8", "9 – 12", "13 – 24", "25 o más")
