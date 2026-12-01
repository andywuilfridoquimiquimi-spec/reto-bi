"""Validación automática: compara lo que muestra la API/dashboard con consultas SQL independientes.

Uso (desde la carpeta del proyecto, con el entorno virtual activo y las variables DB_* definidas):
    python scripts/validar_dashboard.py
Requiere la API en marcha (API_URL, por defecto http://localhost:8000). Genera docs/validaciones.md.
"""
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

import psycopg

API = os.environ.get("API_URL", "http://localhost:8000")
CON = psycopg.connect(
    host=os.environ.get("DB_HOST", "localhost"), port=os.environ.get("DB_PORT", "5432"),
    dbname=os.environ.get("DB_NAME", "reto_etl"), user=os.environ.get("DB_USER", "postgres"),
    password=os.environ.get("DB_PASSWORD", ""), autocommit=True,
)
ESCENARIOS = ["base", "cambia_decision", "conserva_decision"]
FILAS = []


def api(ruta, **params):
    qs = urllib.parse.urlencode({k: v for k, v in params.items() if v is not None})
    try:
        with urllib.request.urlopen(f"{API}/api{ruta}?{qs}", timeout=20) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def sql(consulta, *args):
    return CON.execute(consulta, args or None).fetchall()


def uno(consulta, *args):
    return sql(consulta, *args)[0][0]


def chequear(codigo, condicion, esperado, observado, tol=0.0):
    try:
        ok = abs(float(esperado) - float(observado)) <= tol
    except (TypeError, ValueError):
        ok = esperado == observado
    FILAS.append((codigo, condicion, esperado, observado, ok))


def umbrales(esc):
    return sql("SELECT min_estrellas, min_releases FROM parametros_escenario WHERE escenario=%s", esc)[0]


def seleccion(esc, e, r):
    """Repositorios seleccionados con orden de prioridad calculado en Python (sin reutilizar SQL del backend)."""
    filas = sql("""SELECT clave_github, estrellas, releases_12m FROM resultado_integrado
                   WHERE escenario=%s AND estado_union='verificado' AND estrellas>=%s AND releases_12m>=%s""", esc, e, r)
    filas.sort(key=lambda f: (-f[1], -f[2], f[0]))
    return {f[0]: i + 1 for i, f in enumerate(filas)}


def checksum():
    return uno("SELECT md5(string_agg(t::text, '|' ORDER BY escenario, clave_github)) FROM resultado_integrado t")


antes = checksum()

# --- 1. Cinco (seis) indicadores por escenario ---------------------------------------------------
base_e, base_r = umbrales("base")
sel_base = len(seleccion("base", base_e, base_r))
for esc in ESCENARIOS:
    e, r = umbrales(esc)
    k = api("/panel", escenario=esc)[1]["kpis"]
    universo = uno("SELECT COUNT(*) FROM resultado_integrado WHERE escenario=%s", esc)
    evaluables = uno("SELECT COUNT(*) FROM resultado_integrado WHERE escenario=%s AND estado_union='verificado'", esc)
    sel = len(seleccion(esc, e, r))
    mediana = uno("""SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY releases_12m) FROM resultado_integrado
                     WHERE escenario=%s AND estado_union='verificado' AND estrellas>=%s AND releases_12m>=%s""", esc, e, r)
    chequear(f"K1-{esc}", "Repositorios en el universo", universo, k["universo"])
    chequear(f"K2-{esc}", "Evaluables con PyPI", evaluables, k["evaluables"])
    chequear(f"K3-{esc}", "Seleccionados con la regla original", sel, k["seleccionados"])
    chequear(f"K4-{esc}", "Cumplimiento (%)", round(100.0 * sel / evaluables, 1), k["cumplimiento_pct"], 0.05)
    chequear(f"K5-{esc}", "Mediana de releases (12 m) de seleccionados", float(mediana), k["mediana_releases_sel"], 0.01)
    chequear(f"K6-{esc}", "Variación vs. base", sel - sel_base, k["variacion_vs_base"])

# --- 2. Escenarios contra el resultado esperado del ETL --------------------------------------------
for esc, n in zip(ESCENARIOS, (10, 11, 10)):
    chequear(f"E1-{esc}", "Seleccionados esperados por el ETL", n, api("/panel", escenario=esc)[1]["kpis"]["seleccionados"])
