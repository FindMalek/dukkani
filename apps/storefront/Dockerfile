# syntax=docker/dockerfile:1
# Build from the repo root: docker build -f apps/storefront/Dockerfile .
FROM node:22-alpine AS base
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@12.3.4 turbo@2.10.5
WORKDIR /repo

FROM base AS prune
COPY . .
RUN turbo prune @dukkani/storefront

FROM base AS build
COPY --from=prune /repo/out/ ./
COPY --from=prune /repo/patches ./patches
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile
# NEXT_PUBLIC_* values are inlined into the client bundle at build time.
ARG NEXT_PUBLIC_NODE_ENV=production
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_ALLOWED_ORIGIN
ARG NEXT_PUBLIC_WEB_URL
ARG NEXT_PUBLIC_DASHBOARD_URL
ARG NEXT_PUBLIC_STORE_DOMAIN
ARG NEXT_PUBLIC_GLITCHTIP_DSN
ARG NEXT_PUBLIC_UMAMI_URL
ARG NEXT_PUBLIC_UMAMI_WEBSITE_ID
# Server secrets are read at runtime only.
ENV NODE_ENV=production SKIP_ENV_VALIDATION=true
# Only the workspace packages are built through turbo; the app goes through next build directly, as its build
# script only loads the root .env, which the image doesn't have.
RUN turbo run build --filter=@dukkani/storefront^... && cd apps/storefront && pnpm exec next build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /repo/apps/storefront/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/storefront/.next/static ./apps/storefront/.next/static
COPY --from=build --chown=node:node /repo/apps/storefront/public ./apps/storefront/public
USER node
EXPOSE 3000
CMD ["node", "apps/storefront/server.js"]
