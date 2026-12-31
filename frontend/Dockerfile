FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM alpine:3.20
COPY --from=build /app/dist /app/dist
CMD ["sh", "-c", "rm -rf /var/www/frontend/* && cp -r /app/dist/. /var/www/frontend/"]
