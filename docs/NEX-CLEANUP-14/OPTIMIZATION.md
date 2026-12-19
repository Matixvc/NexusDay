# Medición y recursos

## Calendario

Mismo host y fixture: 1000 eventos, 200 cumpleaños, 50 clases, tres meses; cinco
calentamientos y 30 muestras. Código real, no una copia del algoritmo.

| Medida | Antes | Después |
| --- | ---: | ---: |
| Mediana | 59,27 ms | 3,73 ms |
| P95 | 81,52 ms | 5,71 ms |
| Snapshot serializado | 240 468 bytes | 239 712 bytes |

Se eliminan búsquedas completas repetidas por celda y se reutiliza la agenda seleccionada.
La reducción del snapshot corresponde a marcadores de avisos desactivados corregidos.
Reproducir con `node scripts/calendar-performance.cjs`. Son tiempos Node del host,
no medidas de arranque/FPS/memoria/batería Android. Las marcas de tiempo por mes ya no
provocan publicaciones de calendario cuando su contenido permanece igual.

## Tamaño

Export inicial actual: Hermes 4 171 680 bytes; assets 4 473 287; total 8 648 828.
Export final: Hermes 4 171 822 bytes; assets 4 473 287; total 8 648 970 (+142 bytes).
Medición completa en QA. No hubo una reducción
significativa de bundle por eliminar un módulo que Metro ya dejaba fuera.

Los PNG activos `nexusday-empty-calendar.png` (1 692 649 bytes) y
`nexusday-empty-notes.png` (847 681) siguen sumando 2 540 330 bytes. Medición actual,
coincidente con la referencia histórica. Ambos tienen 1448×1086 píxeles y contenido
ancilar `caBX`; se conservaron sin cambiar ilustración ni metadatos.
Un experimento en memoria con zlib nivel 9 conservó el flujo descomprimido y redujo IDAT
en 257 670 y 48 764 bytes respectivamente. **No aplicado a assets**: requiere revisar
el tratamiento de metadatos/procedencia antes de convertirlo en un recurso distribuible.
No se hizo conversión con pérdidas ni sustitución de marca.

`nexusday-onboarding.png` (2 086 605 bytes) tiene referencias de test; `welcome-bg.jpg`
(1 702 643) se conserva como dudoso. Splash/foreground comparten hash, pero se conserva
marca pendiente. Manrope y licencia siguen presentes. No se instalaron optimizadores.

## Dependencias y seguridad

Consulta npm audit del 2026-12-04: 83 entradas propagadas (30 críticas, 38 altas,
13 moderadas, 2 bajas), **11 avisos únicos**; todos con `fixAvailable: false`.
No equivale a 83 fallos explotables en Hermes. Sin audit fix, overrides ni actualizaciones.

| Paquete instalado | Avisos / severidad | Ruta y exposición observada |
| --- | --- | --- |
| cross-spawn 7.0.6 | 3; crítica/alta | ESLint, Expo spawn-async, debugger-shell: ejecución Node/Windows |
| shell-quote 1.10.0 | 1; crítica | React Native → react-devtools-core: herramientas de desarrollo |
| ws 7.5.13 | 1; alta | Metro, dev middleware y devtools; ws 8.23.1 también está instalado |
| zod 3.25.76 | 1; alta | eslint-plugin-react-hooks: herramientas de lint |
| minimatch 10.2.6 | 2; moderada | Expo fingerprint y typescript-eslint; también existe 3.1.5 |
| node-forge 1.4.3 | 1; baja | Expo CLI y code-signing-certificates; herramientas de certificados |
| terser 5.51.2 | 1; moderada | Metro minifier: generación de bundle |
| uuid 3.4.0 | 1; moderada | @expo/ngrok: túnel de desarrollo |

Rutas verificadas con `npm ls ... --all`. La exposición Android es una inferencia de
esas rutas, no una auditoría nativa que descarte explotación. Queda pendiente seleccionar
actualizaciones compatibles y autorizarlas específicamente. Dos versiones de Metro
(0.88.1 y 0.87.2) llegan por Expo/RN; no deduplicarlas mediante overrides a ciegas.
expo-updates y tab-view tienen usos nativos/transitivos aunque falte un import de app.

Fuentes contrastadas: [cross-spawn](https://github.com/advisories/GHSA-ghv9-86vm-4v8m),
[shell-quote](https://github.com/advisories/GHSA-pqg4-j6r4-53mv),
[ws](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) y
[Zod](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5).
