import { Module } from '@nestjs/common';
import { JobSourcesService } from './job-sources.service';
import { JobSourcesController } from './job-sources.controller';

@Module({
  controllers: [JobSourcesController],
  providers: [JobSourcesService],
  exports: [JobSourcesService],
})
export class JobSourcesModule {}
