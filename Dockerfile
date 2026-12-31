# Build
FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite las escribe en el JavaScript al compilar: si cambian, hay que reconstruir la imagen
ARG VITE_API_URL
ARG VITE_CLOCK_KEY
RUN test -n "$VITE_API_URL" || { echo "Falta el build arg VITE_API_URL"; exit 1; }
RUN test -n "$VITE_CLOCK_KEY" || { echo "Falta el build arg VITE_CLOCK_KEY"; exit 1; }
RUN npm run build

# Nginx
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
