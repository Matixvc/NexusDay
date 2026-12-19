# NEX-AUDIT-05 — Roadmap de mejora

Fecha: 2026-12-01. Este plan conserva React Navigation 7, JavaScript, Expo SDK 58, los nombres de ruta y las claves `@nexusday/v1/*`. No autoriza por sí mismo dependencias, builds, cambios nativos, pagos ni IA.

## Principios de secuencia

- Estabilidad y verdad del producto antes que decoración.
- Cambios pequeños con una prueba que falle antes y pase después.
- Separar entregas OTA de cambios que exigen APK/AAB.
- No migrar datos, framework o estado global sin beneficio medido.

## NEX-IMPROVE-06A — Estabilidad y problemas críticos

**Objetivo:** cerrar NEX-AUDIT-05-01, 04, 05, 06, 11 y preparar 12.

**Alcance:**

- Convertir preferencias, nombre, tabs y tema en escrituras async observables/serializadas.
- Mostrar error/reintento o revertir estado cuando falle el almacenamiento.
- Cambiar copy “Protegido” por una descripción inequívoca del bloqueo local.
- Crear política pública y borrador Data safety basado en comportamiento real.
- Ejecutar matriz de sonido Motorola y accesibilidad Android.
- Auditar permisos contra el manifiesto generado, sin retirarlos hasta demostrar que sobran.

**Archivos probables:** `AppDataContext.js`, `ThemeContext.js`, `storage.js`, `SettingsScreen.js`, `privacy.js`, `notifications.js`, tests y documentación comercial nueva.

**Dependencias:** dispositivo Android; fixtures aislados; autorización separada si se requiere build.

**Riesgos:** cambiar orden de actualización de UI; confundir fallo de preferencia con recuperación de colecciones; canal de notificación heredado.

**Pruebas:** fallo inyectado de AsyncStorage; reinicio; instalación limpia/actualización; foreground/background/cerrada; DND/volúmenes/canales; TalkBack y 200 %.

**Aceptación:** ninguna acción informa guardado si persistencia falla; no se pierde ninguna colección; copy distingue bloqueo/cifrado; sonido queda confirmado o documentado con causa reproducible; checklist Play tiene evidencias.

**Compatibilidad:** sin cambio de claves/esquemas. La lógica/copy es OTA; permisos, canal/plugin o manifiesto requieren APK/AAB.

## NEX-IMPROVE-06B — Arquitectura y componentes

**Objetivo:** resolver 07, 08 y reducir riesgo sin reescritura.

**Alcance:**

- Separar snapshots de datos y acciones para reducir rerenders.
- Extraer de Settings secciones Perfil/Apariencia/Permisos/Privacidad/Datos.
- Extraer editor/controlador de Notas, agenda/editores de Calendario y formulario de Horario.
- Mantener servicios como frontera de negocio/plataforma.
- Añadir tests renderizados para crear/editar/borrar, borradores y errores.

**Archivos:** `src/context`, cuatro pantallas grandes, nuevos componentes/hooks bajo carpetas existentes, scripts/tests.

**Dependencias:** 06A; decidir runner de tests en fase autorizada y justificar cualquier devDependency.

**Riesgos:** closures obsoletos, orden de reconciliación, navegación y foco.

**Pruebas:** suite actual, tests de componente, conteo de renders con Profiler en flows frecuentes.

**Aceptación:** rutas y UI pública conservadas; módulos con responsabilidad identificable; ninguna regresión de restore/notificaciones; reducción medida del radio de render.

**Compatibilidad:** OTA; datos sin cambios.

## NEX-IMPROVE-06C — Experiencia visual premium y adaptativa

**Objetivo:** resolver 02 y defectos visuales observados, no imaginados.

**Alcance:**

- Capturas base en 320/360/390/430 dp, Blanco/Oscuro/Nex y 200 %.
- Layouts con max-width y, en ancho expandido, dos paneles para Horario/Calendario/Notas cuando aporten valor.
- Revisar jerarquía, repetición de tarjetas, truncamientos, safe areas, teclado y Atrás.
- Migrar gradualmente el motor de temas solo si pruebas/perfil justifican el costo.

