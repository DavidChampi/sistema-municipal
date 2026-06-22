FROM php:8.3-fpm

# Instalar dependencias del sistema y extensiones de PHP requeridas para Laravel
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    mariadb-client \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Instalar extensiones de PHP
RUN docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd

# Instalar Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Configurar directorio de trabajo
WORKDIR /var/www/html

# Copiar los archivos del backend al contenedor
COPY . .

# Instalar dependencias de Composer (se ignora para la etapa de desarrollo local si se mapea el volumen,
# pero es útil para construir una imagen de producción)
RUN composer install --no-interaction --prefer-dist --optimize-autoloader

# Dar permisos a las carpetas requeridas por Laravel
RUN chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# Exponer el puerto 9000 (puerto por defecto de PHP-FPM)
EXPOSE 9000

CMD ["php-fpm"]
