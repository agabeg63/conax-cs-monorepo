import { Controller, Get, Logger, ServiceUnavailableException } from '@nestjs/common';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);
  private readonly startTime = Date.now();

  constructor(
    private readonly appService: AppService, 
    private readonly prisma: PrismaService
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('/health')
  async getHealth() {
    const checks: Record<string, { status: string; latency?: number }> = {};

    // Database check
    try {
      const start = Date.now();
      await this.prisma.$queryRaw`SELECT 1`;
      checks.database = { status: 'up', latency: Date.now() - start };
    } catch (e) {
      // Log the details here only: the response is public and they can reveal the DB host.
      this.logger.error('Database health check failed', e instanceof Error ? e.stack : String(e));
      checks.database = { status: 'down' };
    }

    // Cache check for later
    // try {
    //   const start = Date.now();
    //   await this.cacheService.set('health_check', 'ok', 10);
    //   const val = await this.cacheService.get('health_check');
    //   checks.cache = {
    //     status: val === 'ok' ? 'up' : 'degraded',
    //     latency: Date.now() - start,
    //   };
    // } catch (e) {
    //   checks.cache = { status: 'down', error: e instanceof Error ? e.message : String(e) };
    // }

    // Memory check
    const mem = process.memoryUsage();
    const heapUsedMB = Math.round(mem.heapUsed / 1024 / 1024);
    const rssMB = Math.round(mem.rss / 1024 / 1024);
    checks.memory = {
      status: heapUsedMB < 700 ? 'up' : 'warning',
    };

    const allUp = Object.values(checks).every(c => c.status === 'up');

    const body = {
      status: allUp ? 'healthy' : 'degraded',
      uptime: Math.round((Date.now() - this.startTime) / 1000),
      timestamp: new Date().toISOString(),
      memory: { heapUsedMB, rssMB },
      checks,
    };

    if (checks.database.status === 'down') {
      throw new ServiceUnavailableException(body);
    }

    return body;
  }
}
