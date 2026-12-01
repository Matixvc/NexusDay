# NEX-FINAL-09 — Marca y sistema visual

## Identidad aplicada

Dirección conservada: **Nex Premium — Editorial Expresivo**. El símbolo activo es `assets/icon.png`, ya referenciado por `app.json`; ahora también aparece en carga de fuentes, arranque, onboarding y Acerca de mediante `BrandMark`. El componente usa `contain`, dimensiones cuadradas y el archivo original, sin marcas de agua ni reescalado destructivo.

No se sustituyeron launcher, foreground, background, monocromo ni splash. Aunque `design/logo/symbol-master.png` y los assets activos comparten el concepto N + reloj + calendario, difieren en color y tratamiento. Hace falta aprobación explícita del master antes de regenerar producción.

## Tipografía

- Familia: Manrope.
- Archivos reales: Regular 400, Medium 500, SemiBold 600 y Bold 700.
- Escala central: Display 30/36, H1 24/30, H2 20/26, Title 17/23, Body 15/22, Caption 12/17 y Overline 11/16.
- `typography.tabular` usa `tabular-nums` para horas, fechas y cantidades.

## Color y temas

- Acción principal canónica: `#6546D7`.
- Menta: `#27C6BB`; ámbar: `#FFB45E`; coral: `#FF719B`.
- Los roles semánticos de error/advertencia permanecen separados de acentos decorativos.
- Se preservan claro, oscuro, Nex y AMOLED. El motor actual repinta tokens por valor y exige valores únicos; sus colisiones están cubiertas por pruebas, pero sigue siendo una restricción arquitectónica.

## Uso de identidad

- Logo: aplicación, arranque, onboarding y Acerca de.
- Nex: estados y mensajes contextuales, no en todas las pantallas.
- Orbe: reservado para Nex AI.
- Widgets: identidad tipográfica Nex; no se añadieron imágenes pesadas ni animaciones no soportadas.

## Validación pendiente

Comprobar el master aprobado y luego capturar 16/24/48/96 px, launcher adaptive y monocromo temático sobre fondos claros/oscuros. La inspección local no equivale a validación en launcher Android.

