# Verificaci?n local

Usar npm; no se accede a datos reales.

- npm test: integridad/persistencia, runtime de ocho widgets y suites hist?ricas de regresi?n.
- npm run test:media: ?rbol JavaScript del grabador y estados accesibles.
- node scripts/calendar-performance.cjs: benchmark sint?tico del selector de producci?n; no mide FPS Android.
- npm run lint: an?lisis est?tico.
- npx expo install --check y npx expo-doctor: compatibilidad/configuraci?n.
- npx expo export --platform android: bundle JavaScript/Hermes; no genera APK.

Los comandos test:widget-native verifican contratos del puente, no ejecuci?n en dispositivo. Los nombres hist?ricos se conservan para mantener referencias. helpers/register-source.cjs centraliza el loader Babel de cinco suites de widgets; las suites con mocks o transformaciones propias permanecen independientes.
