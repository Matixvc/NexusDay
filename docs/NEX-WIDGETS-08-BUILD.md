# NEX-WIDGETS-08 — Build audit

Fecha: 2026-12-01  
Rama: `develop/nexusday-2.0`  
Commit base observado: `4be0ff154f18f8bc060a77026922d235443993fc`

## Resultado

- CNG prebuild Android: realizado previamente y reproducible.
- Gradle/Kotlin/APK: bloqueado antes de iniciar por ausencia de Java/JDK.
- APK: no existe ni se declara generada.
- EAS remoto: no iniciado; requiere autorización explícita.

## Evidencia de herramientas

`java -version`, `where java`, `where adb` y `where gradle` no encontraron herramientas. `android/gradlew.bat -p android :app:assembleRelease --offline` terminó con `JAVA_HOME is not set and no 'java' command could be found in your PATH`.

## Configuración auditada

- Package ID: `com.matix03.nexusday`.
- VersionName: `1.4.0`.
- VersionCode generado: `1`; debe incrementarse mediante el flujo de release antes de actualizar una instalación existente.
- Ocho providers declarados/generados: Mi Día, Rutinas, Próxima Clase, Calendario, Nota Instantánea, Mis Notas, Nota Adhesiva y Horario legado.
- Servicio `NexusWidgetActionService`: `android:exported="false"`.
- No se agregaron permisos.
- `eas.json` ya contiene `preview` con distribución interna, APK y canal `preview`; es equivalente al perfil `widget-qa` sin necesidad de duplicarlo.
- `app.config.js` y credenciales locales no fueron encontrados/consultados fuera del alcance seguro.

## Ruta autorizable futura

Con JDK/Android SDK disponible y autorización para build remoto si aplica:

```powershell
java -version
$env:JAVA_HOME = '<JDK>'
$env:ANDROID_HOME = '<SDK>'
./android/gradlew.bat -p android :app:assembleRelease
```

Si se elige EAS, el comando previsto es `eas build --platform android --profile preview`. No ejecutado. La documentación de Expo confirma que `distribution: internal` o `android.buildType: apk` produce un APK instalable; el AAB no se instala directamente en un dispositivo. Fuente: <https://docs.expo.dev/build-reference/apk/>.

## Firma y datos

La variante generada por CNG usa firma debug en `android/app/build.gradle`; no es una firma compatible demostrada para actualizar una instalación real. Android exige mismo application ID, certificado compatible y versionCode válido para una actualización. Fuente: <https://developer.android.com/google/play/app-updates>.

No se desinstala ninguna aplicación, no se toca almacenamiento real y no se inspeccionan credenciales/keystores.
