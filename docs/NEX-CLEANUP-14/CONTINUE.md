# NEX-CLEANUP-14 — Continuación

Actualizado: 2026-12-05 (America/Santiago). Bloque local verificado; fase integral pendiente de Android y dependencias.
Rama `develop/nexusday-2.0`; HEAD inicial `ece86c552d7b361899ad72e36dac13d5c80f456a`.

- Inicio: 39 archivos rastreados modificados, más archivos nuevos de U13 y artefactos locales. Preservar todo ese trabajo.
- Versiones instaladas: Expo 58.1.1, React Native 0.88.1, React 19.3.0.
- Última operación segura: suite completa, lint y export Android reejecutados tras el último cambio del registro de widgets: PASS. Revisión independiente final sin hallazgos importantes.
- Correcciones: payload de restore, orden de preferencias/restore, parches y retries sobre estado confirmado, bloqueo de escritura ante recovery pendiente, avisos interrumpidos, marcadores/calendario indexado y firma de meses, registro de widgets malformado bloqueado.
- Restricciones: no tocar `NexusDay`, datos reales, claves, dependencias, permisos, firma, código CNG generado, marca pendiente ni historia Git. Sin commit, push, OTA o EAS remoto.
- Entorno: Java y ADB no encontrados en PATH; todavía sin build nativo o QA físico.
- Archivos U14: `src/services/{preferences,backupRestore,storage,widgetCalendarMonth,widgetSystem}.js`, `src/context/AppDataContext.js`, `src/components/ScheduleWidgetSync.js`; `scripts/{data-integrity-test,widget-calendar-notes-test,widget-sync-smoke-test,widget-system-test,calendar-performance}.cjs`. Retirado únicamente `src/components/devMode/TestButton.js` (ver decisiones). `.gitignore`, App.js, README, docs/PROJECT_STATUS y los siete documentos U14. El resto del diff pertenece al trabajo anterior: conservarlo.
- Benchmark sintético calendario: mediana 59,27 → 3,73 ms, 30 iteraciones, tres meses con 1000 eventos/200 cumpleaños/50 clases. No es rendimiento Android.
- npm audit actual: 83 entradas propagadas, 11 avisos únicos. Rutas transitivas identificadas; no ejecutar audit fix ni cambiar paquetes sin autorización.
- Validación final: `npm.cmd test` PASS (34 integridad + 11 runtime + todas las suites encadenadas); `npm.cmd run lint` PASS sin avisos ESLint; `git diff --check` PASS; `npx.cmd expo install --check` PASS; `npx.cmd expo-doctor` PASS 20/20; export Android PASS. Notas 100/500/1000 PASS. Logs `.tmp-nex-cleanup-14-*`, conservados e ignorados.
- Export final `.tmp-nex-cleanup-14-after`: Hermes 4 171 822 bytes, assets 4 473 287, total 8 648 970. +142 bytes frente al inicial; sin reducción de tamaño significativa. No es una APK.

## Pendientes y siguiente tarea exacta

1. **W08-BUILD-001 / W08-QA-001:** disponer de Java/Android SDK y dispositivo/emulador aislado con fixtures. Primero ejecutar `java -version` y `adb version`; después preparar build local CNG y ejecutar `docs/NEX-WIDGETS-08-DEVICE-QA.md`. No conectar datos reales ni lanzar EAS remoto. Esta es la siguiente tarea para cerrar validación nativa.
2. **Dependencias:** las rutas y severidades están en OPTIMIZATION.md. Seleccionar una combinación compatible de versiones y obtener autorización específica antes de instalar/actualizar; no ejecutar audit fix. No repetir el inventario ya realizado.
3. **Recursos:** los PNG activos suman 2 540 330 bytes. Se midió ahorro potencial de 306 434 bytes mediante recomprimir IDAT en memoria, sin cambiar el flujo descomprimido. Antes de aplicar, resolver tratamiento de metadatos caBX/procedencia; no se modificaron imágenes. Logo/splash/históricos siguen conservados.
4. **Cobertura futura:** concurrencia de edición de entidades mientras resync programa avisos y cambios repetidos de permiso; se corrigió la compensación por disposición, pero no se afirma cobertura de todas las intercalaciones. Reproducir con fixtures antes de modificar.

No quedan fallos de la matriz requerida ni defectos reproducidos de este bloque sin corregir.
Eso no demuestra ausencia absoluta de P0/P1 ni preparación comercial. No rehacer U13
ni los casos C14-01 a C14-09 salvo cambios o evidencia nueva. Conservar las pruebas rojas
locales como trazabilidad; no limpiar artefactos, `NexusDay`, respaldos ni datos reales.
