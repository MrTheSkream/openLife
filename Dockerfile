FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY server/package.json server/
COPY web/package.json web/
RUN npm ci --no-audit --no-fund
COPY tsconfig.json ./
COPY shared shared
COPY web web
ARG VERSION=0.1.3
ENV OL_VERSION_NAME=$VERSION
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=7012 DATA_DIR=/data WEB_DIR=/app/web/dist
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
