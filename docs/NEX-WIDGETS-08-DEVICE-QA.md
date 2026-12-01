# NEX-WIDGETS-08 — Device QA matrix

Estado: preparada, no ejecutada. No hay acceso autorizado a un Motorola Edge 60 Fusion ni APK compilada.

## Precondiciones

- APK firmada con el mismo certificado de la instalación anterior, o variante aislada autorizada.
- Backup exportado desde NexusDay y verificado externamente antes de instalar.
- Registrar package ID, versionName, versionCode y huella pública del certificado.
- No desinstalar para resolver incompatibilidades.

## Casos

| Área | Verificación | Resultado |
|---|---|---|
| Instalación | actualización conservando datos, widgets y configuración | Pendiente |
| Providers | ocho providers visibles, sin duplicados | Pendiente |
| Mi Día | tamaños, cambio de día, datos reales | Pendiente |
| Rutinas | completar/desmarcar, doble toque, proceso muerto | Pendiente |
| Próxima clase | suspensión de una fecha, avisos y siguiente sesión | Pendiente |
| Calendario | meses, bisiesto, selección, agenda y creación | Pendiente |
| Notas | captura, filtros, privada, biometría y adjuntos | Pendiente |
| Nota adhesiva | nota vinculada, texto independiente, eliminación del widget | Pendiente |
| Studio | estilos, filtros, redimensionamiento y restauración | Pendiente |
| Ciclo de vida | foreground, background, recientes, proceso eliminado, reinicio | Pendiente |
| Accesibilidad | TalkBack, fuente 200 %, contraste, touch targets | Pendiente |
| Rendimiento | memoria, latencia, batería, imágenes | Pendiente |

Android 15+ puede desactivar temporalmente todos los widgets después de force-stop; deben reactivarse al abrir la app. No registrar ese estado como fallo del producto sin distinguir la condición del sistema. Fuente: <https://developer.android.com/about/versions/15/behavior-changes-all>.
