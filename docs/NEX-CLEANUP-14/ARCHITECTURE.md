# Arquitectura conservada

```mermaid
flowchart TD
  Entry[index.js] --> App[App y providers]
  Entry --> Headless[widgetHeadlessTask]
  App --> Nav[React Navigation: Inicio, Notas, Agenda]
  Nav --> Screens[src/screens]
  Screens --> Context[AppDataContext y hooks]
  Context --> Collections[storage: cola de colecciones]
  Context --> Preferences[preferences: cola compartida]
  Context --> Routines[routineStore: cola de rutinas]
  Headless --> Collections
  Headless --> Routines
  Collections --> Storage[AsyncStorage]
  Preferences --> Storage
  Routines --> Storage
  Context --> Restore[backupRestore: journal ND-02]
  Context --> Sync[ScheduleWidgetSync y snapshots]
  Headless --> Sync
  Sync --> Widgets[8 renderers Expo Widgets]
```

- Las seis claves históricas `@nexusday/v1/*`, rutinas y namespace legado permanecen.
- Restauración adquiere colas en orden **preferencias → rutinas → colecciones**.
  No adquirirlas en orden inverso ni llamar a una operación encolada mientras se posee
  su propia cola. Dentro de restore se usa `mutateLockedCollection`.
- Los cambios funcionales de preferencias son transformaciones puras: se calculan para
  el estado deseado y se aplican al estado confirmado al ejecutar. Retry conserva la
  transformación original. Reemplazos absolutos siguen siendo absolutos.
- `replaceWithinLock` solo publica el estado confirmado tras una transacción correcta.
  `saveValue` espera la recuperación ND-02 antes de escribir, como las colecciones.
- `validateRestoreSnapshot` adapta el payload plano de Ajustes al contrato validado de
  archivo; omisiones históricas no equivalen a arrays vacíos. Sin migraciones nuevas.
- Rutinas conserva su escritor UI/Headless y acciones convergentes. Los providers
  Android mantienen identidad. No hay persistencia paralela en Kotlin.
- Índices efímeros del calendario agrupan eventos/horarios/cumpleaños para un snapshot;
  no son nuevos datos persistidos ni cachés que puedan quedar obsoletas.
- Registro de widgets: distinguir ausencia de clave de estructura dañada; errores de
  lectura bloquean escrituras y conservan el último snapshot confirmado.
- ND-01 y validación de enlaces permanecen. No se modifican permisos ni autorización.

La arquitectura existente permite estos cambios sin migrar React Navigation ni crear
carpetas features/repositorios por estética. CNG sigue siendo la única fuente nativa.
