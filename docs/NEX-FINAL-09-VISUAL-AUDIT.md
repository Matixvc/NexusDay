# NEX-FINAL-09 — Auditoría visual focalizada

Fecha: 2026-12-01. Rama: `develop/nexusday-2.0`. Alcance: estado local actual, sin revertir cambios previos ni modificar `android/`/`ios/`.

## Inventario

| Área | Estado | Evidencia | Decisión |
|---|---|---|---|
| Marca nativa | Correcto a nivel de configuración | `app.json`, `assets/icon.png`, `assets/android-icon-*`, `assets/splash-icon.png` | Conservar; requiere APK para validar launcher/splash/adaptive/monocromo. |
| Marca dentro de la app | Corregido | `src/components/ui/BrandMark.js`, `App.js`, `OnboardingScreen.js`, `SettingsScreen.js` | Se eliminó la letra N provisional y se reutilizó el icono de producción sin deformarlo. |
| Logo fuente | Requiere decisión de marca | `design/logo/*`, `design/logo/approved/*`, `design/logo/proposals/*` | Producción y master comparten concepto, pero no son el mismo export. No se reemplazó el icono nativo. |
| Manrope | Correcto estáticamente | `assets/fonts`, `src/hooks/useFonts.js`, `src/theme/theme.js` | Pesos reales 400/500/600/700 y escala solicitada. |
| Color y temas | Correcto estáticamente | `src/theme/surfaces.js`, `accents.js`, `theme.js`, `ThemeContext.js` | Claro, oscuro, Nex y AMOLED preservados; semántica y contraste tienen tests, percepción real pendiente. |
| Componentes | Correcto / pulido previo | `src/components/ui/*` | Targets de 48 dp, estados disabled/loading, feedback y reducción de movimiento presentes. |
| Día a Día | Pulido previo integrado | `HomeScreen.js`, `home/DaySections.js` | Resumen “Ahora/Después/Rutinas” presente; densidad física pendiente. |
| Notas | Pulido previo integrado | `NotesScreen.js` | Progreso de checklist, privacidad y enlaces de widgets presentes; ND-01 preservado. |
| Calendario | Pulido previo integrado | `CalendarScreen.js` | Agenda, marcadores y navegación preservados; fuente 200 % pendiente. |
| Ajustes | Pulido previo integrado | `SettingsScreen.js` | Jerarquía, errores persistentes, temas, privacidad y Mis Widgets presentes. |
| Navegación | Correcto estáticamente | `RootNavigator.js`, `tabs.js` | Tres destinos principales preservados; Atrás/teclado físico pendiente. |
| Siete widgets + Horario | Correcto en JS/CNG; QA nativo pendiente | `src/widgets/*`, `app.json`, plugins y pruebas widget | No se reescribió Headless JS ni se alteraron contratos conocidos. |
| Mascota / Orbe | Correcto | `assets/nex/character`, `assets/nex/u11/ai` | Nex sigue como mascota contextual y el orbe como identidad de IA. |

## Deuda vigente

- P1 QA: no hay validación física de APK, TalkBack, fuente 200 %, teclado, launcher, widgets ni actualización instalada.
- P1 release: firma de actualización y compilación Kotlin continúan sin demostrarse.
- P2 marca: decidir cuál variante visual es el master definitivo antes de regenerar assets nativos.
- P2 adaptativo: validar composición en ancho compacto, mediano y grande; el export JS no verifica píxeles ni recortes.
- P3: revisar perceptualmente sombras, movimiento y densidad con capturas reales antes de llamarlo “premium final”.

