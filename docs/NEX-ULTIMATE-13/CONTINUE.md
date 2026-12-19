# NEX-ULTIMATE-13.1 — Continuación

Actualizado: 2026-12-03 (America/Santiago). Rama: `develop/nexusday-2.0`.

## Estado real

Implementación y regresiones JavaScript verificadas. **La fase integral no está cerrada**:
faltan compilación nativa, QA físico/visual y evaluación de avisos de dependencias.
No afirmar ausencia absoluta de P0/P1 ni preparación comercial definitiva.

Se conservaron los 23 archivos rastreados modificados que había al iniciar y los nuevos
`routineStore.js`, `widgetLinks.js`, `WidgetStudio.js` y `widget-runtime-test.cjs`.
La suite inicial completa pasó antes de introducir cambios. No existía este documento.
No se tocó información real, el archivo `NexusDay`, credenciales, applicationId, firma,
permisos, logo, `android/` o `ios/`. Sin commits, push, OTA ni builds EAS.

## Correcciones nuevas con reproducción

| ID | Defecto reproducido | Corrección y evidencia |
| --- | --- | --- |
| U13.1-01 | Segunda hidratación de rutinas devolvía éxito tras una lectura fallida | Reintentar la lectura y limpiar ambos indicadores de recuperación solamente al leer correctamente |
| U13.1-02 | Guardar el editor de rutina borraba completados agregados después de abrirlo | El formulario ya no escribe `completedDates`; el repositorio conserva el historial vigente |
| U13.1-03 | Restaurar alarma sobrescribía el ID del recordatorio recién restaurado | Aplicar el parche sobre el registro persistido actual |
| U13.1-04 | Un rerender durante los 350 ms de gracia cancelaba definitivamente la reconciliación de avisos | Dependencias estables del efecto, referencias a colecciones actuales y marca de ejecución al iniciar |
| U13.1-05 | Hábitos cancelaba el aviso y vibraba aunque fallara el guardado | Confirmar persistencia antes de efectos y mostrar error |
| U13.1-06 | Marcar desde una pantalla desactualizada perdía marcas recientes de hábitos | Transformación del registro actual dentro de la cola de almacenamiento |
| U13.1-07 | Configurar avisos de hábitos podía dejar una notificación sin vínculo persistido | Guardar preferencia primero; cancelar el aviso nuevo si falla su enlace |
| U13.1-08 | Posponer un cumpleaños podía modificar un evento con el mismo ID | Resolver explícitamente dominio y campo; alarmas usan `alarmNotificationId`; rutinas usan el escritor compartido |
| U13.1-09 | Fallo de escritura al posponer dejaba un aviso huérfano y bloqueaba reintentos | Compensar el aviso nuevo; deduplicar solamente respuestas confirmadas, conservando exclusión durante la ejecución |
| U13.1-10 | Cuatro destinos principales frente a los tres solicitados | Inicio/Notas/Agenda; Nex AI conserva su ruta secundaria con acceso desde Ajustes y botón Atrás |
| U13.1-11 | Metadatos de Hábitos/Cumpleaños tenían nombres con codificación corrupta | Corregidos sin renombrar las rutas del navegador |

Las regresiones están en `scripts/data-integrity-test.cjs` y
`scripts/alarm-engine-smoke-test.cjs`. Se observaron fallos antes de las correcciones.
Las pruebas antiguas de cuatro destinos se actualizaron al requisito explícito de esta fase;
se mantuvieron las comprobaciones de rutas históricas y tutorial.

## Archivos adicionales modificados en esta continuación

