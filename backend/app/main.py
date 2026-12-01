"""API del dashboard 'Qué librería de web scraping priorizar'.

Capas: presentación (React) ⇄ esta API ⇄ capa analítica (queries.py) ⇄ PostgreSQL.
La API es de SOLO LECTURA: los umbrales del simulador son parámetros de consulta.
"""
import time
from fastapi.responses import RedirectResponse
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import config, db, queries


@asynccontextmanager
async def ciclo_de_vida(_: FastAPI):
    db.abrir()
    yield
    db.cerrar()


app = FastAPI(title="Dashboard decisional · librerías de web scraping", version="1.0.0",
              lifespan=ciclo_de_vida)
app.add_middleware(CORSMiddleware, allow_origins=config.CORS_ORIGINS, allow_methods=["GET", "POST"],
                   allow_headers=["*"])


@app.exception_handler(db.BaseNoDisponible)
async def base_no_disponible(_: Request, exc: db.BaseNoDisponible):
    return JSONResponse(status_code=503, content={
        "detail": "No se pudo conectar con PostgreSQL. Verifique que la base esté en ejecución y las variables de entorno.",
        "causa": str(exc)})


# --- metadatos de escenarios con caché corta; POST /api/actualizar la invalida ---------------------------
_cache = {"t": 0.0, "datos": None}
TTL_SEGUNDOS = 60


def escenarios_cache() -> list[dict]:
    if _cache["datos"] is None or time.time() - _cache["t"] > TTL_SEGUNDOS:
        _cache["datos"] = queries.escenarios()
        _cache["t"] = time.time()
    return _cache["datos"]


class Filtros:
    """Parámetros comunes: escenario activo, umbrales (simulador) y filtros (slice/dice)."""

    def __init__(self,
                 escenario: str = Query("base"),
                 min_estrellas: int | None = Query(None, ge=0, le=1_000_000),
                 min_releases: int | None = Query(None, ge=0, le=1000),
                 estado: str | None = Query(None),
                 banda: str | None = Query(None),
                 resultado: str | None = Query(None),
                 q: str | None = Query(None, max_length=80)):
        if escenario not in {e["escenario"] for e in escenarios_cache()}:
            raise HTTPException(404, f"Escenario desconocido: {escenario}")
        for valor, permitidos, nombre in ((estado, queries.ESTADOS, "estado"),
                                          (banda, queries.BANDAS, "banda"),
                                          (resultado, queries.RESULTADOS, "resultado")):
            if valor is not None and valor not in permitidos:
                raise HTTPException(422, f"Valor inválido para '{nombre}': {valor}")
        self.escenario, self.min_estrellas, self.min_releases = escenario, min_estrellas, min_releases
        self.estado, self.banda, self.resultado, self.q = estado, banda, resultado, q


def ahora() -> str:
    return datetime.now(timezone.utc).isoformat()

@app.get("/", include_in_schema=False)
def raiz():
    return RedirectResponse("/docs")

@app.get("/api/salud")
def salud():
    fila = db.consultar_uno("SELECT version() AS version, current_database() AS base, "
                            "(SELECT MAX(fecha_referencia) FROM parametros_escenario) AS datos_al")
    return {"estado": "ok", "consultado_en": ahora(), **fila}


@app.post("/api/actualizar")
def actualizar():
    """Mecanismo de actualización: descarta la caché y vuelve a leer los metadatos desde PostgreSQL."""
    _cache["datos"] = None
    datos = escenarios_cache()
    return {"estado": "actualizado", "consultado_en": ahora(), "escenarios": len(datos)}


@app.get("/api/escenarios")
def listar_escenarios():
    return {"escenarios": escenarios_cache(), "bandas": queries.BANDAS, "consultado_en": ahora()}


@app.get("/api/panel")
def panel(f: Filtros = Depends()):
    """Todo lo que necesita la vista principal, calculado con los mismos filtros y umbrales."""
    p = queries.parametros(f)
    s_e, s_r = queries.umbrales_efectivos(f)
    esc = next(e for e in escenarios_cache() if e["escenario"] == f.escenario)
    sim = queries.simulacion(f, p)
    return {
        "contexto": {
            "escenario": esc,
            "umbrales": {"originales": {"estrellas": esc["min_estrellas"], "releases": esc["min_releases"]},
                         "efectivos": {"estrellas": s_e, "releases": s_r},
                         "simulada": sim["modificada"]},
            "datos_al": esc["fecha_referencia"],
            "consultado_en": ahora(),
        },
        "kpis": queries.kpis(f, p, s_e, s_r),
        "puntos": queries.puntos(p),
        "composicion": {"filas": queries.composicion(p), "bandas": queries.BANDAS},
        "histograma": {"filas": queries.histograma(p), "rangos": queries.HIST_RANGOS},
        "frontera": queries.frontera(p),
        "simulacion": sim,
    }


@app.get("/api/entidades")
def entidades(f: Filtros = Depends(),
              orden: str = Query("prioridad", pattern="^(prioridad|estrellas|releases|dias|nombre|resultado)$"),
              direccion: str = Query("asc", pattern="^(asc|desc)$"),
              limite: int = Query(100, ge=1, le=500),
              desplazamiento: int = Query(0, ge=0)):
    return queries.entidades(queries.parametros(f), orden, direccion, limite, desplazamiento)


@app.get("/api/entidad/{owner}/{repo}")
def entidad(owner: str, repo: str, f: Filtros = Depends()):
    clave = f"{owner}/{repo}".lower()
    detalle = queries.entidad(clave, f, queries.parametros(f))
    if detalle is None:
        raise HTTPException(404, f"No existe el repositorio {clave} en el escenario {f.escenario}")
    return detalle


@app.get("/api/comparacion")
def comparacion(variante: str = Query(...),
                min_estrellas: int | None = Query(None, ge=0, le=1_000_000),
                min_releases: int | None = Query(None, ge=0, le=1000)):
    nombres = {e["escenario"] for e in escenarios_cache()}
    if variante not in nombres or variante == "base":
        raise HTTPException(422, "La variante debe ser 'cambia_decision' o 'conserva_decision'.")
    return queries.comparacion("base", variante, min_estrellas, min_releases)
