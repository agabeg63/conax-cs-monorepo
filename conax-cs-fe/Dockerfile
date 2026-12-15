# Build stage: all dependencies, thrown away at the end
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Runtime stage: only the standalone server and its static files
FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
# Docker sets HOSTNAME to the container ID, so tell Next.js to listen on every address
ENV HOSTNAME=0.0.0.0
ENV PORT=4001
COPY --from=build --chown=node:node /app/.next/standalone ./
# Standalone output leaves these two out, so copy them by hand
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
CMD ["node", "server.js"]