- `src/context/AppDataContext.js`, `src/services/notifications.js`, `src/services/routines.js`.
- `src/screens/HabitsScreen.js`, `src/screens/RoutinesScreen.js`, `src/screens/SettingsScreen.js`, `src/screens/NexAiPreviewScreen.js`.
- `src/navigation/{primaryTabs,tabs,tabMetadata,RootNavigator,BottomTabBar}.js`, `src/services/tabs.js`.
- `scripts/{data-integrity-test,alarm-engine-smoke-test,notes-performance-test,premium-smoke-test,u11-experience-smoke-test}.cjs`.
- `package.json`, `package-lock.json`; espacios sobrantes en `src/widgets/ScheduleWidget.js`.
- Este documento y `REVIEW.md`. El resto del diff procede de la sesión anterior.

## Dependencias

Solo cambiaron las cinco dependencias directas autorizadas; npm también resolvió sus transitivas.
Instalación mediante `npx.cmd expo install` tras consultar SDK 58 y `llms.txt`.

| Paquete | Antes | Ahora |
| --- | --- | --- |
| expo | 58.1.0 | 58.1.1 |
| @expo/ui | 58.0.30 | 58.1.0 |
| expo-file-system | 58.0.15 | 58.0.16 |
| expo-notifications | 58.1.10 | 58.1.11 |
| expo-widgets | 58.0.30 | 58.0.31 |

React 19.3.0 y React Native 0.88.1 permanecen. Hubo un rechazo automático inicial por no
reconocer la autorización del adjunto; se resolvió mostrando su sección 5. La instalación final sí terminó.
Para consultas remotas se necesitó `NODE_OPTIONS=--use-system-ca` y acceso autorizado a la caché Expo.
No deshabilitar TLS. Expo no respetó el intento de redirigir la caché con `EXPO_HOME`.

## Validaciones

- `npm.cmd test`: PASS. 35 casos node:test (integridad + ocho widgets), más todos los scripts de la cadena.
- `npm.cmd run lint`: PASS, sin errores ni avisos ESLint.
- `git diff --check`: PASS tras corregir dos espacios finales heredados. Git informa conversión LF/CRLF.
- `npx.cmd expo install --check`: PASS, dependencias alineadas.
- `npx.cmd expo-doctor`: PASS, 20/20.
- `npx.cmd expo export --platform android --output-dir .tmp-nex-13-1-export`: PASS, Hermes/JS/assets; **no es APK**.
- `node scripts/notes-performance-test.cjs`: PASS, 100/500/1000 notas sintéticas.
  El script ahora importa el selector real de `notesPresentation.js`; antes medía una copia.
- Logs: `.tmp-nex-13-1-tests.log`, `.tmp-nex-13-1-export.log`; pruebas rojas iniciales en `.tmp-nex-13-1-*-red.log`.

## Pendientes y siguiente paso

1. Resolver W08-BUILD-001 / W08-QA-001: no se encontró Java/ADB en PATH ni ADB/emulador en
   `%LOCALAPPDATA%/Android/Sdk`. No se instaló ni desinstaló ninguna app. Usar entorno Android
   aislado con fixtures para APK, launcher, biometría, audio, TalkBack, fuente grande y capturas.
2. Ejecutar la matriz física de `docs/NEX-WIDGETS-08-DEVICE-QA.md` sobre los ocho widgets.
   Runtime serializado en Node no demuestra ajuste de layout, toque, actualización en frío o Headless JS real.
3. Revisar los avisos npm del informe `REVIEW.md`. Requieren confirmar alcance y autorizar
   cambios fuera de los cinco paquetes; no se ejecutó `npm audit fix` ni overrides.
4. Completar revisión visual integral contra la dirección aprobada y medir inicio/FPS/memoria
   en dispositivo. No hubo render nativo ni capturas nuevas; no se declara rediseño completo.
5. Continuar auditoría de concurrencia de notificaciones/restauración con cambios simultáneos
   de preferencias y transiciones de permisos durante una reconciliación. Son áreas pendientes
   de mayor cobertura, no defectos reproducidos y cerrados en esta sesión.

No repetir la investigación de U13.1-01 a U13.1-11 sin nueva evidencia. Ejecutar sus regresiones
antes de modificar esos flujos. Los checks verdes no sustituyen los pendientes anteriores.
