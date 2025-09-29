# Étape 1 : Build de l’app React
FROM node:20 as build

WORKDIR /app

# Installer les dépendances
COPY frontend/package*.json ./
RUN npm install

# Copier le reste et builder
COPY frontend/ .
RUN npm run build

# Étape 2 : Servir avec Nginx
FROM nginx:alpine

# Copier le build React dans Nginx
COPY --from=build /app/build /usr/share/nginx/html

# Exposer le port HTTP
EXPOSE 80

# Lancer Nginx
CMD ["nginx", "-g", "daemon off;"]
