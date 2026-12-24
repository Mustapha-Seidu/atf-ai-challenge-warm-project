# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json ./
COPY types ./types
COPY src ./src
COPY scripts ./scripts
COPY tests/jwt-config.cjs ./tests/jwt-config.cjs
RUN npm run build && npm run test:keys

FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ARG APP_VERSION=development
ARG RAILWAY_GIT_COMMIT_SHA
ENV NODE_ENV=production PORT=8000 APP_VERSION=${RAILWAY_GIT_COMMIT_SHA:-$APP_VERSION}
COPY --from=dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/build ./build
COPY --from=build --chown=node:node /app/scripts ./scripts
COPY --chown=node:node package.json ./
USER node
EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=6s --start-period=30s --retries=6 CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/ready-check').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "build/server.js"]
