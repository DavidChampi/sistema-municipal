# Guía de Despliegue en Servidor (Proxmox / Linux)

Esta guía detalla los pasos exactos que debes seguir desde que abres la terminal de tu servidor en Proxmox hasta que ves el sistema funcionando en el navegador.

## Requisitos Previos en el Servidor
1. **Sistema Operativo**: Linux (Ubuntu/Debian recomendado).
2. **Git**: Para clonar este código.
3. **Docker**: Para ejecutar los contenedores.
4. **Docker Compose**: Para orquestar todos los servicios.

---

## PASO 1: Descargar el código en el servidor
Abre la consola de tu máquina en Proxmox y clona el repositorio (asegúrate de traer la rama donde hemos dockerizado):

```bash
git clone -b funcional-local git@github.com:Zttxw/SIRACOM.git siracom_app
cd siracom_app
```
*(Si usas HTTPS, usa el link HTTPS en vez de SSH e ingresa tus credenciales)*.

---

## PASO 2: Configurar Variables de Entorno (.env)
Antes de levantar cualquier cosa, el backend de Laravel necesita saber su configuración (como la contraseña de la base de datos).
Hemos preparado un archivo de ejemplo, debes copiarlo y habilitarlo:

```bash
# Entrar a la carpeta del backend
cd sistema_animales_backend

# Copiar el archivo de ejemplo para crear el real
cp .env.example .env

# (Opcional) Puedes editar este archivo .env si deseas cambiar contraseñas
# nano .env

# Regresar a la raíz del proyecto
cd ..
```

---

## PASO 3: Levantar los contenedores (Construcción)
Ahora le diremos a Docker que descargue todo lo necesario, compile React e inicie la base de datos y Laravel. Ejecuta en la raíz del proyecto:

```bash
docker compose up -d --build
```
*Nota: Si te da error, intenta usar `docker-compose up -d --build` (con guion medio) dependiendo de la versión que tengas instalada.*

- **`-d`**: Significa "detached". Hace que los contenedores corran en segundo plano para que puedas seguir usando tu terminal.
- **`--build`**: Obliga a Docker a compilar el código de React y PHP (los Dockerfiles) antes de iniciar.

Este paso tomará un par de minutos la primera vez.

---

## PASO 4: Configuración Final de Laravel
Una vez que el comando anterior finalice, los contenedores estarán corriendo, pero la base de datos de MySQL estará completamente vacía y Laravel necesita su clave de seguridad.

Ejecutaremos los siguientes comandos **dentro del contenedor** del backend:

**A) Instalar las dependencias de PHP (por si no se instalaron en el build):**
```bash
docker compose exec backend composer install --no-interaction --prefer-dist --optimize-autoloader
```

**B) Generar la llave de seguridad de Laravel:**
```bash
docker compose exec backend php artisan key:generate
```

**C) Crear las tablas en la Base de Datos:**
```bash
docker compose exec backend php artisan migrate --force
```

**D) (Opcional) Poblar la base de datos con datos de prueba (Seeders):**
```bash
docker compose exec backend php artisan db:seed --force
```

---

## PASO 5: Dar permisos de almacenamiento
Laravel necesita poder escribir en ciertas carpetas para guardar logs o subir archivos. Asegúrate de darle permisos al contenedor:

```bash
docker compose exec backend chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache
```

---

## PASO 6: ¡Verificar que todo funciona!
En este punto, el sistema ya debería estar sirviéndose por el puerto 80 del servidor.

1. Averigua la dirección IP de tu máquina Proxmox (puedes usar el comando `ip a`).
2. Abre tu navegador y escribe esa dirección IP: `http://<TU_IP_AQUI>`.

Deberías ver la interfaz de tu proyecto en React, y al hacer acciones, esta se comunicará correctamente con el backend en Laravel a través de `/api`.

---

### Comandos Útiles para el Día a Día

- **Ver si los contenedores están corriendo:**
  ```bash
  docker compose ps
  ```
- **Ver los logs (si algo falla):**
  ```bash
  docker compose logs -f
  ```
- **Apagar el sistema sin borrar la base de datos:**
  ```bash
  docker compose down
  ```
- **Apagar el sistema y ELIMINAR la base de datos (¡Cuidado!):**
  ```bash
  docker compose down -v
  ```
