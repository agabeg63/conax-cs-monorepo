import { z } from 'zod';

// Which file to load. Real environment variables always win over the file, so
// a deployed app needs no file at all: the host (Cloud Run, AWS) sets them.
export const envFilePath =
  process.env.NODE_ENV === 'production' ? '.env.production' : '.env.development';

// No defaults for the settings: if one is missing, the app refuses to start
// instead of quietly running with the wrong value.
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  WEB_ORIGIN: z.url({ protocol: /^https?$/ }),
});

export type Env = z.infer<typeof envSchema>;
