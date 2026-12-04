# syntax=docker/dockerfile:1

# ─── deps ────────────────────────────────────────────────────────────────
# Alpine end to end: bun installs sharp's musl libvips (@img/*-linuxmusl-x64),
# which is the same flavour the node:alpine runner loads at request time.
# --ignore-scripts: sharp 0.35 ships prebuilt binaries, so nothing here needs scripts.
# hadolint ignore=DL3057
FROM oven/bun:1.4.4-alpine@sha256:4cf82f5686b196504fe119db3fcd9185b191f82ece82c40680e597228ec6070a AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --ignore-scripts

# ─── build ───────────────────────────────────────────────────────────────
# Turbopack (`next build`) — it traces standalone's runtime deps correctly.
# The canonical site URL lives in content/site.json and the only secrets (Last.fm)
# are read at request time, so the build needs no network. The two optional
# NEXT_PUBLIC_* build args are inlined into the bundles: the public GlitchTip DSN
# and the commit SHA used as the error-tracking release.
# hadolint ignore=DL3057
FROM deps AS build
COPY . .
ARG NEXT_PUBLIC_GLITCHTIP_DSN
ARG NEXT_PUBLIC_GIT_SHA
ENV NEXT_PUBLIC_GLITCHTIP_DSN=$NEXT_PUBLIC_GLITCHTIP_DSN
ENV NEXT_PUBLIC_GIT_SHA=$NEXT_PUBLIC_GIT_SHA
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build

# ─── runner ──────────────────────────────────────────────────────────────
# Next's standalone server on Node (not `bun run start`) — keeps idle RSS around
# 110MB instead of ~400MB, which matters on a shared 1GB droplet.
FROM node:26-alpine@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS runner
# The server never runs npm, and the copy bundled with the base image carries
# its own vulnerable dependencies (tar, undici, brace-expansion), so it goes.
# Every base package is upgraded, so a fixed CVE (openssl, busybox, ...) reaches
# the image on the next build instead of waiting for a new base digest.
RUN apk upgrade --no-cache \
    && apk add --no-cache libc6-compat \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
        /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
# Bind all interfaces explicitly so the healthcheck can probe loopback instead of
# resolving the container's own hostname.
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

# public/ holds the content images (public/images) and velite's generated assets.
COPY --from=build /app/public ./public
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static

# Mount point for the persisted /_next/image cache (bind-mounted from the host).
RUN mkdir -p /app/.next/cache/images \
    && chown -R nextjs:nodejs /app/.next/cache

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --start-interval=2s --retries=3 \
    CMD ["wget", "-q", "-O", "/dev/null", "-T", "3", "http://127.0.0.1:3000/"]

CMD ["node", "server.js"]
