# Limpieza

Cinco suites de widgets comparten scripts/helpers/register-source.cjs. Solo transforma src; mantiene el loader de Node para dependencias. Se preservan todas sus aserciones. Los dem?s loaders con contextos propios quedan para una continuaci?n focalizada. No se cambian dependencias ni recursos hist?ricos.
