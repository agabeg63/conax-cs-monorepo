import { envSchema } from './env.js';

const valid = {
  PORT: '8001',
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/conax',
  WEB_ORIGIN: 'http://localhost:4001',
};

describe('envSchema', () => {
  it('accepts valid settings and turns PORT into a number', () => {
    expect(envSchema.parse(valid).PORT).toBe(8001);
  });

  it.each(['PORT', 'DATABASE_URL', 'WEB_ORIGIN'])('rejects a missing or empty %s', (name) => {
    expect(envSchema.safeParse({ ...valid, [name]: undefined }).success).toBe(false);
    expect(envSchema.safeParse({ ...valid, [name]: '' }).success).toBe(false);
  });
});
