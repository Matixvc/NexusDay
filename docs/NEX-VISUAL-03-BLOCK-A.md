# NEX-VISUAL-03 — Bloque A

## Dirección de arte

**Nex Premium — editorial expresivo** conserva la estructura Android reconocible y usa la
expresividad solo para reforzar jerarquía: violeta como identidad, colores semánticos para
significado, superficies para agrupación y Manrope para ritmo editorial. No se usan sombras,
bordes o ilustraciones como decoración indiscriminada.

## Diagnóstico de partida

La inspección estática cubrió 15 pantallas, 20 componentes, 77 fuentes de diseño y 57 assets
productivos. NEX-VISUAL-01 ya aportaba temas, roles de superficie y componentes compartidos;
los problemas comprobados del sistema eran:

- La familia cromática pedía azul semántico, pero solo existían violeta, menta, ámbar y coral.
- Los estilos con peso 600 se sintetizaban porque la cara Manrope SemiBold no estaba cargada.
- Texto principal y secundario compartían demasiado peso, debilitando la jerarquía editorial.
- La carga y los avisos informativos usaban identidad/acento donde correspondía un rol informativo.

Los problemas específicos de composición de Día a Día, Notas y Calendario pertenecen al
Bloque B. Esta fase no altera sus flujos para evitar mezclar fundamentos con rediseño de pantalla.

## Contrato visual 4.0

### Tipografía

| Rol | Tamaño / línea | Peso |
| --- | --- | --- |
| Display | 30 / 36 | Bold 700 |
| H1 | 24 / 30 | Bold 700 |
| H2 | 20 / 26 | Bold 700 |
| Título | 17 / 23 | SemiBold 600 |
| Subtítulo | 14 / 20 | Medium 500 |
| Cuerpo | 15 / 22 | Regular 400 |
| Cuerpo destacado | 15 / 22 | SemiBold 600 |
| Etiqueta | 13 / 18 | SemiBold 600 |
| Caption | 12 / 17 | Regular 400 |
| Overline | 11 / 16 | SemiBold 600 |

Las cuatro caras son locales: Regular, Medium, SemiBold y Bold. No hay descarga en ejecución.

### Color

- Violeta: identidad Nex y énfasis editorial.
- Menta: éxito y progreso positivo.
- Ámbar: advertencia y atención.
- Coral: eventos humanos y énfasis cálido.
- Azul: información, carga y estados neutrales activos.
- Peligro: permanece independiente de coral.

Cada tema Blanco, Oscuro y Nex mantiene su personalidad. El modo histórico monocromático se
conserva para compatibilidad de hidratación. Los seis acentos históricos siguen intactos.

### Componentes

- Card: superficie editorial sin combinar borde, relleno y sombra por defecto.
- Button/FAB: 52/56 dp y objetivo táctil mínimo de 48 dp.
- Chip/Pill: selección y estado, no decoración.
- Notice/Loading: azul semántico para información, menta para éxito, ámbar para advertencia y
  peligro independiente para errores.
- EmptyState: ilustración decorativa fuera de TalkBack y texto suficiente por sí mismo.

## Referencias verificadas el 30-11-2026

- Material Design 3: roles tipográficos y tokens semánticos, no copia de componentes.
- Material 3 Expressive: contraste de formas, color con propósito y momentos editoriales.
- Google Calendar: prioridad de fecha/agenda y color como clasificación.
- Todoist: densidad contenida y acciones principales evidentes.
- TickTick: integración visual de calendario, tareas y hábitos sin perder jerarquía.

Fuentes: https://m3.material.io/, https://developer.android.com/about/versions/14/features,
https://docs.expo.dev/versions/v58.0.0/sdk/font/, https://calendar.google.com/,
https://todoist.com/ y https://ticktick.com/.

## Criterios de continuidad

El Bloque B puede comenzar cuando pruebas, lint, validación Expo y export Android estén verdes.
La comprobación física a 320/360/390/430 dp, tres temas, seis acentos, TalkBack y fuente al 200 %
queda reservada al Bloque E o a una sesión con emulador/dispositivo disponible.
