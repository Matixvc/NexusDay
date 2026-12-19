# Correcciones

Pruebas de integridad cubren identidad real al programar eventos, fallo de escritura sin cancelar avisos, compensaci?n de avisos no vinculados, reintento sin crear duplicados y editor conservado. Suspensiones usan el registro confirmado. Un enlace de evento tard?o no pisa una edici?n posterior. La prueba MVP se actualiza al contrato correcto: una escritura rechazada conserva los avisos anteriores; la compensaci?n de enlaces sigue probada por ejecuci?n real del servicio.

Revisi?n final: suspensi?n tard?a compara campos y fechas por valor, conserva enlace posterior y cancela el aviso superado. Eliminaci?n captura el registro bajo el lock y entrega sus IDs solo despu?s de confirmar la escritura. Tres regresiones adicionales red?green; 47 integridad PASS.
