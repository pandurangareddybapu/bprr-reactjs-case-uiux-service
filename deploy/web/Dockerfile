# Reproducible web image: build with the pinned toolchain, serve with unprivileged nginx.
FROM node:22-bookworm-slim AS build
WORKDIR /repo
RUN corepack enable && corepack prepare pnpm@10.28.0 --activate
COPY . .
RUN pnpm install --frozen-lockfile && VITE_API_MODE=http pnpm --filter @cm/web build

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY deploy/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
