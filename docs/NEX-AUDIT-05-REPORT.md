# NEX-AUDIT-05 — Auditoría integral de arquitectura, UX/UI y producto

Fecha de consulta y ejecución: 2026-12-01. Modo: solo lectura del producto; únicamente se crean los tres informes NEX-AUDIT-05. Plataforma evaluada: Android. Rama: `develop/nexusday-2.0`.

## 1. Resumen ejecutivo

NexusDay tiene una base local-first coherente, contratos de datos defensivos y una suite estática amplia. No se encontró un P0 confirmado ni evidencia de pérdida activa de datos en las seis colecciones históricas. La restauración ND-02 es una de las áreas mejor resueltas: valida esquemas, conserva compatibilidad, usa un journal de estado anterior, verifica escrituras y recupera antes de hidratar.

El proyecto todavía no está listo para declararse Release Candidate de Google Play. Los bloqueos de calidad más importantes son: preferencias que parecen guardadas aunque la escritura pueda fallar; ausencia de QA físico y de pruebas reales de componentes/navegación; orientación fija en retrato cuando Android/Play exigen adaptación a ventanas grandes; protección privada que controla la interfaz pero no cifra el almacenamiento; y preparación comercial incompleta (política pública, Data safety, matriz de permisos, AAB y pruebas de actualización).

La dirección visual es más consistente que una interfaz Expo genérica: Manrope real, tokens, roles semánticos, objetivos táctiles y componentes compartidos están presentes. Sin capturas de la app ejecutándose no es profesional afirmar que la composición, el contraste perceptual, los cortes o el movimiento sean correctos. La comparación de logos sí fue inspeccionada físicamente como archivo rasterizado: la propuesta Geométrica es la más robusta en reducción.

Prioridades inmediatas:

1. Hacer confiable y observable el guardado de preferencias/perfil.
2. Crear una matriz Android real y pruebas de interacción que complementen los smoke tests de fuente.
3. Preparar layouts adaptativos y retirar la dependencia de `orientation: portrait` antes del target API 36/37.
4. Alinear privacidad, respaldo, permisos y texto comercial con sus límites reales.
5. Reducir el acoplamiento del contexto y de las pantallas grandes por cortes funcionales, no por una reescritura.

## 2. Estado Git inicial

- Rama: `develop/nexusday-2.0`.
- HEAD: `4be0ff154f18f8bc060a77026922d235443993fc`.
- Relación remota: un commit por delante de `origin/develop/nexusday-2.0`.
- Modificados preexistentes: `package.json`, `src/components/ui/primitives.js`, `src/screens/CalendarScreen.js`, `src/screens/HomeScreen.js`, `src/screens/NotesScreen.js`, `src/screens/RoutinesScreen.js`, `src/screens/SettingsScreen.js`, `src/screens/home/DaySections.js`.
- No rastreados preexistentes: `NexusDay`, `docs/NEX-VISUAL-04-REPORT.md`, comparación HTML/PNG de logos y `scripts/visual-04-polish-smoke-test.cjs`.
- `git diff --check`: sin errores; avisos LF/CRLF en tres archivos.
- `git diff --stat`: 107 inserciones y 9 eliminaciones en ocho archivos.
- El archivo no rastreado `NexusDay` no fue abierto, modificado, borrado ni incorporado.

## 3. Skills realmente utilizadas

| Skill | Instrucciones | Propósito y acciones | Limitaciones |
| --- | --- | --- | --- |
| `android-app-architect` | `.agents/skills/android-app-architect/SKILL.md` | Coordinó arquitectura, datos, UX/UI, Android, seguridad, rendimiento, benchmark y roadmap. | Auditoría estática; no aporta dispositivo físico. |

Se inspeccionaron `coder:review-and-improve` y `app-development:app-review`, pero no se utilizaron: obligan a puntuaciones estimativas y flujos promocionales incompatibles con la evidencia y el formato exigidos. No se simuló ninguna otra skill.

## 4. Estado real del proyecto

