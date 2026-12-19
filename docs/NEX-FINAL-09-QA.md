# NEX-FINAL-09 — QA

Fecha: 2026-12-01.

## Resultados automatizados

| Verificación | Resultado |
|---|---|
| `npm.cmd test` | Aprobado; suite completa de integridad, preferencias, tema, visual, navegación, privacidad, backup, alarmas, rutinas, tutorial y widgets. |
| `npm.cmd run lint` | Aprobado. |
| Tests focalizados de fundamentos visuales y tutorial | Aprobados después de integrar `BrandMark`. |
| `npx.cmd expo install --check` | Aprobado: dependencias actualizadas para el SDK instalado. |
| `npx.cmd expo-doctor` | Aprobado: 20/20 checks. |
| `npx.cmd expo export --platform android` | Aprobado: 1.705 módulos; bundle Hermes Android generado. |

El primer intento de `expo install --check` falló por CA local y se repitió con `--use-system-ca`. El primer intento de `expo-doctor` no pudo escribir la caché npm fuera del sandbox; autorizado el acceso normal, pasó 20/20.

## Qué no demuestra este QA

- El export no compila Kotlin, no genera APK/AAB y no valida CNG en binario.
- No se ejecutaron pruebas en emulador ni Motorola Edge 60 Fusion/Android 17.
- No se verificaron visualmente recortes, contraste perceptual, teclado, Atrás, gestos, TalkBack, fuente 200 %, rotación/ventana grande ni rendimiento de frames.
- No se validaron launcher adaptive/monocromo, splash, widgets por tamaño/launcher, proceso terminado, reinicio, force-stop ni asociación física por `appWidgetId`.

## Matriz manual obligatoria para la APK

1. Primera instalación y actualización conservando las seis colecciones.
2. Claro, oscuro, Nex y AMOLED en 320–430 dp, ventana grande y fuente 100/200 %.
3. Crear/editar/eliminar actividad, evento, cumpleaños, nota, hábito/rutina y gasto; reiniciar y verificar persistencia.
4. Nota privada bloqueada, backup completo/parcial y restauración fallida recuperable.
5. Tres tabs, enlaces profundos, Atrás, teclado, gestos y taps repetidos.
6. TalkBack: orden, roles, etiquetas, estados y acciones alternativas a gestos.
7. Añadir y redimensionar los siete widgets y Horario; verificar privacidad, stale, acciones, reinicio y proceso terminado.
8. Capturas de arranque, onboarding, Día a Día, Notas, Calendario, Ajustes y widgets en cada tema.

