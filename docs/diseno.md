# Diseño del dashboard

> Se diseñó **antes** de implementar. El wireframe inicial está en [`wireframe.png`](wireframe.png).

## 1. Definición del problema
| Elemento | Definición |
|---|---|
| **Audiencia** | Estudiantes y equipos que deben elegir una librería de web scraping para un proyecto. |
| **Decisión** | **Priorizar y seleccionar** librerías Python del tema «web-scraping» de GitHub que sean populares (estrellas) y estén mantenidas (releases recientes). |
| **Alcance** | **Táctico**: orienta qué dependencias adoptar o revisar; no es un panel de monitoreo operativo. |
| **Frecuencia** | Al iniciar un proyecto y al revisar dependencias (p. ej. cada trimestre). Los datos corresponden a una descarga puntual (19 nov 2026). |
| **Regla de decisión** | `estado_union = 'verificado'` y `estrellas ≥ 5.000` y `releases_12m ≥ 6` (umbrales originales del reto ETL; parametrizables en el simulador). |

### Preguntas de negocio y componentes que las responden
| # | Pregunta | Componentes |
|---|---|---|
| 1 | ¿Qué librerías cumplen popularidad y mantenimiento, y en qué orden conviene priorizarlas? | KPI «Seleccionados», barras ordenadas, tabla de prioridades. |
| 2 | ¿Qué tan sensible es la selección a los umbrales y qué repositorios están en la frontera? | Dispersión con zona de selección, simulador, panel de hallazgos (casos en la frontera). |
| 3 | ¿Cuánto del universo no se puede evaluar y cómo se distribuye? | KPI «Evaluables», barras apiladas por banda, filtro de estado de unión. |
| 4 | ¿Cómo cambia la lista entre el escenario base y cada variante? | Comparación de escenarios (pendiente + tabla de entidades afectadas), selector de escenario. |

**Principio de diseño:** ningún componente se incorporó si no responde una pregunta o apoya la decisión (tabla anterior). Se descartó un gráfico de líneas temporales porque los datos son una sola descarga: no hay dimensión temporal válida.

## 2. Arquitectura y stack
Navegador (React + ECharts) → API FastAPI → capa analítica SQL → PostgreSQL.

| Criterio | Elección y justificación |
|---|---|
| **Conectividad** | FastAPI + psycopg 3 con pool: conexión real desde el servidor, SQL parametrizado, usuario de solo lectura. El frontend nunca ve credenciales. |
| **Facilidad de desarrollo** | FastAPI genera documentación en `/docs`; React + Vite recarga en caliente. |
| **Personalización** | Interfaz, filtros, simulador y gráficos escritos a medida (sin Power BI, Streamlit, etc.). ECharts permite zonas sombreadas, líneas de umbral y gráfico de pendiente. |
| **Mantenibilidad** | Consultas centralizadas en `queries.py`; componentes de interfaz pequeños y reutilizables; pruebas automáticas (backend y frontend). |
| **Despliegue** | `docker compose up` levanta base, API y frontend (nginx). También se ejecuta sin Docker. |

## 3. Justificación de cada visualización
| Visualización | Pregunta analítica | Por qué este gráfico |
|---|---|---|
| Barras horizontales ordenadas (estrellas) | ¿Quién lidera en popularidad? | Comparar entidades con una medida común; el orden refleja la prioridad y la línea punteada marca el umbral. |
| Dispersión (estrellas vs. releases, escala log) | ¿Popularidad y mantenimiento van juntos? ¿Quién está en la frontera? | Relaciona dos variables; la zona sombreada es la regla, y mover el simulador desplaza las líneas. |
| Barras apiladas por banda de estrellas | ¿Dónde se concentran los repositorios y cuántos se evalúan? | Muestra composición (seleccionado / no cumple / sin evaluar) y permite *drill-down* con un clic. |
| Histograma de releases en 12 meses | ¿Con qué cadencia publican las librerías? | Muestra la distribución, con valores extremos visibles; el color indica quién cumple. |
| Pendiente (base vs. variante) | ¿Cómo cambian las posiciones entre escenarios? | Compara dos estados de una misma entidad sin sumar escenarios. |
| Tabla de detalle | ¿Cuáles son los valores y la prioridad de cada entidad? | Identificar entidades concretas; punto de llegada del *drill-down*. |

## 4. Operaciones OLAP
| Operación | Implementación |
|---|---|
| **Slice** | Selector de escenario (se fija una dimensión). |
| **Dice** | Combinación de filtros: estado de unión + banda de estrellas + resultado + texto. |
| **Drill-down** | Vista general → estado → banda de estrellas → resultado → repositorio (clic en segmentos, barras, puntos o filas; abre el detalle). |
| **Roll-up** | Migas de pan: cada nivel regresa a un nivel superior; «Vista general» y «Restablecer filtros» vuelven al inicio. |

Jerarquía de análisis: Universo → Estado de unión → Banda de estrellas → Repositorio. Medidas: conteos, medianas y variación.

## 5. Diseño visual y experiencia
- **Colores con significado fijo:** verde azulado = seleccionado, naranja = no cumple, gris = sin evaluar, azul índigo = interacción y escenario, rojo = sale/alerta.
- **Jerarquía:** cabecera con la pregunta y una frase de lectura rápida; panel lateral fijo con escenario y simulador; KPI en una sola franja; gráficos de lo general a lo detallado.
- **Prueba de los cinco segundos:** la frase de cabecera responde qué ocurre (10 de 24 seleccionadas), qué requiere atención (36 de 60 sin evaluar) y dónde continuar (filtros, gráficos, tabla).
- **Visibles siempre:** escenario activo, filtros activos (migas), simulación activa, fecha de los datos y hora de la última consulta.
- **Estados:** carga, error con reintento, ausencia de resultados con botón para restablecer.
- **Responsive y accesible:** rejilla fluida (comprobada a 390 px), foco visible, etiquetas en controles, tablas con encabezados semánticos, navegación por teclado en filas y cierre del detalle con Esc.

## 6. Limitaciones del diseño
Los datos provienen de una sola descarga; los escenarios son variantes independientes (no períodos); estrellas y releases son proxies de popularidad y mantenimiento, no de calidad.
