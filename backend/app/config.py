"""Configuración por variables de entorno. Las credenciales NUNCA viajan al frontend."""
import os

DB_HOST = os.environ.get("DB_HOST", os.environ.get("PGHOST", "localhost"))
DB_PORT = int(os.environ.get("DB_PORT", os.environ.get("PGPORT", "5432")))
DB_NAME = os.environ.get("DB_NAME", os.environ.get("PGDATABASE", "reto_etl"))
DB_USER = os.environ.get("DB_USER", os.environ.get("PGUSER", "postgres"))
DB_PASSWORD = os.environ.get("DB_PASSWORD", os.environ.get("PGPASSWORD", ""))
CORS_ORIGINS = [o.strip() for o in os.environ.get(
    "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if o.strip()]
