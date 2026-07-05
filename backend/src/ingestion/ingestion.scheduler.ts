import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { IngestionProducer } from './ingestion.producer';

@Injectable()
export class IngestionScheduler {
  private readonly logger = new Logger(IngestionScheduler.name);

  constructor(
    private prisma: PrismaService,
    private producer: IngestionProducer,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async scheduleActiveSourceRuns() {
    const sources = await this.prisma.jobSource.findMany({ where: { enabled: true } });

    for (const source of sources) {
      await this.producer.enqueueSourceRun(source.id);
    }

    this.logger.log(`Encoladas ${sources.length} fuentes activas para ingesta`);
  }
}
