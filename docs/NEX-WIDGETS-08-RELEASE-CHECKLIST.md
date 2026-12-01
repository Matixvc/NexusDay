# NEX-WIDGETS-08 — Release checklist

## Antes del build

- [ ] Rama de trabajo correcta; sin secretos ni archivo `NexusDay` en artefactos.
- [ ] `npm.cmd test`, lint, Expo check/doctor y export Android verdes.
- [ ] JDK, Android SDK, Gradle y herramientas de firma identificados.
- [ ] VersionCode superior al instalado.
- [ ] Package ID sin cambios.
- [ ] Certificado de actualización verificado contra la instalación objetivo.
- [ ] Backup externo leído y validado.

## Build

- [ ] Gradle termina correctamente.
- [ ] Kotlin compila.
- [ ] APK existe; registrar tamaño y SHA-256.
- [ ] Package/version/firma inspeccionados.
- [ ] Ocho providers y servicio Headless JS presentes.
- [ ] No hay permisos inesperados.

## Dispositivo

- [ ] Instalación sobre la anterior sin desinstalar.
- [ ] Datos y widgets existentes conservados.
- [ ] Siete widgets nuevos visibles y funcionales.
- [ ] Persistencia, privacidad ND-01, backups ND-02 y acciones Headless verificadas.
- [ ] TalkBack, fuente 200 %, tamaños, contraste y botón Atrás verificados.
- [ ] Force-stop documentado como condición Android, no como garantía.

## Distribución

- [ ] QA físico firmado por responsable.
- [ ] Política de privacidad y Data safety revisadas.
- [ ] No publicar OTA/APK desde esta fase sin autorización.
