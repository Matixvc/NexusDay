# Inventario verificado

Revisión: 2026-12-04/05. Inventario mediante rutas explícitas, referencias textuales,
AST de imports/requires literales, configuración y tests. No se inspeccionó `NexusDay`.

| Área | Mapa y relación |
| --- | --- |
| Entrada | `index.js` registra raíz Expo y `NexusWidgetAction`; `App.js` conecta fuentes, providers, onboarding y navegación. |
| Navegación (7 módulos) | RootNavigator, tabs, primaryTabs, tabMetadata, BottomTabBar, TabGlyphs, navigateToRoute. Inicio/Notas/Agenda principales; rutas históricas y Nex AI secundarias. |
| Pantallas (15 archivos) | Home, Schedule, Routines, Notes, Calendar, Birthdays, Habits, Expenses, Settings, Onboarding, Assistant, NexAiPreview, DeveloperMode; `home/DaySections` y `notesPresentation` auxiliares. |
| Componentes (21 tras limpieza) | `ui/` (14), Icon, BirthdayEditor, ScheduleWidgetSync, WidgetStudio, onboarding/TutorialDemos, devMode/TestLog y TestResult. El inventario inicial tenía 22, incluido TestButton retirado. |
| Contextos (3) | AppDataContext: colecciones/preferencias; ThemeContext: temas; SwipeLockContext: gestos. |
| Hooks (5) | usePersistentCollection, useRoutineCollection, useRecorder, useFonts, useFocusId. |
| Servicios (39) | Persistencia y backup; preferencias; rutinas/repositorio; alarmas/recordatorios; calendario/cumpleaños; notas/audio/files; privacidad; búsqueda/settings; assistant; catálogo, snapshots, links, persistencia y acciones de widgets. |
| Repositorios | `routineStore` comparte una instancia UI/Headless. Las seis colecciones históricas se transforman mediante storage/mutateCollection. No se añade una capa de carpetas vacía. |
| Utilidades (4) / tema (4) | dates, initials, money, text; theme, accents, surfaces, responsive. |
| Widgets (8) | Day, Routines, NextClass, Calendar, QuickNote, Notes, StickyNote, Schedule legado. Configurados en app.json. |
| Plugin | `plugins/withNexusWidgetHeadlessActions.js`: genera integración Kotlin/manifest mediante CNG. Ninguna edición de android/ios. |
| Assets (57) | 10 668 144 bytes de biblioteca local; cuatro Manrope + licencia; marca, ilustraciones y fondos. No todos entran en el export. |
| Pruebas/scripts | 42 archivos iniciales; añadido `calendar-performance.cjs`. npm test incluye integridad, runtime de widgets y suites de dominios/UX/privacidad/CNG. |
| Configuración | package.json/lock, app.json, eas.json y ESLint; sin Metro/Babel personalizados en raíz. Dependencias preservadas. |
| Documentación | Informes 07, 08, 09 y U13 leídos; 06A aparece en auditoría 05 y evidencias 07. No se encontró informe independiente OPTIMIZE-11; se usaron continuidad U13 y nueva medición. |

No se detectaron ciclos en el grafo de imports y requires **literales** de src, App,
index y plugins. Esto no prueba ausencia de cualquier dependencia dinámica.
`calendarWidgetSnapshot.js` carece de entrada desde la app actual, pero lo usa
`calendar-widget-smoke-test.cjs`: conservar contrato probado (A), no borrar tests.

Módulos grandes: Settings (1401 líneas), Notes (1334), Calendar (920), Schedule (785).
Son candidatos B para futuras extracciones guiadas por defectos; no se reorganizan
masivamente sin pruebas de interacción. Clasificación y retirada concreta en
[CLEANUP-DECISIONS.md](CLEANUP-DECISIONS.md).
