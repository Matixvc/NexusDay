# NEX-WIDGETS-07 — Especificación funcional

## Estados compartidos

`loading`, `ready`, `empty`, `stale`, `pending`, `recoverable-error`, `authentication-required` y `unsupported`. Una escritura fallida restaura el estado confirmado, muestra aviso breve y permite reintentar.

## Catálogo

1. **Mi Día**: clases, rutinas y agenda de hoy; compacto, resumen o agenda. Nunca muestra contenido privado.
2. **Rutinas**: pendientes del día y cambio confirmado de completado. Doble toque y acciones vencidas no duplican escritura.
3. **Próxima Clase**: sesión actual/siguiente, ubicación pública autorizada y suspensión de una sola fecha mediante confirmación.
4. **Calendario mensual**: mes, selección y agenda de fecha; categorías configurables. La selección solo cambia al publicar un snapshot nuevo.
5. **Nota Instantánea**: abre captura compacta; guarda explícitamente mediante el dominio de notas. Los adjuntos pendientes impiden cerrar.
6. **Mis Notas**: filtros normal/fijada/privada y paginación. Las privadas solo pueden proyectar título autorizado; el contenido exige autenticación dentro de NexusDay.
7. **Nota Adhesiva**: nota existente o texto propio; el contenido privado nunca se proyecta.

## Privacidad

- El launcher se considera público.
- No pasan por snapshots contenido privado, adjuntos, audio, tokens, biometría ni rutas.
- Los deep links transportan identificadores, nunca datos protegidos.
- Una nota privada se vuelve a autorizar dentro de la app antes de leerla.

## Criterios transversales

- Cada acción identifica entidad, fecha e ID idempotente.
- La fecha se revalida al ejecutar, no solo al renderizar.
- La UI solo confirma después de persistencia.
- La recurrencia de clases no se modifica al suspender una ocurrencia.
- Se actualizan todos los snapshots relacionados tras éxito.
- El renderer adapta contenido al tamaño real disponible y soporta texto ampliado sin depender de celdas universales.

## Estado funcional 07D–07F

- Calendario: mes anterior/actual/siguiente, Hoy, selección local, indicadores, agenda limitada a tres filas y acceso a la app. No se simula scroll cuando el renderer no ofrece una colección segura.
- Nota Instantánea abre el editor RN existente. Texto, checklist, audio e imagen reutilizan sus validaciones; vídeo no se declara compatible.
- Mis Notas redacta contenido privado y pagina de una a tres notas en el motor; el preset publicado usa dos hasta enlazar la instancia física.
- Nota Adhesiva admite nota vinculada o texto independiente. Quitar el widget no elimina una nota.
- Apariencias y filtros existen en el esquema; su aplicación completa por `appWidgetId` es parcial.
