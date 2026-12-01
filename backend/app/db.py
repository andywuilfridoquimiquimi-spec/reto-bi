"""Conexión real a PostgreSQL desde la capa de servidor (pool de conexiones, solo lectura)."""
from contextlib import contextmanager
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool, PoolTimeout
from psycopg import OperationalError

from . import config

_pool = ConnectionPool(
    conninfo=(f"host={config.DB_HOST} port={config.DB_PORT} dbname={config.DB_NAME} "
              f"user={config.DB_USER} password={config.DB_PASSWORD} connect_timeout=5"),
    min_size=1,
    max_size=5,
    timeout=6,
    open=False,
    # Las simulaciones son parámetros de análisis: la sesión es de solo lectura,
    # así ninguna consulta puede modificar los datos originales.
    kwargs={"autocommit": True, "row_factory": dict_row,
            "options": "-c default_transaction_read_only=on -c statement_timeout=8000"},
)


def abrir():
    _pool.open(wait=False)


def cerrar():
    _pool.close()


class BaseNoDisponible(Exception):
    """La base de datos no responde."""


@contextmanager
def conexion():
    try:
        with _pool.connection() as con:
            yield con
    except (PoolTimeout, OperationalError) as e:
        raise BaseNoDisponible(str(e).splitlines()[0] if str(e) else "sin conexión") from e


def consultar(sql: str, params: dict | None = None) -> list[dict]:
    with conexion() as con:
        return con.execute(sql, params or {}).fetchall()


def consultar_uno(sql: str, params: dict | None = None) -> dict | None:
    filas = consultar(sql, params)
    return filas[0] if filas else None
