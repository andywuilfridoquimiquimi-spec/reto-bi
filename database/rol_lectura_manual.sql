-- Opcional (instalación SIN Docker): crea un rol de solo lectura para el backend.
-- Ejecute con un superusuario sobre la base reto_etl y cambie la contraseña.
CREATE ROLE dashboard LOGIN PASSWORD 'cambie_esta_clave';
GRANT CONNECT ON DATABASE reto_etl TO dashboard;
GRANT USAGE ON SCHEMA public TO dashboard;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO dashboard;