- `package.json` y `app.json`: NexusDay 1.4.0, Expo `~58.1.0`, React Native `0.88.1`, React `19.3.0`, React Navigation 7 y AsyncStorage 2.2.0.
- La matriz oficial de Expo confirma que SDK 58 corresponde a React Native 0.88 y React 19.3: <https://docs.expo.dev/versions/latest/>.
- Expo Notifications instalado `~58.1.10`, coincidente con la versión recomendada de SDK 58: <https://docs.expo.dev/versions/v58.0.0/sdk/notifications/>.
- Arquitectura: pantallas en `src/screens`, UI compartida en `src/components`, estado en `src/context`, lógica en `src/services`, conforme al contrato del repositorio.
- Persistencia: seis dominios históricos más `routines`, manteniendo claves `@nexusday/v1/*`.
- Navegación: cuatro destinos primarios en un top-tab pager presentado abajo y secundarios en native stack; nombres de ruta preservados.
- Android: tres widgets CNG, notificaciones locales, grabación, autenticación local y alarmas exactas.
- `app.json` fija retrato, iconos adaptativos, runtime 1.4.0 y canal EAS Update.

## 5. Mapa de arquitectura y flujo de datos

```text
App.js
├─ ThemeProvider ── ThemeContext ── theme/surfaces/accents
├─ AppDataProvider
│  ├─ 6 × usePersistentCollection ── storage ── AsyncStorage
│  ├─ useRoutineCollection ── routine repository ── AsyncStorage
│  ├─ backupRestore ── journal/rollback/validation
│  └─ reminders/notifications ── expo-notifications
├─ ScheduleWidgetSync ── snapshots ── expo-widgets
└─ RootNavigator
   ├─ pager primario: Inicio, Notas, Calendario, Ajustes
   └─ stack secundario: Horario, Hábitos, Gastos, Cumpleaños, Nex AI, etc.
```

Puntos sólidos:

- Las mutaciones de colecciones se serializan y publican después de persistir (`storage.js`, `usePersistentCollection.js`).
- Rutinas tienen repositorio serializado y errores explícitos (`routines.js:93-170`).
- La restauración persiste antes de cambiar memoria y limpia IDs nativos importados (`AppDataContext.js:179-300`).
- La navegación separa las cuatro páginas deslizables de destinos secundarios (`RootNavigator.js:19-67`).
- Notas usa `FlatList` y modelo memoizado de filas; no anida la lista en un scroll activo.

Puntos críticos:

- `AppDataContext` es fuente única de siete dominios, preferencias, permisos, onboarding, restauración y reconciliación. Diecisiete consumidores reciben un objeto cuyo valor cambia al variar cualquier dominio (`AppDataContext.js:366-445`).
- `SettingsScreen.js` (1.333 líneas), `NotesScreen.js` (1.310), `CalendarScreen.js` (899) y `ScheduleScreen.js` (784) mezclan coordinación, estados de formularios y presentación.
- El motor de temas repinta objetos registrados buscando valores de color; requiere que los tokens nunca compartan valor (`theme.js:6-45`, `203-279`). Funciona y está probado, pero convierte una coincidencia visual inocente en un requisito de arquitectura.

Recomendación: mantener React Context, JavaScript y React Navigation. Dividir por contexto de lectura/acciones y extraer controladores/hooks por pantalla. No hay evidencia que justifique Redux, TypeScript total ni migración de navegación.

## 6. Auditoría por pantalla

Evaluación basada en código, recursos y contratos; no equivale a inspección visual de la app ejecutada.

