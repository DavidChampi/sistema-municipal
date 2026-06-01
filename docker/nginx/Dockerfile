# Etapa 1: Construcción del frontend (React/Vite)
FROM node:20-alpine AS build

WORKDIR /app

# Copiamos los archivos de configuración y dependencias
COPY sistema_animales_frontend/package*.json ./
RUN npm install

# Copiamos el resto del código del frontend
COPY sistema_animales_frontend/ ./

# Construimos la aplicación de producción
RUN npm run build

# Etapa 2: Servidor Nginx
FROM nginx:alpine

# Copiamos los archivos estáticos construidos desde la etapa anterior
COPY --from=build /app/dist /usr/share/nginx/html

# Exponer el puerto 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
