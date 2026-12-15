import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// The Prisma CLI runs outside Nest, so it loads the same file as src/config/env.ts itself.
config({
  path: process.env.NODE_ENV === "production" ? ".env.production" : ".env.development",
  quiet: true,
});

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  engine: "classic",
  datasource: {
    url: env("DATABASE_URL"),
  },
});