| Pantalla | Calidad/fortalezas verificadas | Problemas y riesgos | Mejora principal | Prioridad / archivos |
| --- | --- | --- | --- | --- |
| Día a Día | Resumen Ahora/Después/Rutinas, acciones contextuales y redacción privada. | Densidad real, longitud y orden TalkBack no verificados; depende del contexto global. | Probar tareas clave en 320–430 dp y 200 %; conservar el resumen, evitando otra capa de tarjetas. | P1 QA; `HomeScreen.js`, `home/DaySections.js`, `dashboard.js`. |
| Notas | Lista virtualizada, cuadrícula por filas, búsqueda, filtros, privada, checklist, audio y adjuntos. | Archivo monolítico; pruebas visuales verifican patrones de fuente, no interacción; URIs de medios no son portables. | Extraer editor/controlador y tests de edición-fallo-gestos con renderer; comunicar respaldo parcial junto a adjuntos. | P1/P2; `NotesScreen.js`, `notes.js`, `media.js`, `files.js`. |
| Calendario | Marcadores, agenda unificada, categorías, flechas explícitas y bloqueo de gesto del pager. | Complejidad de calendario/formularios en un archivo; no hay prueba física de calendario a fuente 200 %. | Separar agenda y editores; probar selección, Atrás y teclado en dispositivo. | P1 QA/P2 arquitectura; `CalendarScreen.js`, `calendar.js`, `BirthdayEditor.js`. |
| Horario | Estados actual/próximo/suspendido, vista semanal, formularios y acciones de crear nota/evento. | 784 líneas; orientación y ventana grande sin layout dedicado; sonido no confirmado. | Controlador de clase + diseño de dos paneles para ancho expandido, manteniendo móvil compacto. | P1 adaptativo; `ScheduleScreen.js`, `reminders.js`. |
| Rutinas | Recurrencia validada, progreso, persistencia serializada y alarma enlazada. | Documentación histórica dice que rutinas no generan avisos, mientras el código actual sí maneja alarmas; riesgo de documentación obsoleta. | Unificar contrato documental y probar recurrencia/reinicio/alarma en Android. | P1 documentación/QA; `RoutinesScreen.js`, `routines.js`, `backup-restore.md`. |
| Ajustes/Perfil | Buscador, acordeones, perfil local, temas, permisos, privacidad, respaldo y borrado confirmado. | 1.333 líneas y demasiadas responsabilidades; guardado de perfil/ajustes es optimista; etiqueta “Protegido” puede interpretarse como cifrado. | Guardado confirmable, copy “Bloqueo en la app” y módulos por sección. | P1; `SettingsScreen.js`, `AppDataContext.js`. |
| Onboarding | Cinco demos aisladas, no toca datos, etiquetas accesibles y replay. | Comprensión y finalización solo verificadas por estructura; retrato fijo. | Test moderado con usuarios + TalkBack y preservación de borradores durante cambios de ventana. | P2; `OnboardingScreen.js`, `TutorialDemos.js`. |
| Nex AI | “Próximamente”, identidad separada y sin prometer IA funcional. | Puede ocupar navegación/producto sin utilidad diaria; no hay modelo de privacidad/costos porque no existe función. | Mantener fuera del flujo principal hasta disponer de propuesta offline/privacidad concreta. | P3; `NexAiPreviewScreen.js`. |
| Widgets | Tres widgets, snapshots redactados y publicación aislada. | Actualizan al abrir/editar; Android puede retrasarlos; lectura real y tamaños de launcher no probados. | QA en launchers y tamaños; estado stale y CTA de apertura claros. | P2; `src/widgets/*`, `ScheduleWidgetSync.js`. |

Cambios que conviene evitar: convertir cada bloque en tarjeta, sumar animación ornamental, ocultar acciones esenciales en gestos, exponer contenido privado en previews, o copiar calendarios/listas de competidores.

## 7. Diseño visual, tipografía y color

Confirmado por código:

- Manrope Regular/Medium/SemiBold/Bold reales cargados; el peso 600 no se sintetiza.
- Escala tipográfica coherente (11–30 sp base), alturas de línea explícitas y tabular nums.
- Grid de 4 dp, touch target compartido de 48 dp y controles de 52/56 dp (`theme.js:72-83`).
- Cuatro superficies y seis acentos con roles semánticos; el violeta estructural de Nex no reemplaza danger/warning/info.
- Los tests calculan 4.5:1 para combinaciones textuales principales, pero no sustituyen contraste de todos los estados renderizados.

Riesgos:

- La mutación global de estilos basada en valor de color es frágil frente a tokens duplicados y difícil de razonar en componentes futuros.
- `numberOfLines` sigue presente en navegación, listas y medios; hay límites de multiplicador en elementos compactos. Deben probarse a 200 %, no asumirse correctos.
- La repetición de Cards, Pills, hero/editorial artwork y secciones puede elevar la carga visual; solo capturas reales permitirán decidir dónde simplificar.
- No se confirmó modo de alto contraste, TalkBack, reducción de movimiento del sistema ni contraste del texto sobre imágenes.