b = seleccion("base", base_e, base_r)
for variante in ("cambia_decision", "conserva_decision"):
    e, r = umbrales(variante)
    v = seleccion(variante, e, r)
    c = api("/comparacion", variante=variante)[1]
    chequear(f"E2-{variante}", "Entidades que entran (SQL: conjunto variante − base)", len(set(v) - set(b)), c["entran"])
    chequear(f"E3-{variante}", "Entidades que salen (SQL: conjunto base − variante)", len(set(b) - set(v)), c["salen"])
    movidas = sum(1 for k in set(b) & set(v) if b[k] != v[k])
    chequear(f"E4-{variante}", "Entidades que cambian de posición", movidas, c["cambian_posicion"])
    distintos = uno("""SELECT COUNT(*) FROM resultado_integrado x JOIN resultado_integrado y USING (clave_github)
                       WHERE x.escenario='base' AND y.escenario=%s
                       AND (x.estrellas IS DISTINCT FROM y.estrellas OR x.releases_12m IS DISTINCT FROM y.releases_12m)""", variante)
    chequear(f"E5-{variante}", "Repositorios con valores distintos al base", distintos, c["datos_modificados"])
entran = [a["entidad"] for a in api("/comparacion", variante="cambia_decision")[1]["afectadas"] if a["motivo"] == "entra"]
chequear("E6", "Escenario 2: entra vladkens/twscrape con 9.000 estrellas", "vladkens/twscrape", ",".join(entran))
chequear("E7", "Escenario 3: la decisión se conserva (misma lista, orden y valores)", True,
         api("/comparacion", variante="conserva_decision")[1]["decision_conservada"])
met = api("/comparacion", variante="conserva_decision")[1]["metricas"]["variante"]
chequear("E8", "Escenario 3: 61 fichas crudas → 60 únicas (1 duplicado)", "61→60/1", f"{met['fichas_crudas']}→{met['repos_unicos']}/{met['duplicados_detectados']}")

# --- 3. Simulador: parámetros distintos contra SQL equivalente ------------------------------------
for esc in ("base", "cambia_decision"):
    e0, r0 = umbrales(esc)
    original = seleccion(esc, e0, r0)
    for (e, r) in ((3000, 12), (30000, 12), (0, 0), (200000, 1), (5000, 6)):
        sim = seleccion(esc, e, r)
        s = api("/panel", escenario=esc, min_estrellas=e, min_releases=r)[1]["simulacion"]
        tag = f"S-{esc}-{e}/{r}"
        chequear(tag + "-n", f"Selección simulada con ≥{e} estrellas y ≥{r} releases", len(sim), s["simulados"])
        chequear(tag + "-in", "Ingresan respecto de la regla original", ",".join(sorted(set(sim) - set(original))),
                 ",".join(sorted(x["clave_github"] for x in s["ingresan"])))
        chequear(tag + "-out", "Dejan de cumplir respecto de la regla original", ",".join(sorted(set(original) - set(sim))),
                 ",".join(sorted(x["clave_github"] for x in s["salen"])))

# --- 4. Filtros y visualizaciones relacionadas -----------------------------------------------------
def n(consulta, *a):
    return uno(consulta, *a)

casos = [
    ("estado = verificado", {"estado": "verificado"}, "SELECT COUNT(*) FROM resultado_integrado WHERE escenario='base' AND estado_union='verificado'"),
    ("estado = sin_paquete_pypi", {"estado": "sin_paquete_pypi"}, "SELECT COUNT(*) FROM resultado_integrado WHERE escenario='base' AND estado_union='sin_paquete_pypi'"),
    ("banda < 2 mil", {"banda": "< 2 mil"}, "SELECT COUNT(*) FROM resultado_integrado WHERE escenario='base' AND estrellas < 2000"),
    ("banda 10 mil – 50 mil", {"banda": "10 mil – 50 mil"}, "SELECT COUNT(*) FROM resultado_integrado WHERE escenario='base' AND estrellas >= 10000 AND estrellas < 50000"),
    ("resultado = seleccionado", {"resultado": "seleccionado"}, "SELECT COUNT(*) FROM resultado_integrado WHERE escenario='base' AND estado_union='verificado' AND estrellas>=5000 AND releases_12m>=6"),
    ("texto 'scrapy'", {"q": "scrapy"}, "SELECT COUNT(*) FROM resultado_integrado WHERE escenario='base' AND (clave_github ILIKE '%scrapy%' OR COALESCE(paquete_pypi,'') ILIKE '%scrapy%')"),
    ("verificado + banda 5 mil – 10 mil", {"estado": "verificado", "banda": "5 mil – 10 mil"}, "SELECT COUNT(*) FROM resultado_integrado WHERE escenario='base' AND estado_union='verificado' AND estrellas>=5000 AND estrellas<10000"),
]
for i, (nombre, filtro, consulta) in enumerate(casos, 1):
    esperado = n(consulta)
    chequear(f"F{i}-kpi", f"Filtro {nombre}: universo en KPI", esperado, api("/panel", escenario="base", **filtro)[1]["kpis"]["universo"])
    chequear(f"F{i}-tabla", f"Filtro {nombre}: total en la tabla de detalle", esperado, api("/entidades", escenario="base", **filtro)[1]["total"])
