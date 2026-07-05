import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BullModule } from '@nestjs/bullmq';
import { IngestionService } from './ingestion.service';
import { IngestionController } from './ingestion.controller';
import { IngestionProducer } from './ingestion.producer';
import { IngestionProcessor } from './ingestion.processor';
import { IngestionScheduler } from './ingestion.scheduler';
import { INGESTION_QUEUE } from './ingestion.constants';
import { JobOffersModule } from '../job-offers/job-offers.module';
import { ScoringModule } from '../scoring/scoring.module';

@Module({
  imports: [
    HttpModule,
    JobOffersModule,
    ScoringModule,
    BullModule.registerQueue({ name: INGESTION_QUEUE }),
  ],
  controllers: [IngestionController],
  providers: [IngestionService, IngestionProducer, IngestionProcessor, IngestionScheduler],
  exports: [IngestionService, IngestionProducer],
})
export class IngestionModule {}
