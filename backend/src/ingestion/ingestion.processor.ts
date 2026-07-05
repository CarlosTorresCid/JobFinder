import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { Job } from 'bullmq';
import { JobSourceType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { IngestionService } from './ingestion.service';
import { InfoJobsConnector } from './connectors/infojobs.connector';
import { JobConnector } from './connectors/job-connector.interface';
import { INGESTION_QUEUE } from './ingestion.constants';

@Processor(INGESTION_QUEUE)
export class IngestionProcessor extends WorkerHost {
  private readonly logger = new Logger(IngestionProcessor.name);

  constructor(
    private prisma: PrismaService,
    private ingestionService: IngestionService,
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    super();
  }

  async process(job: Job<{ sourceId: string }>) {
    const { sourceId } = job.data;

    const source = await this.prisma.jobSource.findUnique({ where: { id: sourceId } });
    if (!source || !source.enabled) {
      this.logger.warn(`Fuente ${sourceId} no encontrada o deshabilitada, se omite`);
      return { skipped: true };
    }

    const connector = this.resolveConnector(source.type, sourceId);
    if (!connector) {
      this.logger.warn(`No hay conector implementado para el tipo de fuente ${source.type}`);
      return { skipped: true };
    }

    const { offers, errors } = await connector.fetchOffers(
      (source.config as Record<string, any>) ?? {},
    );

    if (errors.length) {
      this.logger.warn(`Errores del conector para "${source.name}": ${errors.join('; ')}`);
    }

    return this.ingestionService.ingestManual(sourceId, offers);
  }

  private resolveConnector(type: JobSourceType, sourceId: string): JobConnector | null {
    switch (type) {
      case JobSourceType.API:
        return new InfoJobsConnector(this.httpService, this.configService, sourceId);
      default:
        return null;
    }
  }
}