Dirección recomendada: conservar “Nex Premium — Editorial Expresivo 4.0”, pero hacer que la identidad provenga de jerarquía, ritmo, iconografía y voz; reservar imágenes Nex para onboarding, vacío o contexto, no como relleno.

## 8. Branding y logo

Se inspeccionaron los tres SVG y `nex-logo-comparison.png` a 16/24/48/96 px.

1. **Geométrica**: recomendada. Silueta más limpia, mejor reducción y variante monocromática directa. Riesgo: una N aislada puede ser genérica; requiere ajuste geométrico distintivo y prueba de reconocimiento.
2. **Continuidad**: segunda. El punto aporta significado diario, pero desaparece/compite a 16 px y complica monocromo.
3. **Espacial**: tercera como launcher. La órbita compite con la N a baja resolución y invade el lenguaje del orbe Nex AI; puede vivir como recurso de IA, no como marca principal.

La selección es una recomendación, no una aprobación final de marca. Cambiar `icon.png`, capas adaptive/monochrome y splash requiere configuración CNG y nueva APK/AAB; no es una entrega puramente OTA.

## 9. Rendimiento

No se midieron FPS, RAM, jank, arranque ni energía. Clasificación estática:

- **Probable:** el contexto único puede rerenderizar consumidores no relacionados cuando cambia cualquier colección.
- **Probable:** pantallas monolíticas aumentan el costo de mantenimiento y dificultan memoización selectiva.
- **Confirmado favorable:** Notas usa virtualización y memoiza filas; navegación primaria es lazy con preload 1.
- **Confirmado favorable:** widgets publican por firma y evitan publicaciones simultáneas.
- **Especulativo:** el registro y repintado recursivo de estilos tiene costo al cambiar tema, pero el evento es infrecuente; no merece una reescritura sin perfil.

S4.1/VISUAL-04 agrega derivados acotados y `useMemo`; no se halló evidencia de una regresión de complejidad relevante. El bundle de 4.1 MB reportado por VISUAL-04 fue una exportación anterior, no fue repetido ni tratado como métrica de runtime.

## 10. Privacidad y seguridad

- ND-01 redacta listas/notificaciones y exige autenticación local para acciones protegidas. `privacy.js` permite credencial del dispositivo como fallback, coherente con el texto “huella, rostro o PIN”.
- AsyncStorage y descriptores de archivos no están cifrados en reposo. El bloqueo es control de acceso dentro de la app, no protección frente a extracción del almacenamiento.
- Los backups JSON pueden contener datos privados en claro; la autorización antes de exportar evita exposición casual, no cifra el archivo compartido.
- ND-02 valida tipos, IDs, esquemas y claves; usa before-image journal y rollback. No es una transacción atómica garantizada ante corrupción física o fallo repetido.
- Adjuntos/audio conservan URI/descriptores, no bytes. Una restauración en otro dispositivo puede dejar referencias inútiles.
- No se encontraron secretos de API, tokens de backend o credenciales embebidas. El projectId de EAS no es un secreto.
- Permisos declarados: audio, modificación de audio, alarma exacta y biometría. Debe justificarse `MODIFY_AUDIO_SETTINGS` y retirar cualquier permiso que una build nativa demuestre innecesario.
- Para Play falta demostrar una política pública, no editable y accesible, además del formulario Data safety. Google lo exige incluso si la app no recopila datos: <https://support.google.com/googleplay/android-developer/answer/10144311>.

## 11. Alarmas y notificaciones

El código crea canales `recordatorios_v2` y `alarmas_v1`, solicita permiso, usa sonido default, prioridad alta, atributos de alarma y degrada de `alarmClock` a `bestEffort` sin prometer exactitud (`notifications.js:31-32`, `110-155`, `249-298`). Esto coincide con Expo SDK 58: Android 14+ niega exact alarms por defecto para nuevas instalaciones y el canal controla el sonido en Android 8+: <https://docs.expo.dev/versions/v58.0.0/sdk/notifications/>.

El sonido del Motorola queda **no verificable**. Hipótesis ordenadas:

1. Canal `alarmas_v1` creado previamente con sonido desactivado o preferencia del usuario; recrearlo no necesariamente restablece ajustes del canal.
2. Volumen de alarma/notificación, silencio o No molestar.
3. Acceso exacto denegado y entrega best-effort.
4. Comportamiento OEM/batería.
5. Prueba en foreground/background con rutas de canal diferentes.

Matriz manual: instalación limpia y actualización; app foreground/background/cerrada; volumen multimedia/notificación/alarma; silencio/vibración; DND con/sin excepción; permiso POST_NOTIFICATIONS; acceso exacto; ambos canales y su sonido; recordatorio normal vs alarma; reinicio; ahorro de batería; hora disparada, banner, vibración y audio registrados por separado. No declarar solución hasta oírla en el dispositivo.

## 12. Accesibilidad y Android adaptativo

La base es razonable: labels/roles/states frecuentes, 48 dp, errores live-region, reflujo parcial, safe-area, reducción de movimiento y texto hasta multiplicador 2 en componentes críticos.

Pendiente real: TalkBack, orden de foco, Accessibility Scanner, fuente 200 %, 320/360/390/430 dp, teclado, Atrás gestual, contraste sobre imágenes, orientación, tablet/foldable y multi-window.

`app.json:7` fija retrato. Para apps target API 36, Android ignora restricciones de orientación en pantallas `sw600dp`; Play exige API 36 para nuevas apps/updates en el ciclo 2026, y API 37 elimina el opt-out: <https://developer.android.com/about/versions/16/behavior-changes-16>, <https://support.google.com/googleplay/android-developer/answer/11926878>. Esto convierte el diseño adaptativo en trabajo P1, no en mejora futura opcional.

Android recomienda targets táctiles de 48×48 dp: <https://developer.android.com/guide/topics/ui/accessibility/apps>.

## 13. QA y pruebas

Comandos ejecutados:

- `npm.cmd test`: aprobado, 2026-12-01. Ejecutó 35 bloques declarados en `package.json`; todos finalizaron correctamente.
- `npm.cmd run lint`: aprobado sin errores.
- `git diff --check`: aprobado con avisos informativos LF/CRLF.

No ejecutado por restricción: `expo install --check`, `expo-doctor`, export Android, prebuild, EAS, APK/AAB o pruebas nativas.

Calidad de la suite:

- Fuerte en servicios puros: integridad, journal, validación, fechas, alarmas y rutinas usan aserciones de comportamiento.
- Débil en interfaz: muchos smoke tests leen archivos con `fs.readFileSync` y usan regex. Verifican que exista cierto texto/patrón, no que React renderice, el usuario pueda pulsar, el foco avance ni el estado sobreviva.
- No hay Jest/React Native Testing Library/Detox/Maestro/Espresso configurados; no se pide instalar todavía.
- No hay cobertura instrumental, snapshots renderizados ni pruebas de navegación de extremo a extremo.

## 14. Benchmark profesional

Fuentes oficiales consultadas el 2026-12-01; no se instalaron ni manipularon las apps.