comp = api("/panel", escenario="base")[1]["composicion"]["filas"]
chequear("F8", "Barras apiladas: suma de segmentos = universo", 60, sum(f["n"] for f in comp))
hist = api("/panel", escenario="base")[1]["histograma"]["filas"]
chequear("F9", "Histograma: suma de barras = evaluables", 24, sum(f["n"] for f in hist))
puntos = api("/panel", escenario="base")[1]["puntos"]
chequear("F10", "Dispersión y barras ordenadas: puntos = evaluables", 24, len(puntos))

# --- 5. Selección sin resultados, errores y datos intactos ----------------------------------------
st, vacio = api("/entidades", escenario="base", q="zzzz")
chequear("V1", "Selección sin resultados: total 0 y respuesta correcta", "200/0", f"{st}/{vacio['total']}")
st, pv = api("/panel", escenario="base", q="zzzz")
chequear("V2", "Selección sin resultados: KPI de universo en 0 sin error", "200/0", f"{st}/{pv['kpis']['universo']}")
chequear("V3", "Escenario inexistente → error 404", 404, api("/panel", escenario="xx")[0])
chequear("V4", "Filtro inválido → error 422", 422, api("/panel", estado="otro")[0])
chequear("V5", "Las simulaciones no modificaron los datos de PostgreSQL (checksum antes = después)", antes, checksum())

# --- Informe -------------------------------------------------------------------------------------
total, ok = len(FILAS), sum(1 for f in FILAS if f[4])
print(f"{ok}/{total} verificaciones correctas")
for f in FILAS:
    if not f[4]:
        print("FALLA:", f[:4])

doc = Path(__file__).resolve().parent.parent / "docs" / "validaciones.md"
doc.parent.mkdir(exist_ok=True)
celda = lambda x: str(x).replace("|", "\\|").replace("\n", " ")
lineas = [
    "# Validación de resultados", "",
    f"Verificación automática ejecutada el {datetime.now():%d/%m/%Y %H:%M}: **{ok} de {total} comprobaciones correctas**.", "",
    "## Método",
    "- El **resultado esperado** sale de consultas SQL independientes sobre PostgreSQL (`database/validaciones.sql` y `scripts/validar_dashboard.py`), "
    "escritas con otra formulación que las del backend (conteos con `FILTER`, operaciones de conjuntos `EXCEPT`, prioridad calculada fuera del SQL).",
    "- El **resultado observado** es lo que devuelve la API que alimenta el dashboard con los mismos escenarios, filtros y umbrales.",
    "- Para repetir la verificación: `python scripts/validar_dashboard.py` (API encendida, variables `DB_*` definidas). El script regenera este archivo.", "",
    "## Evidencia automática",
    "| Código | Condición evaluada | Resultado esperado (SQL) | Resultado observado (dashboard/API) | Estado |", "|---|---|---|---|---|",
]
for cod, cond, esp, obs, bien in FILAS:
    lineas.append(f"| {cod} | {celda(cond)} | {celda(esp)} | {celda(obs)} | {'✔' if bien else '✘'} |")
lineas += ["", "Códigos: K = indicadores clave por escenario · E = escenarios y comparación · S = simulador · F = filtros y gráficos · V = vacíos, errores e integridad.", "",
           "## Comprobaciones de interfaz (manuales, con evidencia en capturas)",
           "| Condición evaluada | Resultado esperado | Resultado observado | Evidencia |", "|---|---|---|---|",
           "| Cambiar al escenario 2 | KPI Seleccionados = 11 y variación +1 | 11 y +1 (+10 %) | `screenshots/06_comparacion_altera.png` |",
           "| Simulador con 30.000 estrellas y 12 releases (escenario 2) | Selección simulada 4, original 11, salen 7 | 4 y 11; salen 7 | `screenshots/02_simulador_escenario2.png` |",
           "| Clic en segmento «No cumple» de la banda < 2 mil | Filtros banda y resultado activos; universo 10 | Migas «< 2 mil › No cumple»; universo 10 | `screenshots/03_drill_down.png` |",
           "| Clic en una fila de la tabla | Se abre el detalle con la regla evaluada | Detalle con ✓ en estrellas y releases | `screenshots/04_detalle_repositorio.png` |",
           "| Escenario 3 en la comparación | Mensaje «La decisión se conserva» y 0 diferencias | Mensaje mostrado; 0 entran, 0 salen, 0 cambian | `screenshots/05_comparacion_conserva.png` |",
           "| Buscar «zzzz» | Estado «Ningún repositorio coincide» sin errores | Estado vacío con botón Restablecer | `screenshots/07_sin_resultados.png` |",
           "| Pantalla de 390 px | Sin desplazamiento horizontal de la página | Sin desborde | `screenshots/08_movil.png` |", ""]
doc.write_text("\n".join(lineas), encoding="utf-8")
print("Informe escrito en", doc)
sys.exit(0 if ok == total else 1)
