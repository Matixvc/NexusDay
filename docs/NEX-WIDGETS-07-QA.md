# NEX-WIDGETS-07 — QA y matriz Android

## Automatizado

| Área | Prueba | Estado |
|---|---|---|
| Catálogo y normalización | `npm run test:widget-system` | Implementada |
| Registro serializado | alta, cambio y baja idempotente | Implementada |
| Acciones | duplicado, vencimiento y fallo parcial | Implementada |
| Familia diaria | orden, privacidad, finalizados, fecha y recurrencia | Implementada |
| Puente CNG | provider, servicio headless, wake lock y escritor único | Implementada |
| Widgets heredados | schedule/day/calendar/sync/responsive | Existente; ejecutar por bloque |
| 06A | preferencias, cola, retry y reinicio | Verificada 2026-12-01 |

## Matriz física pendiente

Probar una APK local en Android 12, 14 y 16 cuando haya dispositivo/emulador disponible, incluyendo Motorola Launcher:

- 2×1, 2×2, 4×2, 4×4 y redimensionamiento intermedio.
- Claro, oscuro, Nex y contraste; fuente 100 %, 150 % y 200 %.
- TalkBack: orden, etiquetas sin contenido privado y objetivos accionables.
- App abierta, background, proceso eliminado, force-stop y reinicio.
- Dos widgets actuando sobre la misma rutina; doble toque; cambio de día durante operación.
- Suspensión próxima a alarma; solo la ocurrencia y avisos correctos.
- Eliminación de widget durante acción y actualización de APK conservando configuración.

No se considera verificado físicamente hasta ejecutar esta matriz. El export Android solo valida el bundle JavaScript.

### Límite de interacción

Verificar Rutinas y Próxima Clase con la app en foreground, background, retirada de recientes y proceso terminado. La APK nueva usa Headless JS y ya no depende del listener de React. Después de `force-stop`, Android 15 puede deshabilitar temporalmente widgets y no se exige ejecución. El widget debe permanecer pendiente o mostrar error, nunca éxito no confirmado.

Prebuild CNG fue verificado. La compilación Kotlin local quedó bloqueada porque el entorno no contiene JDK/JBR ni `JAVA_HOME`; no se considera build nativo aprobado hasta compilar e instalar una APK.

## Puertas de fase

Tras cada bloque: prueba específica, pruebas de widgets existentes, lint y `git diff --check`. Al cierre: suite completa, `expo install --check`, `expo-doctor`, export Android y build nativo local si hubo cambios en catálogo/config plugin.

## Matriz Motorola Edge 60 Fusion / Android 17

Pendiente: instalar una APK firmada compatible sobre la anterior; confirmar datos/widgets; agregar los providers de notas; probar calendario, captura, filtros, ND-01, tamaños y TalkBack al 200 %. Repetir abierta, background, retirada de recientes, proceso eliminado y reinicio. `force-stop` no es garantía. Medir memoria, latencia y batería solo en dispositivo.

Localmente 07D–07F aprobó pruebas conductuales, lint, export y prebuild. Se generaron ocho providers: siete variantes actuales más el horario legado preservado. Kotlin/APK siguen sin validar por falta de JDK.