**Archivos:** temas, primitivas, navegación y pantallas afectadas; `app.json` solo con fase nativa aprobada.

**Dependencias:** 06B; emuladores Tablet/Fold y dispositivos teléfono.

**Riesgos:** expandir alcance a rediseño total; romper gestos del pager/calendario; pérdida de estado al redimensionar.

**Pruebas:** matriz screenshot, TalkBack, rotación, split-screen, borradores, contraste y targets.

**Aceptación:** contenido alcanzable sin overlap; estado preservado; navegación usable en ancho compacto/medio/expandido; cero afirmaciones visuales sin captura.

**Compatibilidad:** UI generalmente OTA; retirar orientación/configuración requiere APK/AAB.

## NEX-IMPROVE-06D — Branding

**Objetivo:** cerrar una identidad de launcher reconocible.

**Alcance:**

- Refinar propuesta Geométrica como primera candidata; Continuidad como alternativa.
- Prueba ciega a 16/24/48 px, monocromo, fondos y máscaras de launcher.
- Exportar foreground/background/monochrome, splash, favicon y wordmark.
- Mantener órbita espacial para Nex AI si se conserva.

**Archivos:** `assets`, `app.json`, catálogo/decisión de marca; CNG generado por herramienta, no edición manual.

**Dependencias:** decisión explícita del propietario; licencias y archivos maestros.

**Riesgos:** N genérica; recorte adaptive icon; confusión IA/producto.

**Pruebas:** launchers Pixel/Motorola/Samsung, iconos temáticos, escala de grises y baja visión.

**Aceptación:** símbolo reconocible, zona segura correcta y assets reproducibles.

**Compatibilidad:** requiere APK/AAB; no entregar solo por OTA.

## NEX-IMPROVE-06E — Rendimiento y accesibilidad

**Objetivo:** optimizar solo problemas demostrables y cerrar 03/11.

**Alcance:**

- Medir arranque frío/caliente, renders, scroll Notas/Calendario, memoria y widget update.
- Añadir pruebas de componente y smoke E2E Android.
- Accessibility Scanner, TalkBack, teclado, movimiento reducido y contraste sobre imágenes.
- Corregir los defectos reproducibles; documentar métricas y entorno.

**Dependencias:** 06B/06C; build de perfil/release; fixtures grandes aislados.

**Riesgos:** optimización especulativa; mediciones debug engañosas.

**Pruebas:** profiler release, listas grandes, rotación, 200 %, navegación completa.

**Aceptación:** baseline reproducible; ninguna regresión P1; lista de riesgos residuales.

**Compatibilidad:** depende del hallazgo; cambios JS OTA, módulos/configuración APK.

## NEX-IMPROVE-06F — Release Candidate

**Objetivo:** producir una candidata verificable, no solo una exportación JS.

**Alcance:**

- Reconfirmar requisitos Play vigentes.
- Target API, AAB, firma/Play App Signing, versionCode/runtimeVersion/canales.
- Política, Data safety, permisos, licencias, ficha, capturas y soporte.
- Instalación limpia y actualización desde versión pública preservando datos.
- Widgets, alarmas, biometría, backups y recuperación en release.

**Dependencias:** todas las fases anteriores; autorización de build/publicación separada.

**Riesgos:** divergencia runtime/API, firma histórica, exact alarm policy, assets nativos.

**Pruebas:** comandos de AGENTS.md, build nativo release, Play pre-launch, matriz real y rollback de actualización.

**Aceptación:** todos los checks obligatorios verdes; cero P0/P1 vigentes; artefacto instalable; datos históricos preservados; documentación coincide con comportamiento.

**Compatibilidad:** APK/AAB obligatoria; OTA posterior solo dentro de runtime compatible.

## Orden recomendado

`06A → 06B → 06C → 06D → 06E → 06F`.

Branding puede diseñarse en paralelo a 06C, pero no debe integrarse antes de cerrar la geometría ni desplazar estabilidad/QA.
