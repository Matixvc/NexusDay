# NEX-WIDGETS-07 — Arquitectura

Fecha de revisión: 2026-12-01. Estado: 07A y núcleo 07B completados; 07C implementada en JavaScript, pendiente de QA físico.

## Estado real

- Expo `~58.1.0`, React Native `0.88.1`, React `19.3.0`, `expo-widgets ~58.0.30`.
- Rama `develop/nexusday-2.0`, con trabajo local previo de 06A y visual sin sobrescribir.
- Widgets existentes: `ScheduleWidget`, `DayWidget` y `CalendarWidget`, publicados mediante snapshots redactados desde `ScheduleWidgetSync`.
- Los seis dominios históricos permanecen en `@nexusday/v1/*` y no se modifican.

## Decisiones

1. `src/services/widgetSystem.js` es un núcleo puro: catálogo, configuración lógica, registro serializado y coordinación idempotente de acciones.
2. Flujo de escritura: interacción → validación de identidad/fecha/antigüedad → operación de dominio confirmada → snapshot → publicación.
3. Nunca se confirma visualmente una acción antes de persistir. Si persiste pero falla el refresco, se devuelve `committed: true` y estado recuperable para reconciliación.
4. Los snapshots solo contienen la proyección mínima de launcher. El contenido de notas privadas, adjuntos, audio y rutas locales quedan excluidos.
5. Añadir o cambiar widgets en `app.json` exige prebuild y APK nueva; no es compatible con OTA.
6. El registro usa exclusivamente `@nexusday/widgets/v1/registry`; no altera ni migra `@nexusday/v1/*`.
7. Rutinas y Próxima Clase nunca aplican el resultado visual definitivo desde el runtime aislado: el toque muestra `pending`, el repositorio confirma y la sincronización publica el estado durable.

## Límite comprobado de Expo 58

`expo-widgets` en Android expone snapshot global por tipo, tamaño efectivo, componentes Compose limitados y eventos `source/target`. No expone un `appWidgetId` ni configuración Android por instancia. Por ello, `instanceId` en 07B es una identidad lógica administrada por NexusDay; no se afirmará correspondencia uno-a-uno con cada instancia del launcher sin una capa nativa aprobada o soporte futuro de Expo.

El runtime marcado con `'widget'` es síncrono, aislado, sin hooks, estado de aplicación, imports funcionales ni trabajo asíncrono. Las acciones deben regresar al runtime de la app y revalidarse allí.

## Contratos

- Tipos: `day`, `routines`, `next-class`, `calendar`, `quick-note`, `notes`, `sticky-note`.
- Configuración: esquema, identidad lógica, tipo, estilo, presentación, categorías, filtro y selección pública segura.
- Acción: ID único, tipo, fecha objetivo, fecha de creación y payload mínimo. Ventana predeterminada: dos minutos.
- Resultado: éxito confirmado; fallo recuperable; o persistencia confirmada con snapshot pendiente.

## Compatibilidad

| Capacidad | Expo 58 actual | Estrategia |
|---|---|---|
| Render adaptable | Sí, por `widgetSize` | Presentaciones compacta/media/grande |
| Botones y listas | Sí | Acciones y contenido acotado |
| Estado local dentro del widget | No | Snapshot nuevo tras evento |
| Trabajo async en renderer | No | Coordinador en app |
| Configuración Android por instancia | No expuesta | Studio lógico; capa nativa si se aprueba |
| Actualización exacta por minuto | No garantizada | Evento, foreground, cambio de día y refresco manual |
| App cerrada/force-stop | Limitada | Estado stale honesto; QA nativo pendiente |

## Riesgos

- `addUserInteractionListener` solo dispara con el proceso de la app vivo según Expo. Debe verificarse en APK; no garantiza acciones tras `force-stop`.
- El ciclo de vida por instancia no es implementable fielmente con la API pública actual.
- Calendario interactivo y captura rápida requieren validar navegación/eventos en dispositivo antes de ampliar superficie nativa.

## Siguiente bloque

Ejecutar prebuild/build local autorizado y QA físico. Para acciones garantizadas con proceso muerto se requiere un receiver nativo mínimo que use los mismos contratos; no se editará `android/` CNG manualmente sin aprobación.

## Puente nativo 07C

La integración elegida es reproducible mediante `plugins/withNexusWidgetHeadlessActions.js`:

1. Expo genera cada `*WidgetProvider`.
2. El config plugin extiende su `onReceive` para targets versionados `nex1`, conserva `super.onReceive` y adquiere wake lock.
3. `NexusWidgetActionService`, no exportado, inicia la tarea Headless JS registrada en `index.js`.
4. `widgetHeadlessTask.js` reutiliza `createRoutineRepository`, `mutateCollection`, notificaciones y builders de snapshots. Kotlin no lee ni escribe dominios de AsyncStorage.
5. El antiguo listener React dejó de ser escritor para impedir doble ejecución.

Las rutinas usan una operación convergente `set-routine` con estado deseado, no un toggle ciego. Repetir la misma acción después de un retry no invierte el resultado. La suspensión de clase ya es convergente mediante `suspended[dateKey]`.

El plugin debe aparecer antes de `expo-widgets` en `app.json` porque los dangerous mods de CNG se materializan en orden inverso; una prueba protege ese contrato.

## 07D–07F: calendario, notas y Studio

- `widgetCalendarMonth.js` genera 42 fechas, semana desde lunes, marcadores reales y agenda ordenada; publica mes anterior, actual y siguiente para navegación local.
- `widgetNotesSnapshots.js` excluye privadas del filtro general y elimina cuerpo, extracto y adjuntos de toda proyección privada.
- Los enlaces `nexopen` pasan solo destino e ID validados. `NotesScreen` vuelve a buscar el registro y ejecuta ND-01 antes de abrir una privada.
- Mis Widgets persiste configuraciones lógicas versionadas. No afirma enlazar `appWidgetId`: Expo Widgets 58 no expone ese ciclo por instancia.
