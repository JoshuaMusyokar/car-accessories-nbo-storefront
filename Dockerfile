# syntax=docker/dockerfile:1
# NEXT_PUBLIC_* values are inlined into the browser bundle at build time, so they are build args.
# The API does not have to be reachable during the build: pages fall back to defaults and refresh
# from the API on the first request (ISR).
#   docker build \
#     --build-arg NEXT_PUBLIC_SITE_URL=https://caraccessoriesnbo.co.ke \
#     --build-arg NEXT_PUBLIC_API_URL=https://api.caraccessoriesnbo.co.ke/api/v1 \
#     -t can-storefront .
# Runtime env (not baked in): API_URL, INTERNAL_API_KEY, REVALIDATE_SECRET.

FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS build
WORKDIR /app
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/icon.svg').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
