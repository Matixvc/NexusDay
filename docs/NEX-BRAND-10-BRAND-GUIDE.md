# NEX-BRAND-10 — Guía de marca propuesta

Estado: borrador de Etapa A. Se refiere al concepto A y no autoriza integración.

## Idea central

Una cinta continua forma la N: el día no son módulos aislados, sino actividades conectadas. El remate menta aporta avance sin convertir el símbolo en un diagrama.

## Construcción

- Master vectorial cuadrado de 512 unidades.
- Contenedor: x/y 32, 448 × 448, radio 116.
- Símbolo: trazo 66, extremos y uniones redondeados.
- Área ocupada por la N: x 142–358 aproximadamente; amplio margen para reducción.
- No cambiar proporciones, inclinar, estirar, perfilar ni añadir reloj/calendario dentro del monograma.

## Paleta

- Violeta principal: `#6546D7`.
- Violeta luminoso: `#9A82F3`.
- Menta de remate: `#27C6BB`.
- Grafito violeta: `#100D1D`.
- Superficie oscura elevada: `#211A3B`.
- Blanco de contraste cuando corresponda: `#F9F7FF`.

El símbolo principal usa violeta + menta sobre grafito. Coral y ámbar permanecen en el sistema de producto, no en esta versión del logo.

## Tipografía y wordmark

- Wordmark: “NexusDay”, respetando mayúsculas N y D.
- Manrope Bold 700 para marca compacta; SemiBold 600 cuando comparte jerarquía con UI.
- Tracking óptico recomendado: neutro o ligeramente negativo; validar al exportar, no condensar la fuente.
- El símbolo puede aparecer solo en launcher y widgets; usar wordmark en splash extendido, Acerca de y materiales de tienda.

## Variantes requeridas en Etapa B

1. Principal: símbolo con fondo grafito.
2. Fondo claro: mismo símbolo, sin cambiar la relación violeta/menta.
3. Fondo oscuro: variante principal.
4. Monocromo: una sola silueta sólida, sin gradiente.
5. Adaptive icon: foreground y fondo separados.
6. Wordmark horizontal con Manrope.

## Android

Android recomienda capas de 108 × 108 dp y mantener el logo dentro de la zona segura central de 66 × 66 dp; también requiere una capa monocromática para iconos temáticos. El splash Android 12 aplica las mismas restricciones de máscara. En Etapa B se deben generar y probar estas capas, no reutilizar ciegamente el SVG cuadrado. Fuentes: [Adaptive icons](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive), [Splash screens](https://developer.android.com/develop/ui/views/launch/splash-screen).

## Tamaño mínimo y usos

- 16–24 px: usar símbolo sin wordmark.
- 48–96 px: símbolo solo o junto al nombre si existe espacio horizontal.
- No colocar el logo sobre fotografías complejas sin una superficie de contraste.
- No usar la mascota Nex como sustituto del logo.
- No usar el orbe de Nex AI como marca principal.
- En widgets, preferir monocromo o marca textual discreta para no competir con contenido.

## Aprobación

La aprobación debe identificar concepto, paleta y variante. Solo entonces se producirán foreground/background/monocromo, PNG de densidades, splash y actualización de `BrandMark`/`app.json`.

