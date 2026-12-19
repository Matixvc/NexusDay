# NEX-CLEANUP-14

Actualizado: 2026-12-05. Mantenimiento implementado en la rama de desarrollo; no es
una declaración de release. Trabajo anterior preservado, sin commit/push/OTA/EAS.

| ID | Resultado |
| --- | --- |
| C14-01 / P1 | Restore acepta el payload real de Ajustes; valida preferencias fuera de colecciones y conserva dominios históricos omitidos. |
| C14-02 / P1 | Preferencias y restauración comparten cola. Parches y reintentos se aplican al estado confirmado, preservando ediciones antes/durante restore. |
| C14-03 / P1 | Una preferencia no puede confirmar éxito mientras queda recuperación ND-02 pendiente. Reintento posterior comprobado. |
| C14-04 / P2 | Calendario no marca como activos los recordatorios con leadMinutes=-1. |
| C14-05 / P3 | Calendario indexado por fecha/día/año; 59,27 → 3,73 ms de mediana en fixture del host. |
| C14-06 / P3 | La firma del calendario excluye timestamps de sus meses; evita republicación sin cambios. Test ahora ejecuta función real. |
| C14-07 / P1 | Avisos creados durante reconciliación interrumpida se cancelan; bucles de enlace consolidados con confirmación de escritura. |
| C14-08 / P1 | Registro de widgets malformado/futuro queda bloqueado; fallo de relectura conserva configuración confirmada. |
| C14-09 / mantenimiento | Retirado solo TestButton sin consumidores. Artefactos locales ignorados sin borrarlos; README e índice histórico apuntan al estado actual. |

Se preservan datos, ND-01/ND-02, tres destinos, ocho widgets, Headless JS, CNG,
dependencias, permisos y marca. Sin reorganización cosmética ni eliminación de pruebas.
La revisión independiente encontró tres intercalados de preferencias, reproducidos
y corregidos. Las comprobaciones y limitaciones vigentes están en [QA.md](QA.md).

No se completó validación de APK/launcher, biometría, audio, accesibilidad ni rendimiento
del dispositivo: faltan Java/ADB/SDK ejecutable. Los avisos de dependencias siguen
pendientes de remediación autorizada. No se declara ausencia absoluta de P0/P1.

Se aplicaron android-app-architect, systematic-debugging, test-driven-development,
verification-before-completion, requesting-code-review y react-native-best-practices.
Expo se contrastó con [llms.txt](https://docs.expo.dev/llms.txt) y
[Widgets SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/): el runtime
aislado y los providers requieren distinguir pruebas JS de pruebas de launcher.

Referencias oficiales reconsultadas el 2026-12-04: [Todoist](https://www.todoist.com/features)
(captura/recurrencias), [TickTick](https://www.ticktick.com/features) (consulta y captura
en widgets), [Google Calendar](https://workspace.google.com/products/calendar/) (agenda).
Se conservan acceso rápido e información coherente; no se copió UI ni se añadió red.
No son pruebas visuales de esas apps. La dirección Nex Premium/Editorial Expresivo,
Manrope y temas se mantienen; la revisión perceptual queda para Android real.
