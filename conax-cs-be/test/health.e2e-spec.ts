import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

// Needs Postgres running: PrismaService connects when the app starts.
describe('/health (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });

  it('returns 200 when the database answers', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);

    expect(res.body.checks.database.status).toBe('up');
  });

  it('returns 503 when the database query fails', async () => {
    const prisma = app.get(PrismaService);
    vi.spyOn(prisma, '$queryRaw').mockRejectedValue(new Error('db down'));

    const res = await request(app.getHttpServer()).get('/health').expect(503);

    expect(res.body.status).toBe('degraded');
    // toEqual also proves the error message isn't in the response.
    expect(res.body.checks.database).toEqual({ status: 'down' });
  });
});
