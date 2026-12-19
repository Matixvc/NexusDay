# NEX-ULTIMATE-13.1 — Evidencia y límites

Fecha: 2026-12-03. Complementa `CONTINUE.md`; no sustituye QA nativo.

## Cobertura de esta continuación

| Área | Evidencia disponible | Pendiente |
| --- | --- | --- |
| Rutinas / Día a Día | Repositorio compartido, escritura confirmada, historial concurrente, recurrencias y snapshots; regresiones de editor e hidratación añadidas | Alarmas reales y cambios de día con app cerrada |
| Horario | Revisión de guardado/suspensión y pruebas de snapshots, reintentos y filtros | Confirmación desde launcher y cancelación nativa |
| Hábitos | Progreso sobre datos actuales, fallo de escritura sin éxito falso, vínculo de avisos con compensación | Interacciones físicas y accesibilidad |
| Notas | Suite ND-01, guardado fallido conserva toma/adjuntos, paginación widgets, benchmark del selector real | Grabación/reproducción, cierre y biometría en dispositivo |
| Calendario / cumpleaños | Suite de meses, años bisiestos, filtros, selección, enlace directo y restauración de avisos | Layout con fuente grande y avisos anuales nativos |
| Gastos | Revisión de listado privado y guardado; suite de privacidad/búsqueda/formularios | QA interactivo de edición y teclado |
| Ajustes / respaldo | Preferencias y ND-02; restauración preserva ambos IDs de notificación | Concurrencia más amplia entre preferencias y restore; pruebas físicas |
| Navegación | Tres destinos, rutas secundarias conservadas, metadatos corregidos, normalización histórica probada | Atrás y enlaces en arranque frío |
| Ocho widgets | 11 pruebas runtime de funciones serializadas y suites de snapshots/sync/CNG; trabajo anterior preservado | Render Android, tamaños reales, scroll soportado, toques y Headless JS con proceso cerrado |
| Temas / tipografía / UI | Suites existentes de temas, formularios, headers, movimiento y tutorial; Manrope 400/500/600/700 presente | Revisión visual completa, contraste percibido, TalkBack y escala 200 % |

No se afirma inspección exhaustiva línea por línea ni ausencia de defectos fuera de las
reproducciones cubiertas. No se generaron capturas artificiales para simular evidencia nativa.
El informe previo `NEX-FINAL-09-VISUAL-AUDIT.md` ya dejaba pendientes estas comprobaciones físicas.

## Medición de rendimiento

Artefactos locales disponibles, sin tocar datos reales:

| Export | Hermes (bytes) | Assets (bytes) |
| --- | ---: | ---: |
| `.tmp-nex-optimize-baseline` anterior | 4 159 485 | 4 473 287 |
| `.tmp-nex-ultimate-13-export` anterior | 4 159 908 | 4 473 287 |
| `.tmp-nex-13-1-export` final | 4 171 680 | 4 473 287 |

Son artefactos de revisiones/dependencias distintas, no un experimento aislado de optimización.
No se obtuvo reducción del bundle: el final aumenta 11 772 bytes frente al export anterior.
No se eliminaron funciones ni recursos. No hay mediciones de FPS, memoria o tiempo de inicio.

Benchmark Node del selector **real** con 1000 notas sintéticas: 2,37 ms para agrupar,
2,85 ms para búsqueda con coincidencias y 3,24 ms sin coincidencias en la ejecución registrada.
Son mediciones puntuales del host, no del teléfono. El benchmark anterior contenía una copia
de la implementación; sus tiempos no sirven para afirmar una mejora de la app.

## Dependencias: seguimiento de seguridad

La instalación informó 16 avisos. Una consulta posterior `npm audit --json` informó 83
entradas afectadas por propagación (30 críticas, 38 altas, 13 moderadas, 2 bajas), con nueve
avisos únicos. Los recuentos no equivalen a vulnerabilidades explotables de la aplicación.
La respuesta está conservada en `.tmp-nex-13-1-audit.json` (UTF-16 generado por PowerShell).
Todos sus `fixAvailable` fueron `false`; no se eligieron overrides ni versiones a ciegas.

Avisos principales devueltos por npm:

- [cross-spawn: ejecución de batch en Windows](https://github.com/advisories/GHSA-ghv9-86vm-4v8m).
- [shell-quote: inyección en quote](https://github.com/advisories/GHSA-pqg4-j6r4-53mv).
- [ws: agotamiento de memoria](https://github.com/advisories/GHSA-37g9-w4hg-h9qr).
- [Zod: colecciones sobredimensionadas](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5).

Pendiente: confirmar versiones/rutas transitivas y exposición de cada aviso antes de proponer
actualizaciones adicionales autorizables. Los avisos de herramientas Node no demuestran por
sí solos explotación en Hermes. No se declara seguridad de release aprobada.

## Referencias consultadas

Se aplicaron `android-app-architect`, systematic-debugging, test-driven-development,
verification-before-completion y react-native-best-practices. La evaluación UI/UX y
accesibilidad usa el marco de android-app-architect; no se inventaron skills independientes.

- [Índice oficial Expo](https://docs.expo.dev/llms.txt) y [Widgets SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/): runtime aislado y subconjunto Android; por eso se conserva la prueba de serialización y se separa del QA de layout.
- [Accesibilidad Android](https://developer.android.com/guide/topics/ui/accessibility/apps): contraste y legibilidad como criterios para la matriz física pendiente.
- [Todoist](https://www.todoist.com/features), gestor de tareas: captura rápida, recurrencias y recordatorios documentados. Principio aplicable: acceso directo y confirmaciones fiables. No se verificó su app Android físicamente ni se copió su interfaz.
- [TickTick](https://www.ticktick.com/features), productividad: widgets para consultar/agregar tareas, filtros y etiquetas documentados. Principio aplicable: información útil y acciones reales desde launcher. No prueba soporte equivalente en Expo.
- [Google Calendar](https://workspace.google.com/products/calendar/), agenda: organización y calendario compartido como referencia de producto. NexusDay conserva su alcance offline-first; no se incorporó sincronización remota.

Estas referencias de producto no son una comparación visual de capturas ni evidencia de
superioridad. La dirección violeta, los temas y la marca aprobada permanecen.
