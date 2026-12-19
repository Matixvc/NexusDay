# NEX-WIDGETS-08 — Issues

## W08-BUILD-001 — JDK ausente

- Estado: Bloqueado ambiental.
- Severidad: P1 para APK, P0 no aplica.
- Evidencia: Gradle termina antes de configuración con `JAVA_HOME is not set`.
- Impacto: no se puede verificar Kotlin, manifiesto final, firma ni APK.
- Corrección: instalar/configurar JDK y Android SDK fuera de esta sesión, o autorizar EAS.
- Regresión: repetir Gradle, inspección de APK y pruebas nativas.

## W08-QA-001 — Dispositivo no disponible

- Estado: No verificable.
- Severidad: P1 de release candidate.
- Impacto: no se pueden afirmar renderizado, Headless JS en estados reales, biometría, TalkBack ni Android 17.
- Corrección: instalar APK firmada compatible en dispositivo autorizado y completar matriz.

## W08-SIGN-001 — Firma de actualización no demostrada

- Estado: Vigente.
- Evidencia: build Gradle local declara signing debug; no se consultaron keystores.
- Impacto: no se puede instalar encima de una versión existente de forma segura.
- Corrección: obtener la credencial correcta o usar variante QA aislada con autorización.