| App | Funciones/patrones comprobados | Ventaja observable / límite | Aplicación original a NexusDay |
| --- | --- | --- | --- |
| Google Calendar | Vistas mes/semana/día, tareas a pantalla completa, widgets y calendario integrado. [Play](https://play.google.com/store/apps/details?id=com.google.android.calendar) | Escala temporal y cambio de vista maduros; depende de cuenta/ecosistema. | Mantener agenda unificada local y ofrecer una transición más clara mes→día, sin copiar su UI ni exigir cuenta. |
| Todoist | Lista/board/calendario; Android adapta agenda/3 días/semana; crear por pulsación prolongada. [Ayuda oficial](https://www.todoist.com/help/todoist/features/use-the-calendar-layout-in-todoist-lPHRQTu0o) | Captura rápida y vistas flexibles; varias capacidades dependen del plan/servicio. | Un acceso rápido contextual y parsers locales ya existentes pueden diferenciar NexusDay offline. |
| TickTick | Tareas, calendario, hábitos, Pomodoro y siete tipos de widgets. [Funciones](https://www.ticktick.com/features), [widgets](https://help.ticktick.com/articles/7055780404896202752) | Cobertura amplia; riesgo de complejidad y navegación profunda. | NexusDay debe competir por coherencia diaria (clases+rutinas+agenda), no acumular módulos como Pomodoro/Eisenhower. |
| Microsoft To Do | My Day, listas, pasos, notas y recordatorios. [Play](https://play.google.com/store/apps/details?id=com.microsoft.todos) | El foco diario reduce ruido; depende de servicios Microsoft. | “Día a Día” es una diferencia fuerte si ofrece estado actual y siguiente acción sin sincronización. |
| Google Tasks | Gestión minimalista integrada en Calendar/Workspace. [Sitio oficial](https://workspace.google.com/products/tasks/) | Captura sencilla; menos amplitud de organización personal. | Conservar acciones simples dentro de módulos potentes y evitar que cada objeto tenga demasiados campos visibles. |

Diferenciación defendible: horario académico/laboral + rutinas + calendario + notas privadas, todo local-first y sin cuenta. Nex AI no es diferenciador mientras siga siendo una promesa.

## 15. Hallazgos priorizados

### NEX-AUDIT-05-01

**Categoría:** Arquitectura/Datos. **Prioridad/severidad:** P1/Alta. **Certeza:** Confirmado.  
**Evidencia:** `AppDataContext.js:88-109`: ajustes, nombre y tabs actualizan estado y llaman `saveValue` sin `await` ni resultado; `storage.js:172-181` atrapa y devuelve `false`.  
**Impacto:** la UI puede informar éxito y perder la preferencia tras reiniciar.  
**Causa:** persistencia optimista fire-and-forget.  
**Solución:** acciones async serializadas, publicar tras confirmar o revertir/mostrar error; mismo contrato para perfil, tema y preferencias.  
**Riesgo/esfuerzo:** Medio/M. **Dependencias:** pruebas de fallo de storage. **Validación:** inyectar fallo y comprobar que UI no afirma guardado. **Datos/entrega:** claves intactas; OTA.

### NEX-AUDIT-05-02

**Categoría:** UX/Android/Accesibilidad. **Prioridad/severidad:** P1/Alta. **Certeza:** Confirmado en configuración; probable impacto visual.  
**Evidencia:** `app.json:7` fija `orientation: portrait`; no hay estrategia `sw600dp`/dos paneles. Android 16 ignora esta restricción en pantallas grandes.  
**Impacto:** layouts estirados, formularios fuera de pantalla o pérdida de estado en tablets/foldables.  
**Solución:** aceptar rotación/resize, límites de ancho y layouts por ventana; probar recreación y borradores.  
**Riesgo/esfuerzo:** Alto/L. **Validación:** Pixel Tablet/Fold, split-screen y rotación sin pérdida. **Entrega:** configuración/CNG y APK/AAB; parte UI OTA solo después de una base compatible.

### NEX-AUDIT-05-03

**Categoría:** QA. **Prioridad/severidad:** P1/Alta. **Certeza:** Confirmado.  
**Evidencia:** múltiples scripts (`calendar-smoke-test.cjs`, `visual-04-polish-smoke-test.cjs`, etc.) leen fuente y validan regex; no existe runner de componentes/E2E.  
**Impacto:** falsos positivos: un label puede existir sin ser alcanzable o el flujo puede fallar al renderizar.  
**Solución:** pirámide: servicios puros, componentes/flows renderizados, smoke E2E Android y matriz manual.  
**Riesgo/esfuerzo:** Bajo/L incremental. **Validación:** pruebas fallan ante regresiones reales de pulsación/navegación. **Entrega:** dev-only, OTA no aplica.

### NEX-AUDIT-05-04

**Categoría:** Seguridad/UX. **Prioridad/severidad:** P1/Alta. **Certeza:** Confirmado.  
**Evidencia:** datos privados viven en AsyncStorage/archivos; `SettingsScreen.js:961-979` usa “Protegido” para bloqueo local; README reconoce ausencia de cifrado.  
**Impacto:** usuario puede sobreestimar protección ante extracción/backup del dispositivo.  
**Solución:** copy explícito “Bloqueo dentro de NexusDay”; threat model y decisión separada sobre cifrado de notas/medios.  
**Riesgo/esfuerzo:** copy Bajo/S (OTA); cifrado Alto/XL (migración/APK y plan de recuperación). **Validación:** revisión de mensajes y prueba de almacenamiento.

### NEX-AUDIT-05-05

**Categoría:** Seguridad/Release. **Prioridad/severidad:** P1/Alta. **Certeza:** Confirmado como pendiente.  
**Evidencia:** no hay URL de política pública en configuración/documentación; solo lógica `privacyPolicy.js`.  
**Impacto:** publicación Play incompleta y disclosure insuficiente para micrófono, biometría, archivos, alarmas y backups.  
**Solución:** política pública no editable, enlace in-app/Play, Data safety y matriz de permisos basada en build final.  
**Riesgo/esfuerzo:** Medio/M. **Validación:** checklist Play con URL accesible y declaraciones consistentes. **Entrega:** contenido OTA; listing externo.

### NEX-AUDIT-05-06

**Categoría:** Alarmas/QA. **Prioridad/severidad:** P1/Alta. **Certeza:** Hipótesis sobre causa; fallo de sonido no verificado.  
**Evidencia:** canal `alarmas_v1` configura sonido default (`notifications.js:138-151`); Motorola mostró avisos pero audio no confirmado.  
**Impacto:** una alarma visible pero silenciosa incumple la expectativa central.  
**Solución:** ejecutar matriz física y versionar canal solo si se demuestra configuración heredada incorrecta; no cambiarlo a ciegas.  
**Riesgo/esfuerzo:** Medio/M. **Validación:** evidencia audible en instalación limpia y actualización. **Entrega:** si cambia canal/plugin, APK; solo lógica puede ser OTA.

### NEX-AUDIT-05-07

**Categoría:** Arquitectura/Rendimiento. **Prioridad/severidad:** P2/Media. **Certeza:** Probable.  
**Evidencia:** `AppDataContext` expone todas las colecciones y acciones a 17 consumidores en un valor único.  
**Impacto:** rerenders amplios y mayor acoplamiento.  
**Solución:** separar contextos de snapshot/acciones o por frecuencia, medir con profiler antes/después.  
**Riesgo/esfuerzo:** Medio/L. **Validación:** React Profiler y regresión funcional. **Datos/entrega:** sin cambio de claves; OTA.

### NEX-AUDIT-05-08

**Categoría:** Arquitectura. **Prioridad/severidad:** P2/Media. **Certeza:** Confirmado.  
**Evidencia:** Settings 1.333, Notes 1.310, Calendar 899 y Schedule 784 líneas.  
**Impacto:** revisiones arriesgadas, responsabilidades mezcladas y tests difíciles.  
**Solución:** extraer secciones, editores y hooks de coordinación manteniendo rutas/contratos.  
**Riesgo/esfuerzo:** Medio/L. **Validación:** mismas pruebas + flows de componente. **Entrega:** OTA.

### NEX-AUDIT-05-09

**Categoría:** UI/Arquitectura. **Prioridad/severidad:** P2/Media. **Certeza:** Confirmado como restricción; fallo no observado.  
**Evidencia:** `theme.js:6-45` exige colores únicos y repinta por valor.  
**Impacto:** un token duplicado puede recolorear el rol equivocado; alto costo cognitivo.  
**Solución:** a medio plazo, estilos derivados del tema mediante hooks/fábricas memoizadas; migración gradual.  
**Riesgo/esfuerzo:** Alto/L. **Validación:** 24 combinaciones, screenshots y ausencia de colisiones. **Entrega:** OTA.

### NEX-AUDIT-05-10

**Categoría:** Datos/UX. **Prioridad/severidad:** P2/Media. **Certeza:** Confirmado.  
**Evidencia:** `backup-restore.md`: JSON conserva descriptores/URI, no bytes.  
**Impacto:** “respaldo” puede restaurar una nota cuyo audio/adjunto no existe en otro teléfono.  
**Solución:** etiquetar “respaldo de datos” vs “archivo completo”; inventario de medios faltantes tras importar; diseñar bundle portable solo en fase dedicada.  
**Riesgo/esfuerzo:** copy Bajo/S; bundle Alto/XL. **Validación:** migración entre instalaciones. **Entrega:** bundle/media puede requerir API nativa y APK.

### NEX-AUDIT-05-11

**Categoría:** Accesibilidad. **Prioridad/severidad:** P1/Alta. **Certeza:** Confirmado como brecha.  
**Evidencia:** no hubo TalkBack, fuente 200 %, Accessibility Scanner ni dispositivos 320–430 dp.  
**Impacto:** bloqueos reales pueden permanecer pese a labels estáticos.  
**Solución:** matriz física definida en roadmap.  
**Riesgo/esfuerzo:** Bajo/M. **Validación:** registro por pantalla y defecto. **Entrega:** QA; correcciones normalmente OTA.

### NEX-AUDIT-05-12

**Categoría:** Release/Permisos. **Prioridad/severidad:** P1/Alta. **Certeza:** Confirmado como pendiente.  
**Evidencia:** `SCHEDULE_EXACT_ALARM` y `MODIFY_AUDIO_SETTINGS` declarados; no hay revisión Play final ni AAB.  
**Impacto:** revisión especial, disclosure incorrecto o permisos innecesarios.  
**Solución:** justificar cada permiso contra función y política, inspeccionar manifiesto generado, target API y artefacto AAB.  
**Riesgo/esfuerzo:** Medio/M. **Validación:** manifest merger, Play pre-launch y permisos en instalación limpia. **Entrega:** APK/AAB.

## 16. Top 10 de mejoras

1. Guardado transaccional/observable de preferencias.
2. QA Android real de sonido, accesibilidad y actualización.
3. Pruebas de componentes y flujos, no solo regex.
4. Preparación adaptativa para API 36/37.
5. Política pública, Data safety y auditoría de permisos.
6. Copy de privacidad y respaldo que exprese límites.
7. Separar Settings/Notes/Calendar por responsabilidad.
8. Reducir el radio de rerender del contexto global.
9. Validar e integrar logo Geométrico en fase nativa.
10. Medir rendimiento real antes de optimizar el motor de temas.

## 17. Preparación comercial

Pendiente antes de Play: target API aplicable, AAB de producción, Play App Signing, identidad del desarrollador, política pública, Data safety, contenido/edad, declaración de permisos, capturas reales, icono final, ficha, soporte, licencias de assets/fuentes, pre-launch report, estabilidad, prueba de actualización preservando `@nexusday/v1/*` y validación de exact alarms.

Google Play exige actualmente target Android 16/API 36 para nuevas apps y updates, con excepciones por factor de forma: <https://support.google.com/googleplay/android-developer/answer/11926878>. Este requisito debe reconfirmarse el día de publicación.

## 18. Riesgos y limitaciones

- No hubo dispositivo, emulador, adb, capturas de la app, profiler ni build nativo.
- No se midieron tiempos, memoria, FPS, energía ni tamaño AAB.
- No se verificó sonido, TalkBack, teclado real, rotación, widgets en launcher ni actualización instalada.
- El benchmarking se limitó a páginas oficiales/Play; no se afirmó inspección interactiva de cada app.
- El árbol ya contenía cambios VISUAL-04; se auditaron como estado actual sin atribuirlos a esta ejecución.
- No se revisaron datos reales, credenciales, Android/iOS generados ni contenido del archivo `NexusDay`.

## 19. Veredicto final

NexusDay es un MVP técnicamente serio, pero aún no un producto Android comercialmente validado. Su principal deuda no es “hacerlo más premium”; es convertir contratos estáticos sólidos en garantías observables en dispositivo, cerrar la brecha adaptativa y hacer que persistencia, privacidad y respaldo comuniquen exactamente lo que garantizan. Con NEX-IMPROVE-06A y una matriz Android real completadas, el proyecto puede avanzar con fundamento hacia una RC.

## 20. Siguiente acción recomendada

Ejecutar **NEX-IMPROVE-06A**: corregir el guardado de preferencias y construir una prueba Android controlada de actualización, sonido, TalkBack y fuente 200 %, sin rediseñar todavía. Esa fase decide con evidencia qué trabajo visual y nativo es realmente necesario.
