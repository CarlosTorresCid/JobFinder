import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { DigestProcessor } from './digest.processor';
import { DigestScheduler } from './digest.scheduler';
import { DAILY_DIGEST_QUEUE } from './digest.constants';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [BullModule.registerQueue({ name: DAILY_DIGEST_QUEUE }), NotificationsModule],
  providers: [DigestProcessor, DigestScheduler],
})
export class DigestModule {}
