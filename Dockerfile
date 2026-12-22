# syntax=docker/dockerfile:1

# ---------- Dependencies ----------
FROM oven/bun:1.5 AS deps
WORKDIR /app
COPY package.json bun.lock ./
# Scripts skipped: `postinstall` runs `nuxt prepare`, which needs the sources (copied later).
RUN bun install --frozen-lockfile --ignore-scripts

# ---------- Development (used by docker compose) ----------
FROM deps AS dev
COPY . .
ENV HOST=0.0.0.0 PORT=3000
EXPOSE 3000
CMD ["bun", "--bun", "run", "dev", "--host", "0.0.0.0"]

# ---------- Build ----------
FROM deps AS build
COPY . .
RUN bun --bun run build

# ---------- Production runtime ----------
# Only the self-contained Nitro output is shipped: no sources, no node_modules.
FROM oven/bun:1.5-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000
COPY --from=build --chown=bun:bun /app/.output ./.output
USER bun
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["bun", "-e", "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
CMD ["bun", ".output/server/index.mjs"]
