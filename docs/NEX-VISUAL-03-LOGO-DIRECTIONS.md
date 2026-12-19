# NEX-VISUAL-03 — Direcciones de logo

Fecha de revisión: 30-11-2026. Estado: exploración; ningún archivo productivo fue reemplazado.

## Diagnóstico

El símbolo aprobado actual combina reloj, calendario, volumen, brillo y una N translúcida. Comunica organización, pero pierde reconocimiento al reducirse a 48 px y depende de efectos raster. Las exploraciones `N-concept-01` y `N-concept-04` mejoran la lectura de la N, aunque mantienen volumen, azul/cian y demasiados planos para una variante monocromática robusta.

## Propuestas vectoriales

1. **N geométrica minimalista** (`docs/logo-proposals/nex-n-01-geometric.svg`). Tres trazos, un solo color y silueta inequívoca. Es la dirección más adaptable y la recomendada para continuar.
2. **N de continuidad diaria** (`docs/logo-proposals/nex-n-02-continuity.svg`). El trazo continuo representa la secuencia del día; el punto ámbar marca el presente. Tiene mayor significado, pero la variante monocromática pierde ese segundo nivel.
3. **N espacial Nex Premium** (`docs/logo-proposals/nex-n-03-spatial.svg`). Mantiene violeta, una órbita menta y fondo oscuro. Es la más expresiva, pero exige comprobar que la órbita no se confunda con Nex AI.

| Criterio | Geométrica | Continuidad | Espacial |
| --- | --- | --- | --- |
| Lectura a 48 px | Alta | Alta | Media |
| Monocromático | Directo | Requiere unir el punto | Requiere retirar la órbita |
| Identidad violeta | Alta | Alta | Alta |
| Complejidad | Baja | Media | Media |
| Riesgo conceptual | Bajo | Bajo | Confusión con el orbe IA |

## Criterios para seleccionar

- Probar a 16, 24, 48 y 96 px sobre fondos claro y oscuro.
- Verificar silueta en escala de grises y con simulación de baja visión.
- Hacer una prueba de reconocimiento sin el nombre NexusDay.
- No trasladar degradados, brillos ni sombras al glifo base.
- Mantener 12.5 % de zona segura alrededor del símbolo.

## Plan de integración futuro (requiere selección y APK)

1. Elegir una dirección y cerrar geometría maestra.
2. Exportar foreground, background y monochrome conforme a adaptive icons.
3. Preparar variantes launcher, splash, favicon y wordmark Manrope.
4. Revisar recorte y contraste en launchers Android reales.
5. Actualizar configuración Expo y regenerar CNG solo en una fase autorizada.
6. Crear APK de QA; el cambio de launcher no es una entrega OTA suficiente.

