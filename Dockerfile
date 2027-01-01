# The pages are the same for every processor: built once, on the machine that builds.
FROM --platform=$BUILDPLATFORM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY server/package.json server/
COPY web/package.json web/
RUN npm ci --no-audit --no-fund
COPY tsconfig.json ./
COPY shared shared
COPY web web
ARG VERSION
RUN if [ -n "$VERSION" ]; then export OL_VERSION_NAME="$VERSION"; fi; npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=7012 DATA_DIR=/data WEB_DIR=/app/web/dist
LABEL org.opencontainers.image.source="https://github.com/MrTheSkream/openLife" org.opencontainers.image.description="Food, training, sleep and weight in one app, on your own server" org.opencontainers.image.licenses="AGPL-3.0-or-later"
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY server/package.json server/
COPY web/package.json web/
RUN npm ci --omit=dev -w server -w shared --no-audit --no-fund && npm cache clean --force
COPY shared shared
COPY server server
COPY --from=build /app/web/dist web/dist
RUN mkdir /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 7012
HEALTHCHECK --interval=30s --timeout=4s CMD wget -qO- http://127.0.0.1:7012/api/health || exit 1
CMD ["node", "server/src/main.ts"]
