# Verificación NEX-CLEANUP-14

Fecha: 2026-12-05. Todas las pruebas nuevas usan fixtures aislados en memoria.

- Baseline previo: npm test completo y export Android aprobados.
- Matriz final: npm test (45 node:test + suites encadenadas),
  lint, diff check, Expo install --check, Expo Doctor 20/20 y export Android aprobados.
- Último bloque: registro de widgets protegido; widget-system, widget-day-family y
  11 pruebas de runtime aprobadas. Suite/lint/export completos reejecutados: PASS.
- Pruebas rojas observadas antes de corregir validación, preferencias, recovery, retry,
  marcador de calendario, firma de snapshot, limpieza de avisos y registro de widgets.
- Se probaron restore parcial, nombre/tabs, fallo de journal, reintentos, años bisiestos,
  cambio de año, suspensión de clases, privacidad y los ocho renderers serializados.
- Benchmark real de notas 100/500/1000 aprobado. Benchmark calendario reproducible en
  `scripts/calendar-performance.cjs`; no se afirma rendimiento de teléfono.
- Revisión independiente final: sin hallazgos importantes en los cambios revisados.

| Export medido | Hermes | Assets | Total |
| --- | ---: | ---: | ---: |
| Inicial `.tmp-nex-cleanup-14-before` | 4 171 680 | 4 473 287 | 8 648 828 |
| Final `.tmp-nex-cleanup-14-after` | 4 171 822 | 4 473 287 | 8 648 970 |

Bytes, medidos nuevamente tras el último cambio. +142 bytes; sin reducción significativa
de tamaño ni modificación de assets. No extrapolar este resultado a tamaño de APK.

Logs locales (ignorados, conservados): `.tmp-nex-cleanup-14-tests.log`, `-lint.log`,
`-expo-check.log`, `-doctor.log`, `-after.log`, `-integrity.log`, `-*-red.log`.
Expo check/doctor necesitaron acceso autorizado a cachés fuera del workspace; TLS se
mantuvo habilitado mediante NODE_OPTIONS=--use-system-ca. No cambiaron dependencias.

Límites: Node evalúa contratos y callbacks con adaptadores simulados; varias suites
históricas también inspeccionan código. No equivale a integración de React Native
ni a prueba física. El export verifica Metro/Hermes/assets, **no compila una APK**.
Java/ADB no aparecen en PATH ni ubicaciones estándar verificadas; no hay JBR/Java en
Program Files ni adb/emulator en LocalAppData/Android/Sdk.

Pendiente: matriz [W08 de dispositivo](../NEX-WIDGETS-08-DEVICE-QA.md), build local
aislado, launcher/proceso cerrado, fuente 200 %, TalkBack, audio/biometría, alarmas reales
y actualización con fixtures. Sin instalación ni acceso a datos reales.
