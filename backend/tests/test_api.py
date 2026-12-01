"""Pruebas de la API contra la base real (requieren PostgreSQL con los datos cargados).
Ejecutar desde backend/:  pytest -q   (con las variables DB_* definidas)."""
import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="module")
def cliente():
    with TestClient(app) as c:
        yield c


def test_salud(cliente):
    r = cliente.get("/api/salud")
    assert r.status_code == 200 and r.json()["estado"] == "ok"


@pytest.mark.parametrize("escenario,esperado", [("base", 10), ("cambia_decision", 11), ("conserva_decision", 10)])
def test_seleccionados_por_escenario(cliente, escenario, esperado):
    k = cliente.get("/api/panel", params={"escenario": escenario}).json()["kpis"]
    assert k["universo"] == 60 and k["evaluables"] == 24 and k["seleccionados"] == esperado


def test_simulacion_no_modifica_datos(cliente):
    p = cliente.get("/api/panel", params={"escenario": "base", "min_estrellas": 3000, "min_releases": 12}).json()
    assert p["simulacion"]["simulados"] == 8 and p["simulacion"]["originales"] == 10
    assert cliente.get("/api/panel", params={"escenario": "base"}).json()["kpis"]["seleccionados"] == 10


def test_comparacion_altera_y_conserva(cliente):
    a = cliente.get("/api/comparacion", params={"variante": "cambia_decision"}).json()
    assert a["entran"] == 1 and a["salen"] == 0 and not a["decision_conservada"]
    c = cliente.get("/api/comparacion", params={"variante": "conserva_decision"}).json()
    assert c["decision_conservada"] and c["valores_identicos"]


def test_seleccion_vacia_y_errores(cliente):
    v = cliente.get("/api/entidades", params={"q": "zzzz"}).json()
    assert v["total"] == 0 and v["filas"] == []
    assert cliente.get("/api/panel", params={"escenario": "xx"}).status_code == 404
    assert cliente.get("/api/panel", params={"estado": "otro"}).status_code == 422
