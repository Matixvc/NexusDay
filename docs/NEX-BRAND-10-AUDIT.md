# NEX-BRAND-10 — Auditoría de identidad actual

Fecha: 2026-12-01. Modo: Diseño Premium, Etapa A. La marca oficial no fue sustituida.

## Resumen ejecutivo

El icono activo comunica tiempo y calendario, pero intenta explicar demasiado. Su combinación de N, reloj, cuadrícula, volumen, reflejos y varios gradientes funciona como ilustración a 500 px; a 16–48 px se convierte en una masa luminosa y pierde una silueta propia. Es coherente con “productividad”, pero no con la elegancia minimalista solicitada.

## Evidencia

- Producción: `assets/icon.png`, foreground/background/monochrome Android y splash configurados en `app.json`.
- Uso interno: `src/components/ui/BrandMark.js` reutiliza `assets/icon.png` en boot, onboarding y Acerca de.
- Masters previos: `design/logo/symbol-*`, `approved/*`, `exploration/*` y tres SVG preliminares.
- Diferencia pendiente: el icono activo y `symbol-master.png` comparten concepto, pero no tratamiento ni color; no existe una única fuente vectorial canónica del recurso activo.

## Evaluación profesional

| Criterio | Diagnóstico |
|---|---|
| Silueta | La N se reconoce grande; reloj y calendario compiten en reducción. |
| Geometría | La estructura se apoya en volumen 3D, no en una construcción reproducible simple. |
| Proporción | La N ocupa bien el cuadro, pero los detalles interiores son demasiado pequeños. |
| Espacio negativo | Insuficiente entre reloj, cinta y calendario a tamaños de launcher pequeños. |
| Color | Atractivo, pero cian, azul, violeta, rosa y blancos luminosos reducen jerarquía. |
| Originalidad | La combinación N/tiempo/calendario es distintiva, aunque descriptiva y compleja. |
| Escalabilidad | Débil a 16–24 px; aceptable a 96 px o más. |
| Versatilidad | Difícil de convertir en monocromo, grabado, notificación o widget discreto. |
| Coherencia comercial | Tiene presencia, pero se acerca más a un render promocional que a un sistema de marca. |

## Benchmark focalizado

Consulta: 2026-12-01. Google Calendar, Todoist y TickTick fueron revisadas en sus fichas oficiales de Google Play. Se usan como referencia de categoría, no para copiar interfaces o símbolos.

- Google Calendar demuestra el valor de una forma simple que conserva lectura en launcher, Wear OS y widgets.
- Todoist usa una marca muy reducida mientras deja que la propuesta de producto se explique con copy y capturas.
- TickTick comunica amplitud funcional en la ficha, no acumulando cada función dentro del icono.

Principio aplicable: el símbolo de NexusDay debe identificar; reloj, notas, rutinas y calendario deben expresarse en producto y marketing, no todos dentro del logo.

Fuentes: [Google Calendar](https://play.google.com/store/apps/details?id=com.google.android.calendar), [Todoist](https://play.google.com/store/apps/details?id=com.todoist), [TickTick](https://play.google.com/store/apps/details?id=com.ticktick.task).

## Hallazgos

- **BR10-01 · P1 visual:** el detalle del icono activo no sobrevive bien en reducción.
- **BR10-02 · P1 sistema:** no hay master vectorial canónico conectado con los assets oficiales.
- **BR10-03 · P2:** `BrandMark` depende del PNG de producción; correcto temporalmente, no ideal como fuente maestra.
- **BR10-04 · P2:** las propuestas SVG anteriores carecían de refinamiento y mockups de producto suficientes.
- **BR10-05 · No verificable:** reconocimiento real frente a usuarios y comportamiento en máscaras OEM requieren pruebas posteriores.

