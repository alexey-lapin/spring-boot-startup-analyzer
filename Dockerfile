# The build output is static files, so build once on the runner's platform (no emulation).
FROM --platform=$BUILDPLATFORM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV VITE_APP_PUBLIC_PATH=__PUBLIC_PATH_REPLACE__
RUN npm run build-only

FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --chmod=0755 entrypoint.sh /docker-entrypoint.d/00-ui-replace-placeholders.sh
EXPOSE 80
