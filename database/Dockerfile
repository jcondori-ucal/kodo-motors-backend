# Imagen de MySQL con el esquema y los datos de Kodo Motors ya incluidos, para desplegar la base sin montar carpetas.
# Los .sql se ejecutan solo la PRIMERA vez que arranca con el directorio de datos vacío, en orden alfabético.
# No lleva credenciales: MYSQL_ROOT_PASSWORD, MYSQL_DATABASE, MYSQL_USER y MYSQL_PASSWORD se pasan al arrancar.
#   Construir:  docker build -t <usuario>/kodo-motors-mysql:1.0 database
#   Probar:     docker run -d -p 3309:3306 -e MYSQL_ROOT_PASSWORD=... -e MYSQL_DATABASE=kodo_db \
#                 -e MYSQL_USER=... -e MYSQL_PASSWORD=... <usuario>/kodo-motors-mysql:1.0
FROM mysql:8.4

COPY *.sql /docker-entrypoint-initdb.d/
