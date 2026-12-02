# Qué librería de web scraping priorizar · Dashboard decisional

Aplicación web de inteligencia de negocios que convierte los resultados del **Reto ETL** (GitHub Topics + API de PyPI → PostgreSQL) en una herramienta interactiva para **detectar situaciones, comprender resultados y orientar una decisión** sin ejecutar notebooks ni escribir SQL.

- **Autor/a:** ANDY WILFRIDO QUIMI QUIMI · UPSE
- **Video de demostración: https://drive.google.com/file/d/1a5yoY9rqpREGdJgoE0TCxN9wZE7lzNjU/view?usp=sharing
- **Repositorio:** https://github.com/andywuilfridoquimiquimi-spec/reto-bi/edit/main/README.md

![Vista general](screenshots/01_vista_general.png)

## 1. Problema, audiencia y objetivo
| | |
|---|---|
| **Problema** | ¿Qué librerías Python del tema «web-scraping» de GitHub conviene priorizar si exigimos que sean **populares** (estrellas) **y mantenidas** (releases recientes)? |
| **Audiencia** | Estudiantes y equipos que eligen una librería de scraping para un proyecto. |
| **Decisión** | Priorizar / seleccionar librerías. Alcance **táctico**. |
| **Frecuencia** | Al iniciar un proyecto y al revisar dependencias (p. ej. cada trimestre). |
| **Regla de decisión** | `estado_union = 'verificado'` **y** `estrellas ≥ umbral_estrellas` **y** `releases_12m ≥ umbral_releases` (originales: 5.000 estrellas y 6 releases en 12 meses). |

Preguntas de negocio: (1) ¿qué librerías cumplen popularidad y mantenimiento y en qué orden conviene priorizarlas?, (2) ¿qué tan sensible es la selección a los umbrales y quién está en la frontera?, (3) ¿cuánto del universo no se puede evaluar?, (4) ¿cómo cambia la lista entre escenarios?

## 2. Tecnologías
| Capa | Tecnología | Por qué |
|---|---|---|
| Base de datos | **PostgreSQL** | Obligatoria; ya contiene los resultados del ETL. |
| Backend | **FastAPI** + psycopg 3 (pool) | Conexión real a PostgreSQL, SQL parametrizado, documentación automática en `/docs`. |
| Frontend | **React + Vite** | Componentes reutilizables y estado simple para filtros y simulador. |
| Gráficos | **Apache ECharts** | Barras, dispersión con zonas, apiladas, histograma y pendiente en una sola librería. |
| Despliegue | **Docker Compose** + nginx | Un comando levanta todo; opcional. |

## 3. Arquitectura
```
Navegador ── React + ECharts (frontend)
     │  HTTP /api  (sin credenciales)
FastAPI ── capa analítica (queries.py: KPI, regla, simulación, escenarios)
     │  usuario de SOLO LECTURA, sesión default_transaction_read_only=on
PostgreSQL ── resultado_integrado · parametros_escenario · metricas_etl · escenario_info · v_resultado_original
```
- Las credenciales viven solo en variables de entorno del servidor; el frontend nunca las conoce.
- Los umbrales del simulador viajan como **parámetros de consulta**: la base original no se modifica.
- **Granularidad:** 1 fila = 1 repositorio por escenario (60 × 3 escenarios). Los escenarios son variantes independientes: nunca se suman.

## 4. Instalación y ejecución

### Opción A · Docker Compose (recomendada)
Requiere Docker Desktop.
```bash
cp .env.example .env          # Windows: copy .env.example .env  → edite las claves
docker compose up --build
```
- Dashboard: http://localhost:8080 · API: http://localhost:8000/docs
- La base se inicializa sola la primera vez (`database/datos.sql` → `ajustes_dashboard.sql` → rol de lectura).
- Para reiniciar la base desde cero: `docker compose down -v`.

### Opción B · Sin Docker
Requiere Python 3.10+, Node 18+ y PostgreSQL 14+.

**1) Base de datos** (ver sección 5), **2) API:**
```powershell
cd backend
python -m venv .venv ; .venv\Scripts\activate
pip install -r requirements.txt
$env:DB_HOST="localhost"; $env:DB_PORT="5432"; $env:DB_NAME="reto_etl"
$env:DB_USER="postgres"; $env:DB_PASSWORD='su_clave'
python -m uvicorn app.main:app --port 8000
```
**3) Frontend** (otra terminal):
```powershell
cd frontend
npm install
npm run dev          # http://localhost:5173  (reenvía /api a localhost:8000)
```
Si la API usa otro puerto: `$env:VITE_API_URL="http://localhost:8010"` antes de `npm run dev`.

## 5. Inicializar la base de datos (sin Docker)
1. Cree la base `reto_etl`.
2. Ejecute `database/datos.sql` (tablas y datos del ETL) y luego `database/ajustes_dashboard.sql` (metadatos de escenarios y vista de la regla original).
   - Con psql: `psql -U postgres -d reto_etl -f database/datos.sql` y lo mismo con `ajustes_dashboard.sql`.
   - Con pgAdmin: *Query Tool* → *Open File* → F5.
3. (Opcional) `database/rol_lectura_manual.sql` crea un rol de solo lectura para la API.

Si ya tiene las tablas del ETL cargadas, ejecute únicamente `ajustes_dashboard.sql`.

## 6. Funcionalidades
- **Conexión real a PostgreSQL** y botón *Actualizar datos* (relee la base; muestra fecha de los datos y hora de consulta).
- **6 KPI** con diccionario ([docs/indicadores.md](docs/indicadores.md)).
- **5 visualizaciones:** barras ordenadas, dispersión con zona de selección, barras apiladas, histograma y gráfico de pendiente entre escenarios, más una **tabla de detalle** ordenable y paginada.
- **Interactividad (OLAP):** *slice* = escenario; *dice* = estado de unión + banda de estrellas + resultado + búsqueda; *drill-down* = clic en un segmento o fila hasta el detalle del repositorio; *roll-up* = migas de pan y «Vista general».
- **Comparación de escenarios:** entidades que entran, salen o cambian de posición, valores que lo explican y prueba numérica de que la decisión se conserva.
- **Simulador:** escenario + umbral de estrellas + umbral de releases; recalcula todo, lista quién ingresa, sale o cambia de posición y permite restablecer.
- **Estados** de carga, error y sin resultados; diseño responsive; lectura rápida de 5 segundos.

| Simulador | Drill-down | Detalle |
|---|---|---|
| ![](screenshots/02_simulador_escenario2.png) | ![](screenshots/03_drill_down.png) | ![](screenshots/04_detalle_repositorio.png) |

## 7. API
`GET /api/salud` · `POST /api/actualizar` · `GET /api/escenarios` · `GET /api/panel` · `GET /api/entidades` · `GET /api/entidad/{dueño}/{repo}` · `GET /api/comparacion`. Parámetros comunes: `escenario`, `min_estrellas`, `min_releases`, `estado`, `banda`, `resultado`, `q`.

## 8. Documentación y validación
- [Diseño y wireframe](docs/diseno.md) · [Diccionario de KPI](docs/indicadores.md) · [Validaciones](docs/validaciones.md) · [Hallazgos y recomendaciones](docs/hallazgos.md)
- Consultas SQL independientes: `database/validaciones.sql` · Verificación automática API vs SQL: `python scripts/validar_dashboard.py`
- Pruebas del frontend: `cd frontend && npm test`

## 9. Estructura
```
backend/ (app/, tests/)   frontend/ (src/)   database/   docs/   screenshots/   scripts/
docker-compose.yml   .env.example   README.md
```
No publique su archivo `.env`: contiene contraseñas.
