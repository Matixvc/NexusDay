# NEX-WIDGETS-07 — Informe de implementación

## 2026-12-01 — Bloque 07A/07B.1

Estado: 07A implementada; fundamento 07B implementado; 07C–07G pendientes.

### Implementado

- Auditoría de los tres widgets y su sincronización.
- Matriz de capacidad real de Expo 58/Android.
- Catálogo y configuración normalizada de siete variantes.
- Registro lógico persistible, serializado y tolerante a fallos.
- Coordinador de acciones con validación, antigüedad, idempotencia y fallo parcial recuperable.
- Pruebas conductuales del motor.

### Preservado

- Datos `@nexusday/v1/*`, widgets anteriores, configuración Expo, permisos y trabajo local de 06A/visual.
- El archivo no rastreado `NexusDay` no fue abierto ni modificado.

### Compatibilidad

Este bloque es solo JavaScript y puede distribuirse por OTA cuando no se conecte a nuevos widgets declarados. Añadir las cuatro variantes restantes al catálogo Android requiere una APK nueva.

### Pendiente exacto al cerrar 07B.1 (resuelto en el bloque siguiente)

Conectar persistencia bajo una clave nueva, listeners de interacción y snapshots de Rutinas/Próxima Clase. Luego añadir interfaces del catálogo una por una. La configuración física por instancia no es viable con la API pública de `expo-widgets` 58 y necesita decisión sobre capa nativa.

## 2026-12-01 — Bloque 07B.2/07C

Estado: motor 07B conectado; familia Día a Día implementada en JavaScript y declarada en Android; QA físico pendiente.

| Widget | JavaScript | Dominio real | Android declarado | Interacción verificada | QA físico |
|---|---|---|---|---|---|
| Mi Día | Sí, agenda adaptable y finalizados | Lectura de actividades, rutinas y eventos | Sí, preservado | Solo consulta | Pendiente |
| Rutinas | Sí, progreso, orden y estados | `toggleRoutineCompletion` confirmado | Sí, nuevo provider | Pruebas conductuales; listener con proceso vivo | Pendiente |
| Próxima Clase | Sí, estados y confirmación | `updateActivity`, cancelación y reprogramación | Sí, nuevo provider | Pruebas conductuales y fallos parciales | Pendiente |

### Motor compartido

- Registro persistente en `@nexusday/widgets/v1/registry`, con esquema 1, lectura segura y escrituras serializadas.
- Targets versionados con entidad, fecha y revisión; eventos vencidos/duplicados son rechazados.
- Los fallos mantienen el snapshot confirmado y publican error recuperable.
- Suspender una clase modifica solo `suspended[dateKey]`, cancela el aviso enlazado y programa la siguiente ocurrencia activa. Un fallo de reconciliación se informa como parcial con `committed: true`.

### APK y limitaciones

`app.json` ahora declara `RoutinesWidget` y `NextClassWidget`; requiere prebuild y APK nueva. No se ejecutó prebuild ni build nativo. Expo documenta que el listener de interacción solo funciona mientras el proceso está vivo, por lo que una acción garantizada tras `force-stop` requiere una integración nativa mínima todavía no autorizada. No se simula éxito cuando el listener no confirma persistencia.

### Continuación definida al cerrar 07C JavaScript (parcialmente resuelta abajo)

1. Ejecutar prebuild/build local y probar los cinco providers en launcher.
2. Implementar un config plugin/receiver nativo seguro para acciones con proceso muerto.
3. Completar UI de selección individual de rutinas cuando exista identidad física por instancia.

## 2026-12-01 — Integración nativa 07C

### Arquitectura implementada

- Config plugin CNG `plugins/withNexusWidgetHeadlessActions.js`.
- `NexusWidgetActionService` generado como servicio no exportado.
- Providers generados interceptan únicamente targets `nex1`, arrancan Headless JS, adquieren wake lock y conservan el comportamiento de Expo.
- Tarea global `NexusWidgetAction` registrada antes de la raíz React.
- `widgetHeadlessTask.js` usa los mismos repositorios y servicios de persistencia/notificaciones; no existe escritor Kotlin de datos.
- Se retiró el listener React como escritor para evitar que un toque ejecute dos veces.
- Rutinas cambió de toggle a operación convergente con estado deseado.

### Verificación

- Prueba estática del config plugin, manifiesto, servicio, registro headless y escritor único.
- Prebuild Android ejecutado correctamente; los cinco providers generados contienen el puente y el manifiesto contiene el servicio no exportado.
- Compilación Kotlin no ejecutada: no hay Java/JDK instalado ni `JAVA_HOME` configurado en el entorno.
- QA físico y comportamiento real con proceso terminado permanecen pendientes.

### Compatibilidad

Requiere APK nueva. Una APK anterior no contiene el servicio ni los providers nuevos; OTA no puede añadirlos. No se añadieron permisos, dependencias, cambios de package ID ni firma.

### Comportamiento esperado

- App abierta, background o retirada de recientes: el toque inicia Headless JS sin abrir una pantalla.
- Proceso terminado por el sistema: Android puede recrear el proceso para el servicio; pendiente de prueba física.
- Reinicio: los widgets son restaurados por Android y vuelven a operar cuando el sistema los habilita; pendiente de prueba.
- Force-stop: Android puede deshabilitar widgets temporalmente, especialmente desde Android 15; no se promete ejecución.

## 07D–07G — cierre honesto

- **Implementado y probado en JS:** mes/bisiesto/agenda, redacción y paginación de notas, configuración lógica.
- **Implementado sin prueba física:** tres providers de notas, enlaces validados, navegación mensual y apertura con ND-01.
- **Parcial:** estilos/filtros por instancia física, paginación visual completa y ajustes desde el widget.
- **Bloqueado:** `appWidgetId → configuración`, enumeración de instancias y compilación Kotlin/APK (sin JDK).
- **No implementado deliberadamente:** teclado dentro del widget, vídeo y nuevos esquemas de notas.

Exige APK nueva; OTA no registra providers ni receivers. El QA en Motorola/Android 17 sigue pendiente y no se inventan resultados.
