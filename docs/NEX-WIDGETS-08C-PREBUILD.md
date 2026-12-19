# NEX-WIDGETS-08C — Informe PRE-BUILD EAS

Fecha: 2026-12-01  
Rama: `develop/nexusday-2.0`  
Commit observado: `4be0ff154f18f8bc060a77026922d235443993fc`

## Configuración verificada

- Package ID: `com.matix03.nexusday`.
- VersionName: `1.4.0`.
- VersionCode nativo actual: `1`.
- Providers: 8 declarados en `app.json` y 8 providers generados en `android/`.
- Headless JS: tarea `NexusWidgetAction`, servicio `NexusWidgetActionService`, servicio no exportado.
- Perfil `preview`: `distribution: internal`, `android.buildType: apk`, `autoIncrement: true`, canal `preview`.
- El bundle es autónomo: el perfil no usa `developmentClient` y el build release ejecuta `export:embed`; no depende de Metro.
- `.easignore` excluye `android/` generado para que CNG lo regenere, credenciales, backups, bases locales, `.env`, `dist`, `node_modules` y `/NexusDay`.
- Fuentes requeridas (`app.json`, `eas.json`, `package-lock.json`, `index.js`, plugin, servicio y los ocho widgets) existen y no coinciden con exclusiones.

## Firma y actualización

No se consultaron ni mostraron credenciales. La firma que EAS usaría no puede determinarse desde el repositorio sin consultar credenciales remotas. La actualización sobre una instalación existente queda **bloqueada/no verificable** hasta confirmar que el certificado EAS coincide con el instalado. No se debe desinstalar para resolverlo.

## Bloqueo de ejecución

`eas.json` contiene:

```json
"cli": { "appVersionSource": "remote", "requireCommit": true }
```

El working tree contiene cambios locales y archivos fuente nuevos sin commit. Ejecutar EAS con esta política puede ser rechazado por no tener un commit limpio. El objetivo exige incluir esos archivos, pero las restricciones prohíben crear commits. No se ejecutó `eas build`.

La invocación local de `eas.cmd --version` tampoco produjo versión: terminó con un error del entorno (`uv_os_get_passwd`, `ENOMEM`), no con un resultado de disponibilidad de cuenta.

## Comando exacto pendiente

```powershell
eas build --platform android --profile preview
```

No ejecutado. Requiere autorización explícita y resolver primero `requireCommit`/estado Git, credenciales de firma y disponibilidad de cuenta EAS. La configuración de APK interna coincide con la guía oficial de Expo: <https://docs.expo.dev/build-reference/apk/>.

## Estado final

**No preparado para autorización inmediata de build:** configuración técnica preparada, pero bloqueado por política de commit, firma no verificable y error ambiental del CLI. No existe APK creada ni se realizó instalación o QA físico.

### Para desbloquear

1. Autorizar un commit que incluya únicamente el alcance NexusDay, o autorizar una modificación revisada de `requireCommit`.
2. Confirmar la cuenta/proyecto EAS y método de firma sin exponer secretos.
3. Reintentar `eas.cmd --version`/build con el entorno EAS operativo.

