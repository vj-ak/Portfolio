# ---- Build stage ----
FROM node:22-bookworm-slim AS build
WORKDIR /app

# better-sqlite3 compiles a native addon; Debian needs a toolchain.
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund

COPY . .

# Build the standalone server and export the first-boot seed snapshot.
RUN npm run build && npm run db:seed

# ---- Production stage ----
FROM node:22-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    DB_PATH=/data/cms.db \
    MEDIA_DIR=/data/media

# Next.js standalone server + static assets
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

# Migration files + seed snapshot (read at startup by instrumentation.ts)
COPY --from=build /app/drizzle ./drizzle
COPY --from=build /app/data/seed.json ./data/seed.json

# Native modules (ensure compiled binaries are present at runtime)
COPY --from=build /app/node_modules/better-sqlite3 ./node_modules/better-sqlite3
COPY --from=build /app/node_modules/@node-rs ./node_modules/@node-rs
COPY --from=build /app/node_modules/sharp ./node_modules/sharp
COPY --from=build /app/node_modules/@img ./node_modules/@img

RUN mkdir -p /data

EXPOSE 3000
VOLUME ["/data"]

CMD ["node", "server.js"]
