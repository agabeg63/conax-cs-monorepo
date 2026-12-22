# Shared by both stages: Node plus the openssl that Prisma needs
FROM node:24-bookworm-slim AS base
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# Build stage: all dependencies, thrown away at the end
FROM base AS build
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN DATABASE_URL="postgresql://x:x@localhost:5432/x" npx prisma generate
RUN npm run build

# Runtime stage: only what the app needs to run
FROM base AS runtime
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/dist ./dist
# For the migration job (npx prisma migrate deploy), which runs from this image
COPY prisma ./prisma
COPY prisma.config.ts ./
USER node
CMD ["node", "dist/main.js"]