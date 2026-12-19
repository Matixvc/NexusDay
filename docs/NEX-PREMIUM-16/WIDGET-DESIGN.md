# Widgets — criterios aplicados

Consulta: 2026-12-06. [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/)
y [Android](https://developer.android.com/develop/ui/views/appwidgets/enhance).

Superficie neutra, violeta para acciones, verde oscuro en claro para estado activo,
texto secundario gris y error rojo con variante clara/oscura. Encabezados 12–14,
contenido 13–18, progreso destacado 24; padding exterior 14, adhesiva 16, calendario
10 por densidad. Se conservan estilos de notas y temas existentes.

Estas convenciones se aplican dentro de cada función serializada. No se extraen a
constantes importadas: el runtime no dispone de cierres del módulo. Tampoco se
afirma que Manrope se herede desde React Native en los widgets.

Rutinas usa paginación local y conserva destinos de acción persistente; el progreso
solo representa snapshots confirmados. El acceso Ver rutinas tiene una ruta explícita.
El tachado significa completado manualmente en rutinas; actividades vencidas de
Mi Día se atenúan y se identifican como pasadas.

La versión instalada `expo-widgets/android/.../WidgetsUtils.kt` no incluye widgetSize
en getWidgetEnvironment. Los fallbacks siguen siendo necesarios. Las pruebas de
dimensiones son escenarios JS, no capturas ni garantía de ajuste a launchers.

No se añadieron animaciones ni paquetes. Falta revisión física de escala de fuente,
TalkBack, colores, recortes y navegación desde launcher en los ocho widgets.
