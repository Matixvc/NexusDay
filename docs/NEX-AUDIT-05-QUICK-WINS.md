# NEX-AUDIT-05 — Quick wins

Fecha: 2026-12-01. Diez mejoras con alta relación impacto/esfuerzo. No son autorización de implementación.

## 1. No confirmar preferencias antes de persistir

**ID:** QW-01 / NEX-AUDIT-05-01. **Impacto:** alto. **Esfuerzo:** M.  
Hacer async el guardado de perfil/ajustes y mostrar error o revertir si `saveValue` devuelve `false`.  
**Aceptación:** un fallo inyectado nunca termina con mensaje de éxito ni reaparece como valor guardado tras reinicio. **OTA:** sí.

## 2. Renombrar el estado privado

**ID:** QW-02 / NEX-AUDIT-05-04. **Impacto:** alto. **Esfuerzo:** S.  
Sustituir “Protegido” por “Bloqueo en la app” y añadir una frase breve: no cifra AsyncStorage ni archivos.  
**Aceptación:** usuario puede distinguir bloqueo de cifrado antes de marcar/exportar datos. **OTA:** sí.

## 3. Etiquetar correctamente el respaldo

**ID:** QW-03 / NEX-AUDIT-05-10. **Impacto:** alto. **Esfuerzo:** S.  
Decir “Respaldo de datos (.json); no incluye los bytes de audio/adjuntos” en el punto de exportación e importación.  
**Aceptación:** el límite aparece antes de compartir/restaurar, no solo en documentación. **OTA:** sí.

## 4. Añadir pruebas de fallo de ajustes

**ID:** QW-04 / NEX-AUDIT-05-03. **Impacto:** alto. **Esfuerzo:** S.  
Probar preferencias, nombre y tabs con store que rechaza/escribe lento, usando el patrón ya empleado en data-integrity.  
**Aceptación:** reproduce el defecto actual y protege la corrección. **APK:** no.

## 5. Checklist físico de sonido en Motorola

**ID:** QW-05 / NEX-AUDIT-05-06. **Impacto:** alto. **Esfuerzo:** S–M.  
Ejecutar recordatorio y alarma en instalación limpia/actualizada, foreground/background/cerrada, variando canal, DND y volúmenes.  
**Aceptación:** evidencia separada de entrega, banner, vibración y audio; causa reproducible o estado “no resuelto”. **APK:** usar build existente primero.

## 6. Matriz compacta de accesibilidad

**ID:** QW-06 / NEX-AUDIT-05-11. **Impacto:** alto. **Esfuerzo:** M.  
Probar las ocho pantallas principales a 320 y 430 dp, fuente 100/200 % y TalkBack.  
**Aceptación:** tabla con paso, resultado, captura y defecto; no basta “se ve bien”.

## 7. Sincronizar documentación de alarmas de rutinas

**ID:** QW-07. **Impacto:** medio. **Esfuerzo:** S.  
Resolver la divergencia entre `backup-restore.md` (sin recordatorios de rutinas) y el código actual con `alarmNotificationId`.  
**Aceptación:** documentación describe exactamente la versión 1.4.0 y su limitación en segundo plano. **OTA:** no aplica.

## 8. Extraer una primera sección de Settings

**ID:** QW-08 / NEX-AUDIT-05-08. **Impacto:** medio. **Esfuerzo:** M.  
Extraer Datos/Respaldo o Notificaciones como componente controlado, sin cambiar diseño ni navegación.  
**Aceptación:** flujo idéntico, props claras, pruebas focalizadas y archivo principal más legible. **OTA:** sí.

## 9. Añadir límites de ancho en pantallas grandes

**ID:** QW-09 / NEX-AUDIT-05-02. **Impacto:** medio-alto. **Esfuerzo:** M.  
Aplicar contenedores centrados con ancho máximo antes de diseñar dos paneles, para evitar formularios/tarjetas estirados.  
**Aceptación:** Pixel Tablet landscape conserva lectura y acciones; teléfono no cambia. **OTA:** UI sí; configuración de orientación no.

## 10. Preparar el paquete de política y permisos

**ID:** QW-10 / NEX-AUDIT-05-05/12. **Impacto:** alto. **Esfuerzo:** M.  
Inventariar micrófono, archivos, biometría, notificaciones, exact alarms y updates; redactar política pública y Data safety sin afirmar cifrado o nube inexistente.  
**Aceptación:** cada permiso tiene función, pantalla previa, dato tratado, retención y disclosure; URL pública accesible. **APK:** revisión del manifiesto final sí.

## Secuencia sugerida

QW-01 → QW-04 → QW-02/QW-03 → QW-05/QW-06 → QW-07 → QW-08/QW-09 → QW-10.
