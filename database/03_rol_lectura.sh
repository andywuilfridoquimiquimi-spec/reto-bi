#!/bin/bash
# Solo para Docker Compose: crea el rol de SOLO LECTURA que usa el backend.
# Se ejecuta automáticamente al inicializar el contenedor de PostgreSQL por primera vez.
set -e
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    CREATE ROLE ${DASHBOARD_DB_USER} LOGIN PASSWORD '${DASHBOARD_DB_PASSWORD}';
    GRANT CONNECT ON DATABASE ${POSTGRES_DB} TO ${DASHBOARD_DB_USER};
    GRANT USAGE ON SCHEMA public TO ${DASHBOARD_DB_USER};
    GRANT SELECT ON ALL TABLES IN SCHEMA public TO ${DASHBOARD_DB_USER};
EOSQL
