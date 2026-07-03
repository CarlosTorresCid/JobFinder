import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { IngestionService } from './ingestion.service';
import { IngestionController } from './ingestion.controller';
import { JobOffersModule } from '../job-offers/job-offers.module';
import { ScoringModule } from '../scoring/scoring.module';

@Module({
  imports: [HttpModule, JobOffersModule, ScoringModule],
  controllers: [IngestionController],
  providers: [IngestionService],
  exports: [IngestionService],
})
export class IngestionModule {}
