# Decisiones de limpieza

Fecha: 2026-12-04. A necesario; B consolidable; C obsoleto demostrado;
D dudoso; E histórico/sensible. Solo C de bajo riesgo se elimina.

| Ruta / candidato | Clase | Evidencia y decisión |
| --- | --- | --- |
| `src/components/devMode/TestButton.js` | C | Solo contiene un componente exportado; no hay consumidores de `TestButton`, rutas ni registros. DeveloperMode usa los controles compartidos activos. Retirar este archivo concreto. |
| `src/data/seeds.js` | E | Sin consumidores actuales; describe el antiguo arranque con datos de ejemplo. Conservar por relación histórica con inicialización/persistencia. |
| `assets/splash-icon.png` | E | SHA-256 idéntico a `android-icon-foreground.png`; sin enlace activo de splash. Conservar marca pendiente y referencia del informe visual 09. |
| `assets/welcome-bg.jpg` | D | Sin referencia en fuentes/configuración revisadas; procedencia/uso de diseño no demostrados. Conservar. |
| Once recursos `assets/nex/` sin consumo de aplicación | E | Inventariados en `docs/nex-assets-catalog.md`; conservar la biblioteca visual histórica. |
| `assets/fonts/OFL.txt` | A | Licencia de tipografía, no necesita import JS. Conservar. |
| `assets/nexusday-onboarding.png` | A | Lo exige un test histórico; conservar sin falsear el test para borrarlo. |
| `expo-updates` | A | Configuración nativa `updates.url`/`runtimeVersion` y EAS aunque no exista import JS. |
| `react-native-tab-view`, `react-native-pager-view` | A | Dependencias de React Navigation material-top-tabs; no retirar por falta de import directo. |
| `.tmp-nex-*` | E | Artefactos de pruebas/exports de varias fases. Conservar; excluir de Git con un patrón limitado a la raíz. |
| Pruebas, docs, logo/design, CNG, providers y Headless JS | A/E | Conservar. Android invoca providers indirectamente. |
| Barridos de calendario y bucles de enlace de avisos | B | Consolidar por fecha/día y campo de notificación; pruebas conductuales antes/después. |

Antes de retirar TestButton se buscaron ruta, nombre y exports en `src`, `scripts`,
`plugins`, `docs`, `App.js`, `index.js`, `app.json`, `package.json`, `eas.json`, README y
`android/app/src/main`. Solo aparece su propia definición. Se revisaron imports dinámicos,
registro de rutas/Headless, configuración CNG y manifest/providers; ninguno registra ese
componente React. No hay Metro/Babel personalizados en raíz. No participa de respaldos,
assets o firma. La retirada se valida con lint, suite y export; no se borra ningún test.

No se mueve la arquitectura por estética. Ninguna dependencia, clave o identidad nativa
cambia. No se abre ni modifica el elemento protegido `NexusDay`.
