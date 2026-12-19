<div align="center">

# NexusDay

### Tu día, organizado en un solo lugar.

**Organización personal para Android · Local-first · Minimalismo expresivo**

[![Android](https://img.shields.io/badge/Plataforma-Android-3DDC84?logo=android&logoColor=white)](#instalación-y-actualización)
[![Expo](https://img.shields.io/badge/Expo-SDK%2058-4630EB?logo=expo)](https://docs.expo.dev/versions/v58.0.0/)
[![Versión](https://img.shields.io/badge/Desarrollo-1.4.0-8B5CF6)](#estado-del-proyecto)
[![Licencia](https://img.shields.io/badge/Licencia-MIT-blue.svg)](LICENSE)

</div>

---

## ¿Qué es NexusDay?

**NexusDay** es una aplicación Android de organización personal que reúne horario académico, rutinas, notas y calendario en una experiencia diaria sencilla. Las funciones principales funcionan con datos almacenados en el dispositivo, sin necesidad de una cuenta NexusDay.

La dirección de diseño **Nex Premium — Minimalismo expresivo** combina interfaces limpias, tipografía Manrope, identidad violeta y colores semánticos para organizar sin saturar.

> **Estado:** MVP Android en desarrollo y validación. La versión del proyecto es **1.4.0**. Una compilación interna no equivale a una nueva Release pública; hay pruebas físicas todavía pendientes.

## Descargar

- **[NexusDay 1.2.0 Preview — última pre-release pública enlazada](https://github.com/Matixvc/NexusDay/releases/download/v1.2.0-preview/NexusDay-v1.2.0-preview.apk)**.
- [Todas las GitHub Releases](https://github.com/Matixvc/NexusDay/releases).
- [EAS Builds Android (compilaciones internas)](https://expo.dev/accounts/matix03/projects/nexusday/builds).

**Importante:** la APK 1.4.0 de pruebas debe verificarse como compilación terminada e instalable antes de anunciar una descarga nueva. EAS Build no crea automáticamente una Release en GitHub.

## Funcionalidades

| Área | Funciones |
| --- | --- |
| **Día a Día** | Resumen de clases, rutinas y actividades próximas. |
| **Horario** | Planificación semanal, clases, suspensiones y días libres. |
| **Rutinas** | Actividades recurrentes y seguimiento de cumplimiento. |
| **Bloc de Notas** | Notas, listas, etiquetas, búsqueda, filtros, fijadas, audio y adjuntos locales. Lista y cuadrícula virtualizadas. |
| **Calendario** | Agenda, eventos, cumpleaños y referencia a las clases. |
| **Recordatorios y alarmas** | Avisos locales sujetos a permisos y limitaciones de Android. |
| **Ajustes y Perfil** | Búsqueda de ajustes, secciones desplegables, preferencias y perfil local. |
| **Temas** | Blanco, Oscuro y Nex, con seis acentos históricos. |
| **Widgets Android** | Mi Día, Rutinas, Próxima Clase, Calendario, Nota Instantánea, Mis Notas, Nota Adhesiva y Horario legado. Implementación JS/CNG; QA físico pendiente. |
| **Respaldo y restauración** | JSON validado con mecanismos de recuperación ante ciertos fallos. |
| **Tutorial** | Introducción interactiva reutilizable. |

**Nex AI:** pantalla **«Próximamente»**. No se presenta como un asistente funcional ni se afirma que ejecute acciones mediante IA.

## Evolución reciente

El estado técnico vigente, las mediciones y los pendientes de validación están en
[NEX-CLEANUP-14](docs/NEX-CLEANUP-14/REPORT.md).

| Etapa | Cambio principal |
| --- | --- |
| **QA-01** | Correcciones de legibilidad, navegación, FAB, filtros y estados de interfaz. |
| **QA-02** | Buscador de Ajustes, categorías desplegables y Perfil mejorado. |
| **QA-03** | Mejor densidad y organización visual en Día a Día, Horario, Rutinas, Notas y Calendario. |
| **QA-04** | Protección ante notificaciones huérfanas y guardados parciales de eventos, notas y cumpleaños. |
| **NEX-VISUAL-01** | Roles de color, superficies, tarjetas, botones, chips, inputs, sheets y navegación refinados. |

Las suites automatizadas fueron reportadas como aprobadas en estas etapas, pero **no se ha completado una matriz de pruebas físicas en Android**. No se declara resuelto el sonido de las alarmas hasta comprobarlo en el teléfono.

## Diseño: Nex Premium

- **Minimalista:** jerarquía clara, tarjetas compactas y espaciado consistente.
- **Expresivo:** violeta como identidad, con menta, ámbar, coral y otros colores para funciones específicas.
- **Accesible:** contraste, objetivos táctiles, etiquetas y compatibilidad con texto ampliado como prioridades de diseño.
- **Consistente:** componentes compartidos, Manrope, iconografía Lucide y microinteracciones discretas.

El coral expresivo no sustituye al color semántico de peligro o error. La validación perceptual de los tres temas y de los tamaños de pantalla sigue pendiente en dispositivo físico.

## Privacidad y almacenamiento

- Los datos de la aplicación se almacenan localmente con **AsyncStorage** y archivos del dispositivo. EAS Update distribuye código y recursos compatibles, **no sincroniza tus registros personales**.
- La protección **ND-01** controla el acceso dentro de la app a determinados contenidos privados y evita revelar su texto en vistas o avisos que corresponda redactar.
- **El bloqueo local no equivale a cifrado de datos en reposo.** No se debe afirmar que todo AsyncStorage esté cifrado.
- Los respaldos **ND-02** incorporan validación y recuperación de algunos fallos controlados, sin garantía absoluta frente a daños del almacenamiento.
- El JSON de respaldo puede incluir referencias de audio y adjuntos, pero **no contiene necesariamente los bytes** de esos medios; no garantiza su recuperación al migrar de teléfono.
- **Desinstalar NexusDay o borrar su almacenamiento puede eliminar información local.**

## Alarmas y notificaciones

Los recordatorios se programan localmente, sujetos a permisos de Android, configuración de canales, volúmenes y restricciones del sistema. La aplicación intenta usar programación exacta cuando está autorizada y ofrece alternativas de entrega aproximada cuando corresponda.

**Una notificación local no es un despertador insistente.** La versión actual no garantiza sonido continuo, pantalla dedicada, detener ni posponer. El sonido real de alarmas debe probarse en dispositivo con las configuraciones de audio y permisos pertinentes.

## Instalación y actualización

- Android compatible con el artefacto generado.
- Las APK instaladas no requieren Expo Go.
- Las funciones nativas necesitan permisos pertinentes; los widgets requieren una APK que incluya los módulos nativos necesarios.
- El paquete Android declarado es **`com.matix03.nexusday`**.

Para actualizar una instalación existente **instala la nueva APK encima de la anterior sin desinstalar**. La conservación de datos requiere identidad de paquete y firma compatibles, además de un `versionCode` permitido. Si Android rechaza la actualización por firma o versión, **detente** y no borres los datos como solución.

## Compilación Android y OTA

Configuración del proyecto: **Expo SDK 58**, **runtimeVersion `1.4.0`** y versión de aplicación **`1.4.0`**. La numeración interna de las APK (`versionCode`) es independiente de la versión visible.

| Perfil EAS | Canal | Distribución Android | Objetivo |
| --- | --- | --- | --- |
| `development` | `development` | Interna | Desarrollo |
| `preview` | `preview` | APK interna | Pruebas |
| `stable` | `stable` | APK interna | Instalación compartida / validada |
| `production` | `production` | Según perfil de publicación | Tienda |

EAS usa `appVersionSource: "remote"`; `preview` y `stable` tienen incremento automático de versión interna. **Una APK nueva y una actualización OTA no son lo mismo.** Las OTA exigen coincidencia de plataforma, canal y runtime y solo pueden entregar cambios compatibles con el código nativo ya instalado. Una publicación al canal `stable` puede alcanzar otras instalaciones compatibles; no debe realizarse sin verificarla.

```bash
# Revisar estado de versiones y builds
npx eas-cli build:list --platform android --limit 5

# Solicitar APK de pruebas después de validar el repositorio
npx eas-cli build --platform android --profile stable
```

Antes de distribuir un artefacto, confirmar **estado FINISHED, versionCode, firma, package ID y prueba de actualización**. Las compilaciones internas no se publican automáticamente en GitHub Releases.

## Desarrollo

**Stack:** React Native 0.88, React 19.3, Expo SDK 58, JavaScript, React Navigation 7, AsyncStorage, Expo Notifications, Expo Widgets y EAS Build/Update.

```bash
git clone https://github.com/Matixvc/NexusDay.git
cd NexusDay
git switch develop/nexusday-2.0
npm ci
npx expo start
```

Expo Go puede servir para ciertos recorridos de interfaz, pero **no sustituye una build nativa** para validar widgets, alarmas y permisos.

### Validación

```bash
npm test
npm run lint
npx expo install --check
npx expo-doctor
npx expo export --platform android
git diff --check
```

La suite incluye integridad de datos, privacidad, formularios, calendario, alarmas, recordatorios, widgets, navegación, tutorial, fundamentos de diseño y escenarios sintéticos de rendimiento. **Las pruebas en Node no reemplazan QA Android real.**

## Próximos pasos

1. Probar la APK actualizada en dispositivo Android, en especial sonido/canales, widgets, persistencia y navegación.
2. Completar QA de accesibilidad: TalkBack, fuente Android al 200%, teclado, gestos y tamaños de pantalla.
3. Ejecutar **NEX-VISUAL-02** para pulido integral por pantalla usando capturas reales.
4. Publicar una Release con APK y notas correctas solo después de validar el artefacto correspondiente.

Las capturas reales de la app se añadirán después de realizar la verificación visual. No se presentan maquetas como evidencia de una versión instalada.

## Autoría y licencia

Desarrollado por **[Matixvc](https://github.com/Matixvc)**. Código y recursos sujetos a los términos indicados en [LICENSE](LICENSE).
